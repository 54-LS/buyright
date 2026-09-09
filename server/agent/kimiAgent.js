/**
 * kimiAgent —— 阶段 3:真实 LLM Function Calling(OpenAI 兼容格式)
 * ---------------------------------------------------------------
 * 使用 Kimi / Moonshot 大模型,通过 function calling 让模型决定
 * 「什么时候调 searchProduct 工具」。流程:
 *
 *   ① 把用户消息 + 工具定义(tools)发给 Kimi
 *   ② 模型判断需要查商品 → 返回 tool_calls(不直接给文字)
 *   ③ 后端执行 searchGoods(确定性筛选,预算硬过滤在这里)
 *   ④ 把工具结果以 role:'tool' 回填给模型
 *   ⑤ 模型拿到真实数据,组织成自然语言回答返回
 *
 * 与 OpenAI 官方接口兼容(baseURL 换成 Moonshot / Kimi 即可)。
 *
 * 若调用失败或没有 KIMI_API_KEY,请使用兜底的 mockAgent(见 index.js)。
 */
const { searchGoods } = require('../services/searchGoods')

const KIMI_API_KEY = process.env.KIMI_API_KEY
const KIMI_BASE_URL = process.env.KIMI_BASE_URL || 'https://api.moonshot.cn/v1'
const KIMI_MODEL = process.env.KIMI_MODEL || 'kimi-k2.6' // 默认 kimi-k2.6(按账号可用模型调整)

// ---------------------------------------------------------------
// 工具定义:这是给模型看的「说明书」,描述它可以用什么工具、参数是什么
// 注意:execute 字段是本地函数,不会发给模型(模型只看到 name/description/parameters)
// ---------------------------------------------------------------
const tools = [
  {
    type: 'function',
    function: {
      name: 'searchProduct',
      description:
        '在数码商品库中检索商品。当用户想买数码产品(手机/笔记本/平板/耳机/手表/相机等)或提到预算、想让你推荐对比时,必须调用本工具查询真实数据。禁止凭记忆虚构商品或价格。',
      parameters: {
        type: 'object',
        properties: {
          keyword: {
            type: 'string',
            description:
              '商品关键词,支持英文或中文(如 iphone / macbook / ipad / 手机 / 笔记本 / 耳机),会匹配商品原名与中文名'
          },
          category: {
            type: 'string',
            description:
              '商品品类(中文)。注意:手表对应「智能手表」;库中品类为:手机、笔记本、平板、耳机、智能手表、相机。拿不准就传 keyword,别硬猜品类'
          },
          scenario: {
            type: 'string',
            description:
              '使用场景,仅当用户明确提到 办公/学习/游戏/运动 时才传;像「送人/礼物/日常」这类请勿传,避免过滤过头'
          },
          maxPrice: {
            type: 'number',
            description: '预算上限(注意:商品以美元 USD 计价,按美元数值传,如 5000 表示 $5000)'
          },
          minRating: {
            type: 'number',
            description: '最低评分(0~5),如 4.5'
          },
          sort: {
            type: 'string',
            enum: ['sales', 'price_asc', 'rating'],
            description: '排序方式:sales=销量最高,price_asc=价格从低到高,rating=评分最高'
          }
        },
        required: ['keyword']
      }
    },
    // execute 不会被发送给模型,由本地代码调用,做确定性筛选
    execute: async (args) => {
      const data = searchGoods({
        keyword: args.keyword,
        category: args.category,
        scenario: args.scenario,
        maxPrice: args.maxPrice != null ? Number(args.maxPrice) : null,
        minRating: args.minRating != null ? Number(args.minRating) : null,
        sort: args.sort || 'sales',
        limit: 3
      })
      return data
    }
  }
]

