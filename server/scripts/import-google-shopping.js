#!/usr/bin/env node
/**
 * import-google-shopping —— 一次性导入脚本(修正版:用 csv-parse 库)
 * ---------------------------------------------------------------
 * 作用:把 Google Shopping 示例数据集(CSV,github 1001 条)
 *      下载 → 解析 → 清洗 → 字段映射 → 输出成 buyright 商品库
 *      (server/data/goods.generated.json)
 *
 * 相比手写解析器,改用 npm 的 csv-parse 库,能正确处理:
 *   - 引号内嵌逗号 / 转义双引号 / 跨行字段
 *   - 脏价格如 "LOW PRICE$1,091.99" / "SALE$177.71$406.21Was..."
 *
 * 输出结构(与 searchGoods 兼容):
 *   { id, name, nameZh, category, price, currency, rating, sales, imgUrl, url, scenario }
 *
 * 用法:
 *   cd server
 *   npm install            # 先安装依赖(csv-parse)
 *   node scripts/import-google-shopping.js
 */
const fs = require('fs')
const path = require('path')
const { parse } = require('csv-parse/sync')

// ---------------------------------------------------------------
// 1. 下载 CSV(带缓存)
// ---------------------------------------------------------------
const CSV_URL =
  'https://raw.githubusercontent.com/luminati-io/Google-Shopping-dataset-sample/main/Google-Shopping-dataset-sample.csv'
const DATA_DIR = path.join(__dirname, '..', 'data')
const CSV_PATH = path.join(DATA_DIR, 'google-shopping-sample.csv')
const OUT_PATH = path.join(DATA_DIR, 'goods.generated.json')

function download(url, dest) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(dest) && fs.statSync(dest).size > 100000) {
      console.log(`[1/5] 已存在缓存 ${path.basename(dest)},跳过下载`)
      return resolve()
    }
    console.log(`[1/5] 下载 ${url}`)
    const mod = url.startsWith('https') ? require('https') : require('http')
    const file = fs.createWriteStream(dest)
    mod.get(url, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        resolve(download(res.headers.location, dest))
        return
      }
      if (res.statusCode !== 200) {
        reject(new Error(`下载失败 HTTP ${res.statusCode}`))
        return
      }
      res.pipe(file)
      file.on('finish', () => file.close(() => resolve()))
    }).on('error', reject)
  })
}

