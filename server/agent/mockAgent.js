/**
 * mockAgent —— 阶段 2 的「AI 编排」(仍是假模型,但已在后端)
 * ---------------------------------------------------------------
 * 作用:接收用户一句话,内部做两件事:
 *   1. 用简单规则解析出 品类/场景/预算(阶段 3 换成 DeepSeek 意图识别)
 *   2. 调用 searchGoods(确定性筛选)拿商品,拼一句解释返回
 *
 * 到阶段 3,这里会改成真实的 DeepSeek function calling 流程:
 *   - system prompt + tools 定义
 *   - 模型返回 tool_calls → 执行 searchGoods → 把结果回填给模型
 *   - 模型再生成最终自然语言回答
 * 届时「解释文字」由模型生成,但「商品数据」仍由 searchGoods 决定。
 */
const { searchGoods } = require('../services/searchGoods')

const CATEGORY_KEYWORDS = {
  手机: ['手机', 'iphone', '苹果', '三星', '小米', '华为', 'pixel'],
  笔记本: ['笔记本', '电脑', 'macbook', 'laptop', 'thinkpad', '拯救者', '联想'],
  耳机: ['耳机', 'airpods', '头戴式', '降噪', '蓝牙耳机', '耳麦'],
  平板: ['平板', 'ipad', 'kindle'],
  智能手表: ['手表', 'apple watch', '智能手环', 'fitbit'],
  相机: ['相机', '单反', '微单', 'canon', 'nikon'],
  电视: ['电视', 'tv', 'oled', '显示器'],
  游戏: ['游戏机', 'ps5', 'xbox', 'switch', '任天堂'],
  服饰: ['衣服', '卫衣', '牛仔裤', 't恤', '外套', 'nike', 'zara', 'levi', '鞋', '衬衫'],
  美妆: ['香水', '口红', '护肤品', '化妆品', 'lancome', '雅诗兰黛'],
  家居: ['吸尘器', 'dyson', '咖啡机', '台灯', '电水壶', '戴森'],
  运动: ['哑铃', '瑜伽', '跑步机', '健身'],
  玩具: ['乐高', 'lego', '玩具', '手办'],
  数码配件: ['充电宝', '充电器', '手机壳', '数据线', '支架'],
  雨具: ['雨伞', '伞', '雨衣', '雨具', '长柄伞', '折叠伞'],
  防晒: ['防晒', '防晒衣', '防晒霜', '冰袖', '防晒帽', '遮阳'],
  保温杯: ['保温杯', '保温壶', '杯子', '水杯', '保温', '焖烧杯']
}

const SCENARIO_KEYWORDS = [
  '雨天通勤', '通勤', '便携', '折叠', '户外', '办公', '泡茶',
  '家庭', '车载', '骑车', '轻便', '防晒通勤', '平价', '海边度假', '女士轻便', '开车'
]

function extractCategory(text) {
  for (const [cat, words] of Object.entries(CATEGORY_KEYWORDS)) {
    if (words.some((w) => text.includes(w))) return cat
  }
  return null
}

function extractScenario(text) {
  return SCENARIO_KEYWORDS.find((s) => text.includes(s)) || null
}

function extractBudget(text) {
  // 匹配「150以内/以内150/150元左右/预算300/不超过200」等常见说法
  const patterns = [
    /(\d{2,4})\s*元?\s*(以内|以下|左右|内|预算)/,
    /预算\s*(\d{2,4})/,
    /(不超过|不超|最多|上限)\s*(\d{2,4})/,
    /(\d{2,4})\s*块钱?/
  ]
  for (const re of patterns) {
    const m = text.match(re)
    if (m) {
      // 兼容「预算300」捕获组顺序:优先取后面出现的数字
      const num = Number(m[m.length - 1])
      if (!isNaN(num)) return num
    }
  }
  return null
}

// 把货币代码转成符号,用于展示
const CURRENCY_SYMBOL = { CNY: '¥', USD: '$', GBP: '£', EUR: '€' }

function fmtPrice(p) {
  const sym = CURRENCY_SYMBOL[p.currency] || p.currency || '¥'
  return `${sym}${p.price}`
}

/**
 * 造一句解释(阶段 2 先用模板;阶段 3 换成 DeepSeek 生成)
 */
function buildExplanation({ category, scenario, budget }, results) {
  const parts = []
  if (category) parts.push(`「${category}」`)
  if (scenario) parts.push(`适合${scenario}`)
  if (budget != null) parts.push(`预算${budget}以内`)

  if (results.length === 0) {
    return `抱歉,${parts.join('、')}没有找到合适的商品。可以试试放宽预算、换个品类,或去掉场景限制。`
  }

  const top = results[0]
  const head = `根据你的需求(${parts.join('、')}),帮你筛选出 ${results.length} 款:`
  const topLine = `其中最热销的是「${top.name}」${fmtPrice(top)},评分 ${top.rating},已售 ${top.sales} 件。`
  const tail = `都在你的条件范围内,点卡片可查看详情。`
  return head + topLine + tail
}

/**
 * 对外入口:输入用户一句话,返回 { reply, products }
 */
async function agentChat(userText) {
  const text = (userText || '').trim()
  if (!text) return { reply: '请输入你想买什么~', products: [] }

  const category = extractCategory(text)
  const scenario = extractScenario(text)
  const budget = extractBudget(text)

  const products = searchGoods({ category, scenario, maxPrice: budget, sort: 'sales', limit: 3 })
  const reply = buildExplanation({ category, scenario, budget }, products)

  return { reply, products }
}

module.exports = { agentChat, extractCategory, extractScenario, extractBudget }
