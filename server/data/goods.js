/**
 * 服务端商品库 —— 均衡数码 mock(测试用)
 * ---------------------------------------------------------------
 * 说明:本项目测试/演示使用这套「自建数码 mock」,不用真实数据集。
 * 每类商品 10 条左右,覆盖:手机 / 笔记本 / 平板 / 耳机 / 智能手表 / 相机。
 *
 * 设计取舍:
 *  - 全中文名 + 美元价(配合 Kimi 的"外币"设定,便于演示)
 *  - 字段干净统一,不依赖真实数据清洗
 *  - 价格、评分、销量拉开梯度,方便演示"预算过滤 / 排序"
 *
 * 字段:
 *  id, name, category, price(USD), originalPrice, currency,
 *  scenario(场景数组), tag, rating(0~5), sales, url, imgUrl
 */

// 生成一张内联 SVG 占位图(带底色 + 品类字),避免依赖外网图片
function makeImg(category, text) {
  const colorMap = {
    手机: '#3b6ef6',
    笔记本: '#6c5ce7',
    平板: '#00a8a8',
    耳机: '#e17055',
    智能手表: '#00a86b',
    相机: '#8a4baf',
    电视: '#2d3436',
    游戏: '#c0392b'
  }
  const bg = colorMap[category] || '#8a8f99'
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">` +
    `<rect width="400" height="400" fill="${bg}"/>` +
    `<text x="50%" y="44%" font-size="100" fill="rgba(255,255,255,0.92)" text-anchor="middle" dominant-baseline="middle">${text}</text>` +
    `<text x="50%" y="58%" font-size="26" fill="rgba(255,255,255,0.75)" text-anchor="middle">${category}</text>` +
    `</svg>`
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg)
}

