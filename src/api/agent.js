/**
 * agent API —— 前端唯一会调的后端接口
 * ---------------------------------------------------------------
 * 阶段 2:POST /api/agent/chat
 * 阶段 3:接上 DeepSeek 后,前端代码不用变,变的只是后端内部实现。
 */
import http from './http'

/**
 * 发一句用户需求,拿回 AI 回答 + 商品列表
 * @param {string} text 用户输入,如「150 以内,雨天通勤用的伞推荐一把」
 * @returns {Promise<{reply: string, products: Array}>}
 */
export async function fetchChatAnswer(text) {
  const res = await http.post('/api/agent/chat', { text })
  const body = res.data
  if (body.code !== 200) {
    throw new Error(body.msg || '请求失败')
  }
  return { reply: body.reply, products: body.products || [] }
}
