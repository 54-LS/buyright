/**
 * auth —— 登录认证路由(HttpOnly Cookie 方案)
 * ---------------------------------------------------------------
 * 方案说明:
 *   - 登录成功后,后端签发一个 JWT(含 userId)
 *   - JWT 放在 HttpOnly Cookie 里发给浏览器
 *   - 浏览器 JS 读不到这个 Cookie(防 XSS 窃取),但每次请求会自动带上
 *   - 退出登录 = 让 Cookie 过期(服务端不存 session,无状态 JWT)
 *
 * 接口一览:
 *   POST   /api/auth/register  注册   body: { username, password }
 *   POST   /api/auth/login     登录   body: { username, password }
 *   POST   /api/auth/logout    退出   无 body
 *   GET    /api/auth/me        获取当前登录用户(Cookie 里带 token 时)
 *
 * 需要登录的接口,在路由上挂 requireAuth 中间件即可。
 */
const express = require('express')
const jwt = require('jsonwebtoken')

const { register, login, findById } = require('../services/userStore')

const router = express.Router()

// Cookie 名
const COOKIE_NAME = 'buyright_token'
// 过期时间:7 天
const TOKEN_EXPIRES_MS = 7 * 24 * 60 * 60 * 1000
// 生产环境要设为 true(需 HTTPS);开发环境 http 用 false
const COOKIE_SECURE = process.env.NODE_ENV === 'production'

function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    console.error('[auth] 未配置 JWT_SECRET,请在 server/.env 中设置!')
  }
  return secret || 'dev-insecure-secret-change-me'
}

// 签发 token 并写入 HttpOnly Cookie
function setAuthCookie(res, userId) {
  const token = jwt.sign({ userId }, getJwtSecret(), { expiresIn: '7d' })
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true, // JS 读不到,防 XSS
    secure: COOKIE_SECURE,
    sameSite: 'lax', // 允许同站 + 顶级导航带 cookie
    maxAge: TOKEN_EXPIRES_MS,
    path: '/'
  })
}

// 清除 Cookie
function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, { path: '/' })
}

// ---------- 认证中间件:校验 Cookie 里的 JWT ----------
function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME]
  if (!token) {
    return res.status(401).json({ code: 401, msg: '未登录' })
  }
  try {
    const payload = jwt.verify(token, getJwtSecret())
    const user = findById(payload.userId)
    if (!user) {
      clearAuthCookie(res)
      return res.status(401).json({ code: 401, msg: '用户不存在' })
    }
    req.user = user // 后续接口可通过 req.user 拿当前用户
    next()
  } catch {
    clearAuthCookie(res)
    return res.status(401).json({ code: 401, msg: '登录已过期,请重新登录' })
  }
}

// ---------- 注册 ----------
router.post('/register', (req, res) => {
  const { username, password } = req.body || {}
  const result = register(username, password)
  if (!result.ok) {
    return res.status(400).json({ code: 400, msg: result.error })
  }
  res.json({ code: 200, msg: '注册成功', user: result.user })
})

// ---------- 登录 ----------
router.post('/login', (req, res) => {
  const { username, password } = req.body || {}
  const result = login(username, password)
  if (!result.ok) {
    return res.status(401).json({ code: 401, msg: result.error })
  }
  setAuthCookie(res, result.user.id)
  res.json({ code: 200, msg: '登录成功', user: result.user })
})

// ---------- 退出 ----------
router.post('/logout', (req, res) => {
  clearAuthCookie(res)
  res.json({ code: 200, msg: '已退出登录' })
})

// ---------- 获取当前登录用户 ----------
router.get('/me', requireAuth, (req, res) => {
  res.json({ code: 200, user: req.user })
})

module.exports = router
module.exports.requireAuth = requireAuth
