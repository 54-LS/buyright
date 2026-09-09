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
const cookieParser = require('cookie-parser')

const { searchGoods } = require('./services/searchGoods')
const authRouter = require('./auth/auth')
const { requireAuth } = require('./auth/auth')

// 有真实 Key → 优先用 Kimi function calling;否则用 mock(本地规则版)
const useKimi = !!process.env.KIMI_API_KEY
const { agentChat: kimiAgentChat } = useKimi ? require('./agent/kimiAgent') : { agentChat: null }
const { agentChat: mockAgentChat } = require('./agent/mockAgent')

const app = express()
const PORT = process.env.PORT || 3002

// 跨域:允许前端地址,并开启 credentials(否则浏览器不会保存/发送 Cookie)
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173'
app.use(
  cors({
    origin: CLIENT_ORIGIN, // 明确指定前端来源
    credentials: true, // 允许携带 Cookie(关键!)
  })
)
app.use(express.json())
app.use(cookieParser())

// ---------- 登录认证路由 ----------
// POST /api/auth/register | POST /api/auth/login | POST /api/auth/logout | GET /api/auth/me
app.use('/api/auth', authRouter)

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

// ---------- Agent 对话(需登录)----------
// POST /api/agent/chat   body: { messages: [{ role, content }] }
// 需要 Cookie 里带登录 token(见 auth),否则 401
app.post('/api/agent/chat', requireAuth, async (req, res) => {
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