// 组装给模型的 system 提示,约束它只做「解释与对比」,不编造商品
function buildSystemPrompt() {
  return (
    '你是一个专业的「数码好物」购物决策助手,叫「买对」。\n' +
    '你的职责范围:只推荐数码产品——手机、笔记本电脑、平板、耳机、智能手表、相机、电视、游戏主机、音响、数码配件。\n' +
    '必须遵守的规则:\n' +
    '1. 只要用户想买数码产品、让你推荐/对比/挑选,就必须先调用 searchProduct 工具查询「真实商品库」,绝不能凭自己的记忆推荐商品或价格。\n' +
    '2. 你只能推荐工具返回的商品,不得虚构工具返回列表之外的商品、价格、评分、销量。\n' +
    '3. 用简体中文回答,语气友好、简洁。可以对比 1~3 款商品,说明推荐理由和不推荐的原因。\n' +
    '4. 工具返回的商品名可能是英文(如 "Apple iPhone 15 128GB Blue"),回答时请用自然中文介绍,并保留品牌与型号。\n' +
    '5. 商品价格以美元 USD 计价(如 $799),回答时要带上货币符号,不要默认是人民币。\n' +
    '6. 如果用户问的是数码之外的东西(衣服、鞋子、食品、家具、美妆、图书等),不要调用工具,直接友好说明:"我目前只做数码产品推荐哦,手机/笔记本/平板这些都可以帮你挑。你想看哪类?"\n' +
    '7. 如果调用工具后返回为空,如实告诉用户这个具体型号/预算暂时没有找到,并建议:换个品牌关键词、提高预算、或看看相近品类。\n' +
    '8. 开场如果用户没说要买什么,可以简单引导:"我可以帮你推荐手机、笔记本、平板、耳机这些数码好物,预算多少?想买什么类型?"'
  )
}

/**
 * 调用一次 Kimi chat completions
 */
async function callKimi({ messages }) {
  const resp = await fetch(`${KIMI_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${KIMI_API_KEY}`
    },
    body: JSON.stringify({
      model: KIMI_MODEL,
      messages,
      tools,
      tool_choice: 'auto', // 让模型自己决定是否调工具
      // kimi-k2.x 默认开启 thinking(深度思考)。购物推荐场景不需要,
      // 显式关闭可避免「思考模式 + 工具调用」的兼容问题,响应也更快。
      thinking: { type: 'disabled' },
      stream: false
    })
  })

  if (!resp.ok) {
    const text = await resp.text().catch(() => '')
    throw new Error(`Kimi API ${resp.status}: ${text.slice(0, 300)}`)
  }
  return resp.json()
}

/**
 * 对话入口(与 mockAgent.agentChat 同签名,方便 index.js 切换)
 * @param {string} userText 用户一句话
 * @returns {Promise<{reply: string, products: Array}>}
 */
async function agentChat(userText) {
  const text = (userText || '').trim()
  if (!text) return { reply: '请输入你想买什么~', products: [] }

  // 历史消息固定为「单轮」:系统 + 本次用户输入(后续阶段再加多轮)
  const messages = [
    { role: 'system', content: buildSystemPrompt() },
    { role: 'user', content: text }
  ]

  // 允许模型在极端情况下连续多次调工具,但最多 3 轮防死循环
  const MAX_ROUNDS = 3
  let products = []
  let finalContent = ''

  for (let round = 0; round < MAX_ROUNDS; round++) {
    const data = await callKimi({ messages })
    const message = data.choices?.[0]?.message || {}
    finalContent = message.content || ''

    // 模型没有要求调用工具 → 已给出最终回答,结束
    if (!message.tool_calls || message.tool_calls.length === 0) {
      break
    }

    // 模型要求调用工具:先把它的 tool_call 消息加入历史
    messages.push(message)

    // 逐个执行工具调用,把结果回填为 role:'tool'
    for (const call of message.tool_calls) {
      const fnName = call.function?.name
      const fnArgs = safeParse(call.function?.arguments)

      const tool = tools.find((t) => t.function.name === fnName)
      if (!tool) {
        // 模型调了不存在的工具 → 回填一个错误提示,让它自己纠正
        messages.push({
          role: 'tool',
          tool_call_id: call.id,
          content: JSON.stringify({ error: `未知工具: ${fnName}` })
        })
        continue
      }

      const result = await tool.execute(fnArgs || {})
      if (fnName === 'searchProduct') products = result // 记录最终商品供前端渲染

      messages.push({
        role: 'tool',
        tool_call_id: call.id,
        content: JSON.stringify(result)
      })
    }
    // 继续循环 → 模型会基于工具结果生成最终回答(或再次调工具)
  }

  if (!finalContent.trim()) {
    finalContent = '抱歉,我暂时无法处理这个请求,请换个说法试试。'
  }

  return { reply: finalContent, products }
}

// 安全解析模型返回的 JSON 字符串(模型偶尔会返回畸形 JSON)
function safeParse(str) {
  if (!str) return {}
  try {
    return JSON.parse(str)
  } catch {
    // 去掉可能的 markdown 围栏再试一次
    const cleaned = String(str).replace(/^```(?:json)?|```$/g, '').trim()
    try {
      return JSON.parse(cleaned)
    } catch {
      return {}
    }
  }
}

module.exports = { agentChat }
