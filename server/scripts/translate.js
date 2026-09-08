#!/usr/bin/env node
/**
 * translate —— 用 Kimi 批量把商品名翻译成中文
 * ---------------------------------------------------------------
 * 读取 import-google-shopping.js 生成的 goods.generated.json,
 * 对每条商品的 name(英文)→ nameZh(中文),分批调用 Kimi,
 * 再写回同一文件。断点续传:已翻译过(有 nameZh)的跳过。
 *
 * 适配 kimi-k2.x 的约束:
 *   - temperature 只允许 0.6
 *   - 思考模式 tool_choice 限制,翻译用 thinking.disabled
 *   - 免费/低档账号 RPM 很低(此处按 3 次/分钟处理),请求间需长间隔 + 429 重试
 *
 * 用法:
 *   cd server
 *   node scripts/translate.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })

const fs = require('fs')
const path = require('path')

const KIMI_API_KEY = process.env.KIMI_API_KEY
const KIMI_BASE_URL = process.env.KIMI_BASE_URL || 'https://api.moonshot.cn/v1'
const KIMI_MODEL = process.env.KIMI_MODEL || 'kimi-k2.6'

const FILE = path.join(__dirname, '..', 'data', 'goods.generated.json')

// 限流参数:按「每分钟最多 3 次」的保守假设
const MIN_INTERVAL_MS = 22 * 1000 // 每次请求后至少等 22s
const MAX_RETRY = 5

if (!KIMI_API_KEY) {
  console.error('未配置 KIMI_API_KEY,请先在 server/.env 中填入')
  process.exit(1)
}

// 带间隔 + 重试的单次调用
async function callKimiWithRetry(body) {
  let lastErr
  for (let attempt = 1; attempt <= MAX_RETRY; attempt++) {
    const resp = await fetch(`${KIMI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${KIMI_API_KEY}`
      },
      body: JSON.stringify(body)
    })

    if (resp.ok) return resp.json()

    const text = await resp.text().catch(() => '')
    // 429 = 限流,等待后重试;400/其他 = 参数错误,重试也没用
    if (resp.status === 429) {
      lastErr = new Error(`Kimi 429 限流: ${text.slice(0, 120)}`)
      const waitMs = Math.min(30 * 1000, 1000 * attempt * attempt) // 1s,4s,9s,16s,25s
      console.log(`  ⏳ 429 限流,第 ${attempt} 次重试,等 ${waitMs / 1000}s...`)
      await new Promise((r) => setTimeout(r, waitMs))
      continue
    }
    throw new Error(`Kimi ${resp.status}: ${text.slice(0, 200)}`)
  }
  throw lastErr || new Error('重试耗尽')
}

// 调用一次 Kimi,翻译一批标题
async function translateBatch(titles) {
  const prompt =
    '你是商品名翻译器。把下面 JSON 数组里的每个英文商品名翻译成简洁的简体中文,保留品牌名和型号不翻译。' +
    '只返回一个 JSON 数组,每一项是 { "zh": "中文名" },顺序与输入一致,不要输出任何其他内容。\n\n' +
    JSON.stringify(titles)

  const data = await callKimiWithRetry({
    model: KIMI_MODEL,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.6, // kimi-k2.x 只允许 0.6
    thinking: { type: 'disabled' },
    stream: false
  })

  const content = data.choices?.[0]?.message?.content || ''

  // 容错:去掉 markdown 围栏后解析
  const cleaned = String(content).replace(/^```(?:json)?|```$/g, '').trim()
  try {
    const arr = JSON.parse(cleaned)
    if (!Array.isArray(arr)) throw new Error('返回不是数组')
    return arr.map((x) => (x && x.zh) || '')
  } catch (e) {
    throw new Error('无法解析 Kimi 返回:' + e.message + ' 原始:' + content.slice(0, 200))
  }
}

// 暂停
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function main() {
  if (!fs.existsSync(FILE)) {
    console.error(`找不到 ${FILE},请先运行 node scripts/import-google-shopping.js`)
    process.exit(1)
  }
  const data = JSON.parse(fs.readFileSync(FILE, 'utf8'))
  const goods = data.goods

  const pendingIdx = goods
    .map((g, i) => (!g.nameZh ? i : -1))
    .filter((i) => i !== -1)
  console.log(`共 ${goods.length} 条,待翻译 ${pendingIdx.length} 条`)

  const BATCH = 50 // 每批 50 条 → 850 条约 17 批
  let done = goods.length - pendingIdx.length
  let failed = 0

  for (let i = 0; i < pendingIdx.length; i += BATCH) {
    const idxs = pendingIdx.slice(i, i + BATCH)
    const titles = idxs.map((idx) => goods[idx].name)

    try {
      const zhList = await translateBatch(titles)
      idxs.forEach((idx, j) => {
        goods[idx].nameZh = zhList[j] || goods[idx].name
      })
      done += idxs.length
      console.log(`[${done}/${goods.length}] 本批 ${idxs.length} 条完成`)
    } catch (e) {
      failed += idxs.length
      console.error(`本批翻译失败(${e.message}),跳过 ${idxs.length} 条`)
    }

    fs.writeFileSync(FILE, JSON.stringify(data, null, 2))

    // 每批之间长间隔,避免触发 3 RPM 限流
    if (i + BATCH < pendingIdx.length) {
      console.log(`  ⏳ 等待 ${MIN_INTERVAL_MS / 1000}s 后再发下一批...`)
      await sleep(MIN_INTERVAL_MS)
    }
  }

  console.log(`\n完成!成功翻译 ${done} 条,失败 ${failed} 条。`)
  console.log(`文件已更新:${FILE}`)
}

main().catch((err) => {
  console.error('翻译失败:', err)
  process.exit(1)
})
