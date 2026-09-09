/**
 * searchGoods —— 确定性商品检索(阶段 4:真实数据集版)
 * ---------------------------------------------------------------
 * 这就是「规则化 Tool」:接收结构化条件,做过滤 + 排序 + 截断。
 *
 * 在阶段 3 里,这个函数会被包装成 Agent 的一个工具(searchProduct),
 * 由 Kimi 通过 function calling 来调用。所以它的入参、出参
 * 设计成和「工具参数」一致:keyword / category / scenario / maxPrice /
 * minRating / sort / limit。
 *
 * 数据来源见 goodsLoader:优先用真实数据集(google shopping 导入),
 * 否则回退内置 mock。
 *
 * 注意:预算过滤(maxPrice)在这里用代码硬做,超预算商品直接淘汰,
 * 模型(或上层调用方)没有能力越过这个限制。
 */
const { goods } = require('./goodsLoader')

// 取字符串字段,空值安全
function str(g, field) {
  const v = g[field]
  return v == null ? '' : String(v)
}

// 名称/标签的关键词命中判断
// 兼容两类数据结构:
//  - mock 数据:有 name(中文) + tag[]
//  - 真实数据(google shopping 导入):有 name(英文原名) + nameZh(中文) + category
function matchesKeyword(g, keyword) {
  if (!keyword) return true
  const kw = keyword.toLowerCase()
  // 英文原文 / 中文名 / 品类 / 标签 / 场景 都参与匹配
  const haystacks = [
    str(g, 'name'),
    str(g, 'nameZh'),
    str(g, 'category'),
    (g.tag || []).join(' '),
    (g.scenario || []).join(' ')
  ].join(' ').toLowerCase()
  return haystacks.includes(kw)
}

/**
 * 多条件筛选
 * @param {Object} opts
 * @param {string} [opts.keyword]   名称/标签模糊匹配,如 伞
 * @param {string} [opts.category]  品类精确,如 雨具 / 防晒 / 保温杯
 * @param {string} [opts.scenario]  场景包含,如 雨天通勤
 * @param {number} [opts.maxPrice]  预算硬上限(超预算直接淘汰)
 * @param {number} [opts.minRating] 最低评分
 * @param {string} [opts.sort]      sales=销量 | price_asc=价格升 | rating=评分
 * @param {number} [opts.limit]     返回条数,默认 5
 */
function searchGoods(opts = {}) {
  const {
    keyword = null,
    category = null,
    scenario = null,
    maxPrice = null,
    minRating = null,
    sort = 'sales',
    limit = 5
  } = opts

  let list = [...goods]

  if (keyword) list = list.filter((g) => matchesKeyword(g, keyword))
  // 品类用「包含」匹配:模型可能传「手表」而库里叫「智能手表」,精确匹配会漏
  if (category) list = list.filter((g) => str(g, 'category').includes(category) || category.includes(str(g, 'category')))
  if (scenario) list = list.filter((g) => (g.scenario || []).some((s) => s.includes(scenario)))
  if (maxPrice != null) list = list.filter((g) => g.price <= maxPrice)
  if (minRating != null) list = list.filter((g) => (g.rating || 0) >= minRating)

  if (sort === 'price_asc') list.sort((a, b) => a.price - b.price)
  else if (sort === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0))
  else list.sort((a, b) => (b.sales || 0) - (a.sales || 0)) // 默认按销量

  // ---- 容错:搜不到就逐级放宽条件 ----
  // 模型传参往往不准(如 category 传「手表」、scenario 传「送礼」),导致过度过滤。
  // 预算 maxPrice 是核心硬约束,始终保留;其余条件搜不到时逐级放宽。
  if (list.length === 0) {
    // 第 1 级:去掉 scenario(场景词最容易猜错)
    if (scenario) {
      list = goods.filter(
        (g) =>
          (!keyword || matchesKeyword(g, keyword)) &&
          (!category || str(g, 'category').includes(category) || category.includes(str(g, 'category'))) &&
          (maxPrice == null || g.price <= maxPrice) &&
          (minRating == null || (g.rating || 0) >= minRating)
      )
    }
    // 第 2 级:再去掉 category(保留 keyword + 预算)
    if (list.length === 0 && category) {
      list = goods.filter(
        (g) =>
          (!keyword || matchesKeyword(g, keyword)) &&
          (maxPrice == null || g.price <= maxPrice) &&
          (minRating == null || (g.rating || 0) >= minRating)
      )
    }
  }

  // 统一输出结构:给前端/模型一个稳定 schema(兼容 mock 和真实数据)
  const picked = list.slice(0, limit).map((g) => ({
    id: g.id,
    name: str(g, 'nameZh') || str(g, 'name'), // 优先中文名(真实数据),mock 无 nameZh 则用 name
    nameEn: str(g, 'name'),
    category: str(g, 'category'),
    price: g.price,
    originalPrice: g.originalPrice || g.price,
    currency: g.currency || 'CNY', // 真实数据保留原货币,mock 默认人民币
    rating: g.rating || 0,
    sales: g.sales || 0,
    imgUrl: g.imgUrl || '',
    url: g.url || '#',
    tag: g.tag || [],
    scenario: g.scenario || []
  }))

  return picked
}

module.exports = { searchGoods }
