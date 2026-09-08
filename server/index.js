/**
 * buyright 后端入口(阶段 3)
 * ---------------------------------------------------------------
 * 职责:
 *   GET  /api/goods/search  确定性商品检索接口(可供前端/工具直接调)
 *   POST /api/agent/chat    Agent 对话接口
 *
 * 阶段 3:对话接口优先走「真实 Kimi function calling」;
 *        若未配置 KIMI_API_KEY 或调用出错,自动退回本地 mockAgent,保证演示可用。
 */
require('dotenv').config()

const express = require('express')
const cors = require('cors')

const { searchGoods } = require('./services/searchGoods')

// 有真实 Key → 优先用 Kimi function calling;否则用 mock(本地规则版)
const useKimi = !!process.env.KIMI_API_KEY
const { agentChat: kimiAgentChat } = useKimi ? require('./agent/kimiAgent') : { agentChat: null }
const { agentChat: mockAgentChat } = require('./agent/mockAgent')

const app = express()
const PORT = process.env.PORT || 3002

app.use(cors()) // 开发阶段放开跨域
app.use(express.json())

// ---------- 商品检索(确定性) ----------
// GET /api/goods/search?keyword=伞&category=雨具&scenario=雨天通勤&maxPrice=150&sort=sales&limit=3
app.get('/api/goods/search', (req, res) => {
  const { keyword, category, scenario, sort, limit } = req.query

  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null
  const minRating = req.query.minRating ? Number(req.query.minRating) : null

  const data = searchGoods({
    keyword: keyword || null,
    category: category || null,
    scenario: scenario || null,
    maxPrice,
    minRating,
    sort: sort || 'sales',
    limit: limit ? Number(limit) : 5
  })

  res.json({ code: 200, msg: '查询成功', data })
})

// ---------- Agent 对话 ----------
// POST /api/agent/chat   body: { messages: [{ role, content }] }
// 兼容两种入参:直接传 text 字符串,或传 messages 数组(取最后一条 user)
app.post('/api/agent/chat', async (req, res) => {
  try {
    const body = req.body || {}
    let userText = ''

    if (typeof body.text === 'string') {
      userText = body.text
    } else if (Array.isArray(body.messages)) {
      const lastUser = [...body.messages].reverse().find((m) => m.role === 'user')
      userText = lastUser?.content || ''
    }

    let reply, products
    if (useKimi) {
      try {
        // 真实 Kimi function calling
        const r = await kimiAgentChat(userText)
        reply = r.reply
        products = r.products
        console.log(`[agent/chat] engine=kimiAgent input="${userText.slice(0, 30)}" products=${products.length}`)
      } catch (err) {
        // Kimi 调用失败(网络/Key/限流)→ 自动退回本地 mock,保证演示可用
        console.error('[agent/chat] kimiAgent 失败,退回 mockAgent:', err.message)
        const r = await mockAgentChat(userText)
        reply = r.reply
        products = r.products
        console.log(`[agent/chat] engine=mockAgent(fallback) products=${products.length}`)
      }
    } else {
      const r = await mockAgentChat(userText)
      reply = r.reply
      products = r.products
      console.log(`[agent/chat] engine=mockAgent input="${userText.slice(0, 30)}" products=${products.length}`)
    }
    res.json({ code: 200, reply, products })
  } catch (err) {
    console.error('agent/chat 出错:', err)
    res.status(500).json({ code: 500, msg: '服务器内部错误', reply: '出错了,请稍后再试', products: [] })
  }
})

// 健康检查
app.get('/api/health', (req, res) => res.json({ code: 200, msg: 'ok' }))

app.listen(PORT, () => {
  console.log(`[buyright] server running at http://localhost:${PORT}`)
})