// ---------------------------------------------------------------
// 3. 清洗辅助函数
// ---------------------------------------------------------------
// 从畸形数组/字符串里提取第一张图 URL
function extractImageUrl(raw) {
  if (!raw) return ''
  const urls = String(raw).match(/https?:\/\/[^"'\\\s,]+/g)
  return urls && urls.length ? urls[0] : ''
}

// 提取价格:从各种脏字符串里找出第一个合理的金额数字
// 例子:"$1,091.99"→1091.99 | "LOW PRICE$1,091.99"→1091.99
//       "SALE$177.71$406.21Was $406.21..."→177.71(取第一个)
function parsePrice(raw) {
  if (!raw) return null
  const s = String(raw)
  // 取第一个形如 $1,234.56 或 1234.56 的数字(带 $ 优先)
  const m = s.match(/(?:\$|£|€)?\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?/)
  if (!m) return null
  const intPart = m[1].replace(/,/g, '')
  const decPart = m[2] ? '.' + m[2] : ''
  const price = parseFloat(intPart + decPart)
  return isNaN(price) ? null : price
}

// 判断货币
function detectCurrency(raw) {
  const s = String(raw || '')
  if (s.includes('£')) return 'GBP'
  if (s.includes('€')) return 'EUR'
  if (s.includes('$')) return 'USD'
  if (s.includes('¥')) return 'CNY'
  return 'USD'
}

// 从标题推断中文品类
function inferCategory(title) {
  const t = (title || '').toLowerCase()
  const rules = [
    { cat: '手机', kw: ['iphone', 'samsung galaxy', 'xiaomi', 'huawei', 'oneplus', 'pixel', 'smartphone', ' galaxy '] },
    { cat: '笔记本', kw: ['macbook', 'laptop', 'thinkpad', 'chromebook', 'notebook'] },
    { cat: '平板', kw: ['ipad', 'tablet', 'kindle'] },
    { cat: '耳机', kw: ['airpods', 'headphone', 'earbuds', 'headset', 'earphones'] },
    { cat: '智能手表', kw: ['apple watch', 'galaxy watch', 'fitbit', 'smartwatch', 'garmin'] },
    { cat: '相机', kw: ['camera', 'canon', 'nikon', 'dslr', 'mirrorless', 'gopro', 'lens'] },
    { cat: '电视', kw: ['television', 'smart tv', 'oled', 'led tv', '4k tv', 'samsung tv', 'lg tv', 'sony tv'] },
    { cat: '游戏', kw: ['playstation', 'xbox', 'nintendo', 'switch console', 'ps4', 'ps5', 'gaming console'] },
    { cat: '音响', kw: ['speaker', 'soundbar', 'sonos', 'jbl', 'homepod', 'echo dot'] },
    { cat: '家电', kw: ['dyson', 'vacuum', 'blender', 'coffee maker', 'kettle', 'toaster', 'air fryer', 'microwave', 'washer', 'fridge', 'refrigerator'] },
    { cat: '服饰', kw: ["levi", "jeans", "t-shirt", "shirt", "jacket", "dress", "hoodie", "sweater", "pants", "shoes", "sneaker", "nike", "adidas", "puma", "zara", "polo", "socks", "coat"] },
    { cat: '美妆', kw: ['perfume', 'cologne', 'makeup', 'lipstick', 'lancome', 'skincare', 'creme', 'moisturizer', 'foundation', 'eye shadow'] },
    { cat: '箱包', kw: ['backpack', 'handbag', 'luggage', 'suitcase', 'wallet', 'purse', 'bag'] },
    { cat: '运动', kw: ['yoga', 'dumbbell', 'treadmill', 'bicycle', 'bike', 'fitness', 'resistance band', 'weights'] },
    { cat: '玩具', kw: ['lego', 'barbie', 'hot wheels', 'nerf', 'action figure', 'doll', 'board game'] },
    { cat: '图书', kw: ['book', 'harry potter', 'hardcover', 'paperback', 'kindle book'] },
    { cat: '配件', kw: ['case', 'charger', 'cable', 'stand', 'screen protector', 'battery', 'power bank', 'mount', 'adapter'] },
  ]
  for (const r of rules) {
    if (r.kw.some((k) => t.includes(k))) return r.cat
  }
  return '其他'
}

// 从标题里尽量剥离广告垃圾,提取可读的短名
function cleanTitle(raw) {
  if (!raw) return ''
  // 去掉 JSON 数组形式的广告文案(以 [ 开头、含引号的)
  let t = String(raw)
  const arrMatch = t.match(/^(.+?),\[/)
  if (arrMatch) t = arrMatch[1]
  // 去掉残留的引号
  t = t.replace(/["\\]+/g, ' ').trim()
  return t
}

// ---------------------------------------------------------------
// 数码白名单:只有命中这些才保留(把工具/工业/房车/服饰等噪音筛掉)
// ---------------------------------------------------------------
// 强信号词:命中即保留
const STRONG_KW = [
  'iphone', 'ipad', 'macbook', 'samsung galaxy', 'galaxy s', 'galaxy note', 'google pixel',
  'xiaomi', 'huawei', 'oneplus', 'apple watch', 'galaxy watch', 'airpods', 'beats',
  'playstation', 'xbox', 'nintendo', 'kindle', 'fitbit', 'garmin', 'canon', 'nikon',
  'gopro', 'dyson', 'sonos', 'jbl', 'bose', 'sony wh', 'samsung tv', 'lg tv',
  'roku', 'chromecast', 'echo dot', 'homepod', 'thinkpad', 'dell ', 'hp ',
  'chromebook', 'surface', 'headphone', 'earbuds', 'headset', 'earphones',
  'smartwatch', 'smart watch', 'smartphone', 'laptop', 'tablet', 'camera',
  'television', 'monitor', 'speaker', 'soundbar', 'console', 'ps4', 'ps5',
  'switch', 'kindle', 'power bank', 'charger', 'ssd', 'hard drive', 'ram ',
  'graphics card', 'gpu', 'cpu ', 'motherboard', 'router', 'keyboard', 'mouse'
]

// 弱信号词:命中但需排除明确非数码的组合(如服饰里的含这些词)
const NEG_KW = [
  'jacket', 'jeans', 't-shirt', 'shirt', 'dress', 'hoodie', 'sweater', 'pants',
  'shoes', 'sneaker', 'socks', 'coat', 'skirt', 'blouse', 'polo', 'bra',
  'caravan', 'camper', 'trailer', 'fire detect', 'smoke detect', 'plunge saw',
  'circular saw', 'drill bit', 'screwdriver', 'wrench', 'weight control',
  'industrial', 'hvac', 'valve', 'pump', 'pipe', 'fitting', 'bearing', 'gear ',
  'furniture', 'sofa', 'chair', 'table ', 'bed ', 'pillow', 'blanket', 'towel',
  'food', 'snack', 'chocolate', 'coffee bean', 'vitamin', 'supplement'
]

function isDigitalProduct(title) {
  const t = title.toLowerCase()
  // 先排除明确非数码
  for (const kw of NEG_KW) {
    if (t.includes(kw)) return false
  }
  // 再判断是否命中数码关键词
  return STRONG_KW.some((kw) => t.includes(kw))
}

// ---------------------------------------------------------------
// 4. 主流程
// ---------------------------------------------------------------
async function main() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })

  await download(CSV_URL, CSV_PATH)

  console.log('[2/5] 用 csv-parse 解析 CSV...')
  const text = fs.readFileSync(CSV_PATH, 'utf8')

  let records
  try {
    records = parse(text, {
      columns: true, // 用第一行做表头
      skip_empty_lines: true,
      relax_quotes: true, // 容错:引号不严格闭合时不崩
      relax_column_count: true, // 容错:列数不一致时不崩
      bom: true
    })
  } catch (e) {
    console.error('[2/5] csv-parse 解析失败:', e.message)
    console.error('若持续失败,可能是 CSV 编码问题,尝试改用 import-google-shopping-legacy 或手动检查文件。')
    process.exit(1)
  }

  console.log(`[2/5] 解析完成,共 ${records.length} 条`)
  const missing = records.filter((r) => !r.title || !String(r.title).trim()).length
  console.log(`[2/5] 缺 title 的 ${missing} 条`)

  console.log('[3/5] 清洗 + 字段映射...')
  const goods = []
  const seen = new Set()

  for (const row of records) {
    const rawTitle = row.title || ''
    const title = cleanTitle(rawTitle)
    if (!title.trim()) continue

    // ★ 数码白名单:非数码商品(工具/工业/房车/服饰等)直接丢弃
    if (!isDigitalProduct(title)) continue

    const priceRaw = row.item_price || row.total_price || ''
    const price = parsePrice(priceRaw)
    if (price == null || price <= 0) continue // 无有效价格丢弃

    const rating = parseFloat(row.rating)
    const reviews = parseInt(row.reviews_count) || 0
    if (!isNaN(rating) && rating < 3.5) continue // 低分噪音丢弃

    const dedupeKey = title.toLowerCase()
    if (seen.has(dedupeKey)) continue
    seen.add(dedupeKey)

    goods.push({
      id: 'gs_' + String(goods.length + 1).padStart(5, '0'),
      name: title, // 英文原名(搜索用)
      nameZh: '', // 中文名(translate.js 填充)
      category: inferCategory(title),
      price,
      currency: detectCurrency(priceRaw),
      rating: isNaN(rating) ? 0 : rating,
      sales: reviews,
      imgUrl: extractImageUrl(row.images),
      url: row.url || '#',
      scenario: []
    })
  }

  const dist = {}
  for (const g of goods) dist[g.category] = (dist[g.category] || 0) + 1
  console.log('[3/5] 清洗后保留', goods.length, '条,品类分布:')
  console.table(dist)

  console.log(`[4/5] 写入 ${path.basename(OUT_PATH)}...`)
  fs.writeFileSync(OUT_PATH, JSON.stringify({ updatedAt: new Date().toISOString(), goods }, null, 2))
  console.log('[5/5] 完成!')
  console.log('\n下一步: 翻译中文名请运行 node scripts/translate.js')
  console.log('然后重启后端即可使用真实数据。')
}

main().catch((err) => {
  console.error('导入失败:', err)
  process.exit(1)
})