const rawGoods = [
  // ============ 手机 ============
  { id: 'p01', name: '苹果 iPhone 15 Pro', category: '手机', price: 999, originalPrice: 1099, currency: 'USD', scenario: ['旗舰', '拍照', '5G'], tag: ['iPhone', '苹果'], rating: 4.8, sales: 12000, url: '#', imgText: '15' },
  { id: 'p02', name: '苹果 iPhone 15', category: '手机', price: 799, originalPrice: 899, currency: 'USD', scenario: ['日常', '5G'], tag: ['iPhone', '苹果'], rating: 4.7, sales: 21000, url: '#', imgText: '15' },
  { id: 'p03', name: '三星 Galaxy S24 Ultra', category: '手机', price: 1199, originalPrice: 1299, currency: 'USD', scenario: ['旗舰', '拍照', '商务'], tag: ['三星', '安卓'], rating: 4.7, sales: 9800, url: '#', imgText: 'S24' },
  { id: 'p04', name: '三星 Galaxy S24', category: '手机', price: 899, originalPrice: 999, currency: 'USD', scenario: ['日常', '5G'], tag: ['三星', '安卓'], rating: 4.6, sales: 15000, url: '#', imgText: 'S24' },
  { id: 'p05', name: '小米 14 Ultra', category: '手机', price: 649, originalPrice: 749, currency: 'USD', scenario: ['拍照', '性价比'], tag: ['小米', '安卓'], rating: 4.5, sales: 18000, url: '#', imgText: '14' },
  { id: 'p06', name: '小米 14', category: '手机', price: 499, originalPrice: 599, currency: 'USD', scenario: ['日常', '性价比'], tag: ['小米', '安卓'], rating: 4.5, sales: 26000, url: '#', imgText: '14' },
  { id: 'p07', name: '华为 Mate 60 Pro', category: '手机', price: 1099, originalPrice: 1199, currency: 'USD', scenario: ['商务', '拍照', '卫星通信'], tag: ['华为', '安卓'], rating: 4.6, sales: 8000, url: '#', imgText: '60' },
  { id: 'p08', name: 'Google Pixel 8 Pro', category: '手机', price: 899, originalPrice: 999, currency: 'USD', scenario: ['拍照', '原生安卓'], tag: ['Google', '安卓'], rating: 4.5, sales: 7200, url: '#', imgText: 'P8' },
  { id: 'p09', name: '一加 12', category: '手机', price: 549, originalPrice: 649, currency: 'USD', scenario: ['性能', '性价比'], tag: ['一加', '安卓'], rating: 4.4, sales: 6000, url: '#', imgText: '12' },
  { id: 'p10', name: 'iPhone SE 3', category: '手机', price: 429, originalPrice: 499, currency: 'USD', scenario: ['入门', '小屏'], tag: ['iPhone', '苹果'], rating: 4.4, sales: 11000, url: '#', imgText: 'SE' },

  // ============ 笔记本 ============
  { id: 'n01', name: '苹果 MacBook Air 13 M3', category: '笔记本', price: 1099, originalPrice: 1199, currency: 'USD', scenario: ['轻薄', '办公', '学生'], tag: ['MacBook', '苹果'], rating: 4.8, sales: 9500, url: '#', imgText: 'Air' },
  { id: 'n02', name: '苹果 MacBook Pro 14 M3 Pro', category: '笔记本', price: 1999, originalPrice: 2199, currency: 'USD', scenario: ['专业', '剪辑', '开发'], tag: ['MacBook', '苹果'], rating: 4.9, sales: 6200, url: '#', imgText: 'Pro' },
  { id: 'n03', name: '联想 ThinkPad X1 Carbon Gen 12', category: '笔记本', price: 1549, originalPrice: 1699, currency: 'USD', scenario: ['商务', '轻薄'], tag: ['ThinkPad', '联想'], rating: 4.6, sales: 4800, url: '#', imgText: 'X1' },
  { id: 'n04', name: '联想拯救者 Y9000P', category: '笔记本', price: 1299, originalPrice: 1499, currency: 'USD', scenario: ['游戏', '高性能'], tag: ['拯救者', '联想'], rating: 4.7, sales: 8500, url: '#', imgText: 'Y9' },
  { id: 'n05', name: '戴尔 XPS 13 Plus', category: '笔记本', price: 1299, originalPrice: 1399, currency: 'USD', scenario: ['轻薄', '办公'], tag: ['XPS', '戴尔'], rating: 4.5, sales: 3900, url: '#', imgText: 'XPS' },
  { id: 'n06', name: '戴尔 灵越 16 Plus', category: '笔记本', price: 999, originalPrice: 1099, currency: 'USD', scenario: ['办公', '家庭'], tag: ['灵越', '戴尔'], rating: 4.4, sales: 5600, url: '#', imgText: '16' },
  { id: 'n07', name: '华硕 ROG 幻 16', category: '笔记本', price: 1799, originalPrice: 1999, currency: 'USD', scenario: ['游戏', '设计'], tag: ['ROG', '华硕'], rating: 4.7, sales: 4300, url: '#', imgText: 'ROG' },
  { id: 'n08', name: '华硕 灵耀 14', category: '笔记本', price: 899, originalPrice: 999, currency: 'USD', scenario: ['轻薄', '办公'], tag: ['灵耀', '华硕'], rating: 4.4, sales: 5100, url: '#', imgText: '14' },
  { id: 'n09', name: '华为 MateBook X Pro', category: '笔记本', price: 1499, originalPrice: 1699, currency: 'USD', scenario: ['商务', '轻薄'], tag: ['MateBook', '华为'], rating: 4.5, sales: 3400, url: '#', imgText: 'X' },
  { id: 'n10', name: '惠普 暗影精灵 10', category: '笔记本', price: 1199, originalPrice: 1399, currency: 'USD', scenario: ['游戏', '高性能'], tag: ['暗影精灵', '惠普'], rating: 4.5, sales: 6900, url: '#', imgText: '10' },

  // ============ 平板 ============
  { id: 't01', name: '苹果 iPad Pro 12.9 M4', category: '平板', price: 1299, originalPrice: 1399, currency: 'USD', scenario: ['绘画', '办公', '专业'], tag: ['iPad', '苹果'], rating: 4.8, sales: 5200, url: '#', imgText: 'Pro' },
  { id: 't02', name: '苹果 iPad Air 11 M2', category: '平板', price: 599, originalPrice: 699, currency: 'USD', scenario: ['学习', '追剧', '轻办公'], tag: ['iPad', '苹果'], rating: 4.7, sales: 8800, url: '#', imgText: 'Air' },
  { id: 't03', name: '苹果 iPad 第10代', category: '平板', price: 449, originalPrice: 499, currency: 'USD', scenario: ['学习', '入门'], tag: ['iPad', '苹果'], rating: 4.6, sales: 12000, url: '#', imgText: '10' },
  { id: 't04', name: '三星 Galaxy Tab S9 Ultra', category: '平板', price: 1099, originalPrice: 1199, currency: 'USD', scenario: ['办公', '大屏'], tag: ['三星', '安卓'], rating: 4.5, sales: 3800, url: '#', imgText: 'S9' },
  { id: 't05', name: '三星 Galaxy Tab S9 FE', category: '平板', price: 449, originalPrice: 529, currency: 'USD', scenario: ['学习', '性价比'], tag: ['三星', '安卓'], rating: 4.4, sales: 5600, url: '#', imgText: 'FE' },
  { id: 't06', name: '华为 MatePad Pro 13.2', category: '平板', price: 799, originalPrice: 899, currency: 'USD', scenario: ['办公', '绘画'], tag: ['MatePad', '华为'], rating: 4.5, sales: 4100, url: '#', imgText: '13' },
  { id: 't07', name: '小米平板 6S Pro', category: '平板', price: 499, originalPrice: 599, currency: 'USD', scenario: ['追剧', '学习', '性价比'], tag: ['小米', '安卓'], rating: 4.4, sales: 6700, url: '#', imgText: '6S' },
  { id: 't08', name: '联想小新 Pad Pro 12.7', category: '平板', price: 399, originalPrice: 479, currency: 'USD', scenario: ['追剧', '学生'], tag: ['小新', '联想'], rating: 4.3, sales: 7200, url: '#', imgText: '12' },

  // ============ 耳机 ============
  { id: 'e01', name: '苹果 AirPods Pro 2', category: '耳机', price: 249, originalPrice: 279, currency: 'USD', scenario: ['降噪', '通勤'], tag: ['AirPods', '苹果'], rating: 4.8, sales: 18000, url: '#', imgText: 'AP' },
  { id: 'e02', name: '苹果 AirPods 4', category: '耳机', price: 129, originalPrice: 149, currency: 'USD', scenario: ['日常', '通勤'], tag: ['AirPods', '苹果'], rating: 4.6, sales: 15000, url: '#', imgText: 'AP' },
  { id: 'e03', name: '索尼 WH-1000XM5 头戴降噪', category: '耳机', price: 399, originalPrice: 449, currency: 'USD', scenario: ['降噪', '头戴', '出差'], tag: ['索尼', '头戴'], rating: 4.8, sales: 8600, url: '#', imgText: 'XM5' },
  { id: 'e04', name: '索尼 WF-1000XM5 真无线', category: '耳机', price: 299, originalPrice: 329, currency: 'USD', scenario: ['降噪', '通勤'], tag: ['索尼', '真无线'], rating: 4.7, sales: 7900, url: '#', imgText: 'XM5' },
  { id: 'e05', name: 'Bose QuietComfort Ultra', category: '耳机', price: 429, originalPrice: 479, currency: 'USD', scenario: ['降噪', '头戴'], tag: ['Bose', '头戴'], rating: 4.7, sales: 4200, url: '#', imgText: 'QC' },
  { id: 'e06', name: '三星 Galaxy Buds2 Pro', category: '耳机', price: 199, originalPrice: 229, currency: 'USD', scenario: ['降噪', '通勤'], tag: ['三星', '真无线'], rating: 4.5, sales: 6800, url: '#', imgText: 'B2' },
  { id: 'e07', name: '小米 降噪耳机 Pro 4', category: '耳机', price: 99, originalPrice: 129, currency: 'USD', scenario: ['降噪', '性价比'], tag: ['小米', '真无线'], rating: 4.4, sales: 11000, url: '#', imgText: 'P4' },
  { id: 'e08', name: '华为 FreeBuds Pro 3', category: '耳机', price: 199, originalPrice: 229, currency: 'USD', scenario: ['降噪', '通勤'], tag: ['华为', '真无线'], rating: 4.5, sales: 7300, url: '#', imgText: 'F3' },
  { id: 'e09', name: '漫步者 NeoBuds Pro 2', category: '耳机', price: 149, originalPrice: 179, currency: 'USD', scenario: ['降噪', '性价比'], tag: ['漫步者', '真无线'], rating: 4.4, sales: 8200, url: '#', imgText: 'NB' },

  // ============ 智能手表 ============
  { id: 'w01', name: '苹果 Apple Watch Ultra 2', category: '智能手表', price: 799, originalPrice: 849, currency: 'USD', scenario: ['户外', '运动', '钛金属'], tag: ['Apple Watch', '苹果'], rating: 4.8, sales: 5600, url: '#', imgText: 'Ultra' },
  { id: 'w02', name: '苹果 Apple Watch Series 9', category: '智能手表', price: 399, originalPrice: 429, currency: 'USD', scenario: ['日常', '健康'], tag: ['Apple Watch', '苹果'], rating: 4.7, sales: 12000, url: '#', imgText: 'S9' },
  { id: 'w03', name: '苹果 Apple Watch SE 2', category: '智能手表', price: 249, originalPrice: 279, currency: 'USD', scenario: ['入门', '健康'], tag: ['Apple Watch', '苹果'], rating: 4.5, sales: 9800, url: '#', imgText: 'SE' },
  { id: 'w04', name: '三星 Galaxy Watch 6 Classic', category: '智能手表', price: 349, originalPrice: 399, currency: 'USD', scenario: ['商务', '健康'], tag: ['三星', '安卓'], rating: 4.5, sales: 5200, url: '#', imgText: 'W6' },
  { id: 'w05', name: '华为 Watch GT 4', category: '智能手表', price: 249, originalPrice: 299, currency: 'USD', scenario: ['运动', '长续航'], tag: ['华为', '安卓'], rating: 4.6, sales: 9100, url: '#', imgText: 'GT4' },
  { id: 'w06', name: '小米 Watch S3', category: '智能手表', price: 149, originalPrice: 179, currency: 'USD', scenario: ['性价比', '运动'], tag: ['小米', '安卓'], rating: 4.3, sales: 7600, url: '#', imgText: 'S3' },
  { id: 'w07', name: '佳明 Forerunner 265', category: '智能手表', price: 449, originalPrice: 499, currency: 'USD', scenario: ['跑步', '专业运动'], tag: ['佳明', '运动'], rating: 4.7, sales: 3100, url: '#', imgText: '265' },

  // ============ 相机 ============
  { id: 'c01', name: '佳能 EOS R6 Mark II', category: '相机', price: 2499, originalPrice: 2699, currency: 'USD', scenario: ['专业', '视频', '全画幅'], tag: ['佳能', '微单'], rating: 4.8, sales: 2200, url: '#', imgText: 'R6' },
  { id: 'c02', name: '索尼 A7M4 全画幅微单', category: '相机', price: 2499, originalPrice: 2699, currency: 'USD', scenario: ['专业', '视频', '全画幅'], tag: ['索尼', '微单'], rating: 4.8, sales: 2800, url: '#', imgText: 'A7' },
  { id: 'c03', name: '尼康 Z6 III', category: '相机', price: 2199, originalPrice: 2399, currency: 'USD', scenario: ['专业', '全画幅'], tag: ['尼康', '微单'], rating: 4.7, sales: 1500, url: '#', imgText: 'Z6' },
  { id: 'c04', name: '富士 X-T5', category: '相机', price: 1699, originalPrice: 1799, currency: 'USD', scenario: ['复古', '拍照', '半画幅'], tag: ['富士', '微单'], rating: 4.8, sales: 1900, url: '#', imgText: 'XT5' },
  { id: 'c05', name: '大疆 Osmo Pocket 3', category: '相机', price: 519, originalPrice: 559, currency: 'USD', scenario: ['vlog', '便携', '视频'], tag: ['大疆', '运动相机'], rating: 4.7, sales: 6800, url: '#', imgText: 'P3' },
  { id: 'c06', name: 'GoPro Hero 12 Black', category: '相机', price: 399, originalPrice: 449, currency: 'USD', scenario: ['户外', '运动', '防水'], tag: ['GoPro', '运动相机'], rating: 4.5, sales: 5200, url: '#', imgText: '12' }
]

// 给每条补上 imgUrl
const goods = rawGoods.map((g) => ({
  ...g,
  imgUrl: makeImg(g.category, g.imgText)
}))

module.exports = { goods }
