/**
 * userStore —— 基于 JSON 文件的用户存储
 * ---------------------------------------------------------------
 * 为什么用文件而不是数据库?
 *  - 这是一个演示/面试项目,不想引入数据库依赖,文件存储够用
 *  - 每个用户存为 JSON,密码用 Node 内置 crypto.scrypt 哈希(不存明文)
 *
 * 数据结构(server/data/users.json):
 * {
 *   "users": [
 *     { "id": "u_xxx", "username": "admin", "passwordHash": "...", "salt": "...", "createdAt": "..." }
 *   ]
 * }
 */
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const DATA_DIR = path.join(__dirname, '..', 'data')
const USERS_FILE = path.join(DATA_DIR, 'users.json')

// ---------- 读写 users.json ----------
function readUsers() {
  if (!fs.existsSync(USERS_FILE)) return { users: [] }
  try {
    return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'))
  } catch {
    return { users: [] }
  }
}

function writeUsers(db) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
  fs.writeFileSync(USERS_FILE, JSON.stringify(db, null, 2))
}

// ---------- 密码哈希(scrypt,带随机盐) ----------
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return { salt, hash }
}

function verifyPassword(password, salt, expectedHash) {
  const { hash } = hashPassword(password, salt)
  // 常量时间比较,防时序攻击
  const a = Buffer.from(hash, 'hex')
  const b = Buffer.from(expectedHash, 'hex')
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

// ---------- 对外 API ----------

// 预置默认账号(第一次启动时创建)
function ensureDefaultUser() {
  const db = readUsers()
  if (!db.users.some((u) => u.username === 'admin')) {
    const { salt, hash } = hashPassword('admin123')
    db.users.push({
      id: 'u_admin',
      username: 'admin',
      salt,
      passwordHash: hash,
      createdAt: new Date().toISOString()
    })
    writeUsers(db)
    console.log('[userStore] 已创建默认账号 admin / admin123')
  }
}

// 注册新用户;返回 { ok, error?, user? }
function register(username, password) {
  if (!username || !password) return { ok: false, error: '用户名和密码不能为空' }
  if (String(username).length < 2) return { ok: false, error: '用户名至少 2 个字符' }
  if (String(password).length < 6) return { ok: false, error: '密码至少 6 个字符' }

  const db = readUsers()
  const exists = db.users.find((u) => u.username === username)
  if (exists) return { ok: false, error: '用户名已存在' }

  const { salt, hash } = hashPassword(String(password))
  const user = {
    id: 'u_' + crypto.randomBytes(6).toString('hex'),
    username: String(username),
    salt,
    passwordHash: hash,
    createdAt: new Date().toISOString()
  }
  db.users.push(user)
  writeUsers(db)

  // 返回不含敏感字段的用户对象
  return { ok: true, user: publicUser(user) }
}

// 校验登录;返回 { ok, error?, user? }
function login(username, password) {
  const db = readUsers()
  const user = db.users.find((u) => u.username === username)
  if (!user) return { ok: false, error: '用户名或密码错误' }

  const valid = verifyPassword(String(password), user.salt, user.passwordHash)
  if (!valid) return { ok: false, error: '用户名或密码错误' }

  return { ok: true, user: publicUser(user) }
}

// 按 id 查用户
function findById(id) {
  const db = readUsers()
  const user = db.users.find((u) => u.id === id)
  return user ? publicUser(user) : null
}

// 去掉敏感字段
function publicUser(u) {
  return { id: u.id, username: u.username, createdAt: u.createdAt }
}

// 启动时确保默认账号存在
ensureDefaultUser()

module.exports = { register, login, findById }
