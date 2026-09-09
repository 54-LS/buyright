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
  { id: 'p11', name: '苹果 iPhone 15 Plus', category: '手机', price: 899, originalPrice: 999, currency: 'USD', scenario: ['日常', '大屏', '5G'], tag: ['iPhone', '苹果'], rating: 4.7, sales: 13000, url: '#', imgText: '15' },
  { id: 'p12', name: '苹果 iPhone 14', category: '手机', price: 599, originalPrice: 699, currency: 'USD', scenario: ['日常', '5G'], tag: ['iPhone', '苹果'], rating: 4.6, sales: 19000, url: '#', imgText: '14' },
  { id: 'p13', name: '三星 Galaxy A55', category: '手机', price: 399, originalPrice: 449, currency: 'USD', scenario: ['入门', '5G'], tag: ['三星', '安卓'], rating: 4.3, sales: 9600, url: '#', imgText: 'A55' },
  { id: 'p14', name: '三星 Galaxy Z Fold 5', category: '手机', price: 1799, originalPrice: 1999, currency: 'USD', scenario: ['折叠', '商务', '旗舰'], tag: ['三星', '安卓'], rating: 4.6, sales: 4200, url: '#', imgText: 'Fold' },
  { id: 'p15', name: '三星 Galaxy Z Flip 5', category: '手机', price: 999, originalPrice: 1099, currency: 'USD', scenario: ['折叠', '时尚'], tag: ['三星', '安卓'], rating: 4.5, sales: 6800, url: '#', imgText: 'Flip' },
  { id: 'p16', name: '小米 Redmi K70 Pro', category: '手机', price: 449, originalPrice: 499, currency: 'USD', scenario: ['性能', '性价比'], tag: ['小米', '安卓'], rating: 4.5, sales: 16000, url: '#', imgText: 'K70' },
  { id: 'p17', name: '小米 Redmi Note 13 Pro', category: '手机', price: 249, originalPrice: 299, currency: 'USD', scenario: ['入门', '性价比'], tag: ['小米', '安卓'], rating: 4.4, sales: 24000, url: '#', imgText: 'N13' },
  { id: 'p18', name: '华为 Pura 70 Pro', category: '手机', price: 1299, originalPrice: 1399, currency: 'USD', scenario: ['旗舰', '拍照'], tag: ['华为', '安卓'], rating: 4.7, sales: 5600, url: '#', imgText: 'P70' },
  { id: 'p19', name: '华为 Mate 60', category: '手机', price: 799, originalPrice: 899, currency: 'USD', scenario: ['商务', '5G'], tag: ['华为', '安卓'], rating: 4.6, sales: 7000, url: '#', imgText: '60' },
  { id: 'p20', name: '荣耀 Magic 6 Pro', category: '手机', price: 899, originalPrice: 999, currency: 'USD', scenario: ['旗舰', '拍照'], tag: ['荣耀', '安卓'], rating: 4.6, sales: 6400, url: '#', imgText: 'M6' },
  { id: 'p21', name: '谷歌 Pixel 8', category: '手机', price: 699, originalPrice: 799, currency: 'USD', scenario: ['原生安卓', '拍照'], tag: ['Google', '安卓'], rating: 4.5, sales: 5300, url: '#', imgText: 'P8' },
  { id: 'p22', name: 'vivo X100 Pro', category: '手机', price: 749, originalPrice: 849, currency: 'USD', scenario: ['拍照', '蔡司'], tag: ['vivo', '安卓'], rating: 4.6, sales: 5800, url: '#', imgText: 'X100' },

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
  { id: 'n11', name: '苹果 MacBook Pro 16 M3 Max', category: '笔记本', price: 3499, originalPrice: 3799, currency: 'USD', scenario: ['专业', '剪辑', '开发'], tag: ['MacBook', '苹果'], rating: 4.9, sales: 3100, url: '#', imgText: 'Pro' },
  { id: 'n12', name: '苹果 MacBook Air 15 M3', category: '笔记本', price: 1299, originalPrice: 1399, currency: 'USD', scenario: ['轻薄', '办公'], tag: ['MacBook', '苹果'], rating: 4.8, sales: 5200, url: '#', imgText: 'Air' },
  { id: 'n13', name: '微软 Surface Laptop 6', category: '笔记本', price: 1199, originalPrice: 1299, currency: 'USD', scenario: ['办公', '触屏'], tag: ['Surface', '微软'], rating: 4.5, sales: 3600, url: '#', imgText: 'SL6' },
  { id: 'n14', name: '联想 ThinkBook 14+ 锐龙版', category: '笔记本', price: 749, originalPrice: 849, currency: 'USD', scenario: ['办公', '性价比'], tag: ['ThinkBook', '联想'], rating: 4.5, sales: 5900, url: '#', imgText: 'TB14' },
  { id: 'n15', name: '联想 小新 Pro 14', category: '笔记本', price: 699, originalPrice: 799, currency: 'USD', scenario: ['办公', '学生'], tag: ['小新', '联想'], rating: 4.5, sales: 7800, url: '#', imgText: 'X14' },
  { id: 'n16', name: '华硕 无畏 15', category: '笔记本', price: 549, originalPrice: 649, currency: 'USD', scenario: ['办公', '学生'], tag: ['无畏', '华硕'], rating: 4.3, sales: 6100, url: '#', imgText: 'V15' },
  { id: 'n17', name: '惠普 星 Book Pro 14', category: '笔记本', price: 599, originalPrice: 699, currency: 'USD', scenario: ['办公', '轻薄'], tag: ['星Book', '惠普'], rating: 4.3, sales: 4700, url: '#', imgText: 'S14' },
  { id: 'n18', name: '宏碁 Swift Go 14', category: '笔记本', price: 649, originalPrice: 749, currency: 'USD', scenario: ['轻薄', '办公'], tag: ['Swift', '宏碁'], rating: 4.3, sales: 3400, url: '#', imgText: 'SG14' },
  { id: 'n19', name: '机械革命 极光 X', category: '笔记本', price: 1099, originalPrice: 1299, currency: 'USD', scenario: ['游戏', '高性能'], tag: ['机械革命', '游戏本'], rating: 4.4, sales: 4500, url: '#', imgText: 'JGX' },
  { id: 'n20', name: '神舟 战神 Z8', category: '笔记本', price: 899, originalPrice: 999, currency: 'USD', scenario: ['游戏', '性价比'], tag: ['战神', '神舟'], rating: 4.3, sales: 5800, url: '#', imgText: 'Z8' },

  // ============ 平板 ============
  { id: 't01', name: '苹果 iPad Pro 12.9 M4', category: '平板', price: 1299, originalPrice: 1399, currency: 'USD', scenario: ['绘画', '办公', '专业'], tag: ['iPad', '苹果'], rating: 4.8, sales: 5200, url: '#', imgText: 'Pro' },
  { id: 't02', name: '苹果 iPad Air 11 M2', category: '平板', price: 599, originalPrice: 699, currency: 'USD', scenario: ['学习', '追剧', '轻办公'], tag: ['iPad', '苹果'], rating: 4.7, sales: 8800, url: '#', imgText: 'Air' },
  { id: 't03', name: '苹果 iPad 第10代', category: '平板', price: 449, originalPrice: 499, currency: 'USD', scenario: ['学习', '入门'], tag: ['iPad', '苹果'], rating: 4.6, sales: 12000, url: '#', imgText: '10' },
  { id: 't04', name: '三星 Galaxy Tab S9 Ultra', category: '平板', price: 1099, originalPrice: 1199, currency: 'USD', scenario: ['办公', '大屏'], tag: ['三星', '安卓'], rating: 4.5, sales: 3800, url: '#', imgText: 'S9' },
  { id: 't05', name: '三星 Galaxy Tab S9 FE', category: '平板', price: 449, originalPrice: 529, currency: 'USD', scenario: ['学习', '性价比'], tag: ['三星', '安卓'], rating: 4.4, sales: 5600, url: '#', imgText: 'FE' },
  { id: 't06', name: '华为 MatePad Pro 13.2', category: '平板', price: 799, originalPrice: 899, currency: 'USD', scenario: ['办公', '绘画'], tag: ['MatePad', '华为'], rating: 4.5, sales: 4100, url: '#', imgText: '13' },
  { id: 't07', name: '小米平板 6S Pro', category: '平板', price: 499, originalPrice: 599, currency: 'USD', scenario: ['追剧', '学习', '性价比'], tag: ['小米', '安卓'], rating: 4.4, sales: 6700, url: '#', imgText: '6S' },
  { id: 't08', name: '联想小新 Pad Pro 12.7', category: '平板', price: 399, originalPrice: 479, currency: 'USD', scenario: ['追剧', '学生'], tag: ['小新', '联想'], rating: 4.3, sales: 7200, url: '#', imgText: '12' },
  { id: 't09', name: '苹果 iPad mini 7', category: '平板', price: 499, originalPrice: 599, currency: 'USD', scenario: ['便携', '小屏', '游戏'], tag: ['iPad', '苹果'], rating: 4.7, sales: 6900, url: '#', imgText: 'mini' },
  { id: 't10', name: '苹果 iPad Pro 11 M4', category: '平板', price: 999, originalPrice: 1099, currency: 'USD', scenario: ['专业', '办公'], tag: ['iPad', '苹果'], rating: 4.8, sales: 4400, url: '#', imgText: 'Pro' },
  { id: 't11', name: '三星 Galaxy Tab S10 Ultra', category: '平板', price: 1299, originalPrice: 1399, currency: 'USD', scenario: ['大屏', '旗舰'], tag: ['三星', '安卓'], rating: 4.6, sales: 2900, url: '#', imgText: 'S10' },
  { id: 't12', name: '三星 Galaxy Tab A9+', category: '平板', price: 199, originalPrice: 249, currency: 'USD', scenario: ['入门', '追剧'], tag: ['三星', '安卓'], rating: 4.2, sales: 8600, url: '#', imgText: 'A9' },
  { id: 't13', name: '华为 MatePad 11.5 柔光版', category: '平板', price: 349, originalPrice: 399, currency: 'USD', scenario: ['学习', '护眼'], tag: ['MatePad', '华为'], rating: 4.5, sales: 5400, url: '#', imgText: '11' },
  { id: 't14', name: '小米平板 7', category: '平板', price: 449, originalPrice: 499, currency: 'USD', scenario: ['追剧', '学习'], tag: ['小米', '安卓'], rating: 4.4, sales: 6200, url: '#', imgText: 'P7' },
  { id: 't15', name: '荣耀平板 9', category: '平板', price: 299, originalPrice: 349, currency: 'USD', scenario: ['学生', '护眼'], tag: ['荣耀', '安卓'], rating: 4.3, sales: 7100, url: '#', imgText: 'P9' },
  { id: 't16', name: '谷歌 Pixel Tablet', category: '平板', price: 549, originalPrice: 649, currency: 'USD', scenario: ['智能家居', '办公'], tag: ['Google', '安卓'], rating: 4.3, sales: 2600, url: '#', imgText: 'PT' },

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
  { id: 'e10', name: '苹果 AirPods Max', category: '耳机', price: 549, originalPrice: 599, currency: 'USD', scenario: ['头戴', '旗舰', '降噪'], tag: ['AirPods', '苹果'], rating: 4.6, sales: 3900, url: '#', imgText: 'AM' },
  { id: 'e11', name: '索尼 WH-CH720N', category: '耳机', price: 149, originalPrice: 179, currency: 'USD', scenario: ['降噪', '头戴', '性价比'], tag: ['索尼', '头戴'], rating: 4.5, sales: 9400, url: '#', imgText: '720' },
  { id: 'e12', name: 'Bose QuietComfort 45', category: '耳机', price: 279, originalPrice: 329, currency: 'USD', scenario: ['降噪', '头戴'], tag: ['Bose', '头戴'], rating: 4.6, sales: 4800, url: '#', imgText: 'QC' },
  { id: 'e13', name: '森海塞尔 Momentum 4', category: '耳机', price: 349, originalPrice: 399, currency: 'USD', scenario: ['音质', '头戴'], tag: ['森海塞尔', '头戴'], rating: 4.7, sales: 3100, url: '#', imgText: 'M4' },
  { id: 'e14', name: '华为 FreeBuds 5i', category: '耳机', price: 89, originalPrice: 119, currency: 'USD', scenario: ['降噪', '性价比'], tag: ['华为', '真无线'], rating: 4.3, sales: 12000, url: '#', imgText: 'F5' },
  { id: 'e15', name: '小米 Redmi Buds 6', category: '耳机', price: 29, originalPrice: 39, currency: 'USD', scenario: ['入门', '性价比'], tag: ['小米', '真无线'], rating: 4.2, sales: 21000, url: '#', imgText: 'B6' },
  { id: 'e16', name: '三星 Galaxy Buds FE', category: '耳机', price: 99, originalPrice: 129, currency: 'USD', scenario: ['性价比', '通勤'], tag: ['三星', '真无线'], rating: 4.3, sales: 8800, url: '#', imgText: 'FE' },
  { id: 'e17', name: 'JBL Tune 770NC', category: '耳机', price: 129, originalPrice: 149, currency: 'USD', scenario: ['降噪', '头戴'], tag: ['JBL', '头戴'], rating: 4.3, sales: 5100, url: '#', imgText: '770' },

  // ============ 智能手表 ============
  { id: 'w01', name: '苹果 Apple Watch Ultra 2', category: '智能手表', price: 799, originalPrice: 849, currency: 'USD', scenario: ['户外', '运动', '钛金属'], tag: ['Apple Watch', '苹果'], rating: 4.8, sales: 5600, url: '#', imgText: 'Ultra' },
  { id: 'w02', name: '苹果 Apple Watch Series 9', category: '智能手表', price: 399, originalPrice: 429, currency: 'USD', scenario: ['日常', '健康'], tag: ['Apple Watch', '苹果'], rating: 4.7, sales: 12000, url: '#', imgText: 'S9' },
  { id: 'w03', name: '苹果 Apple Watch SE 2', category: '智能手表', price: 249, originalPrice: 279, currency: 'USD', scenario: ['入门', '健康'], tag: ['Apple Watch', '苹果'], rating: 4.5, sales: 9800, url: '#', imgText: 'SE' },
  { id: 'w04', name: '三星 Galaxy Watch 6 Classic', category: '智能手表', price: 349, originalPrice: 399, currency: 'USD', scenario: ['商务', '健康'], tag: ['三星', '安卓'], rating: 4.5, sales: 5200, url: '#', imgText: 'W6' },
  { id: 'w05', name: '华为 Watch GT 4', category: '智能手表', price: 249, originalPrice: 299, currency: 'USD', scenario: ['运动', '长续航'], tag: ['华为', '安卓'], rating: 4.6, sales: 9100, url: '#', imgText: 'GT4' },
  { id: 'w06', name: '小米 Watch S3', category: '智能手表', price: 149, originalPrice: 179, currency: 'USD', scenario: ['性价比', '运动'], tag: ['小米', '安卓'], rating: 4.3, sales: 7600, url: '#', imgText: 'S3' },
  { id: 'w07', name: '佳明 Forerunner 265', category: '智能手表', price: 449, originalPrice: 499, currency: 'USD', scenario: ['跑步', '专业运动'], tag: ['佳明', '运动'], rating: 4.7, sales: 3100, url: '#', imgText: '265' },
  { id: 'w08', name: '苹果 Apple Watch Ultra 3', category: '智能手表', price: 899, originalPrice: 949, currency: 'USD', scenario: ['户外', '钛金属', '运动'], tag: ['Apple Watch', '苹果'], rating: 4.8, sales: 4200, url: '#', imgText: 'Ultra' },
  { id: 'w09', name: '三星 Galaxy Watch 7', category: '智能手表', price: 299, originalPrice: 329, currency: 'USD', scenario: ['日常', '健康'], tag: ['三星', '安卓'], rating: 4.5, sales: 6600, url: '#', imgText: 'W7' },
  { id: 'w10', name: '华为 Watch 5 Pro', category: '智能手表', price: 449, originalPrice: 499, currency: 'USD', scenario: ['商务', '长续航'], tag: ['华为', '安卓'], rating: 4.6, sales: 4800, url: '#', imgText: 'W5' },
  { id: 'w11', name: '华为 Watch Fit 3', category: '智能手表', price: 99, originalPrice: 129, currency: 'USD', scenario: ['轻便', '时尚'], tag: ['华为', '安卓'], rating: 4.4, sales: 9800, url: '#', imgText: 'F3' },
  { id: 'w12', name: '小米手环 9', category: '智能手表', price: 39, originalPrice: 49, currency: 'USD', scenario: ['入门', '健康'], tag: ['小米', '安卓'], rating: 4.5, sales: 26000, url: '#', imgText: 'B9' },
  { id: 'w13', name: '荣耀手表 5', category: '智能手表', price: 199, originalPrice: 229, currency: 'USD', scenario: ['运动', '长续航'], tag: ['荣耀', '安卓'], rating: 4.4, sales: 5900, url: '#', imgText: 'H5' },
  { id: 'w14', name: 'OPPO Watch 4 Pro', category: '智能手表', price: 349, originalPrice: 399, currency: 'USD', scenario: ['商务', 'eSIM'], tag: ['OPPO', '安卓'], rating: 4.5, sales: 3700, url: '#', imgText: 'W4' },
  { id: 'w15', name: '佳明 Fenix 7', category: '智能手表', price: 699, originalPrice: 799, currency: 'USD', scenario: ['户外', '专业运动'], tag: ['佳明', '运动'], rating: 4.8, sales: 2400, url: '#', imgText: 'F7' },

  // ============ 相机 ============
  { id: 'c01', name: '佳能 EOS R6 Mark II', category: '相机', price: 2499, originalPrice: 2699, currency: 'USD', scenario: ['专业', '视频', '全画幅'], tag: ['佳能', '微单'], rating: 4.8, sales: 2200, url: '#', imgText: 'R6' },
  { id: 'c02', name: '索尼 A7M4 全画幅微单', category: '相机', price: 2499, originalPrice: 2699, currency: 'USD', scenario: ['专业', '视频', '全画幅'], tag: ['索尼', '微单'], rating: 4.8, sales: 2800, url: '#', imgText: 'A7' },
  { id: 'c03', name: '尼康 Z6 III', category: '相机', price: 2199, originalPrice: 2399, currency: 'USD', scenario: ['专业', '全画幅'], tag: ['尼康', '微单'], rating: 4.7, sales: 1500, url: '#', imgText: 'Z6' },
  { id: 'c04', name: '富士 X-T5', category: '相机', price: 1699, originalPrice: 1799, currency: 'USD', scenario: ['复古', '拍照', '半画幅'], tag: ['富士', '微单'], rating: 4.8, sales: 1900, url: '#', imgText: 'XT5' },
  { id: 'c05', name: '大疆 Osmo Pocket 3', category: '相机', price: 519, originalPrice: 559, currency: 'USD', scenario: ['vlog', '便携', '视频'], tag: ['大疆', '运动相机'], rating: 4.7, sales: 6800, url: '#', imgText: 'P3' },
  { id: 'c06', name: 'GoPro Hero 12 Black', category: '相机', price: 399, originalPrice: 449, currency: 'USD', scenario: ['户外', '运动', '防水'], tag: ['GoPro', '运动相机'], rating: 4.5, sales: 5200, url: '#', imgText: '12' },
  { id: 'c07', name: '佳能 EOS R5', category: '相机', price: 3899, originalPrice: 4299, currency: 'USD', scenario: ['专业', '视频', '全画幅'], tag: ['佳能', '微单'], rating: 4.9, sales: 1200, url: '#', imgText: 'R5' },
  { id: 'c08', name: '索尼 A7C II', category: '相机', price: 1999, originalPrice: 2199, currency: 'USD', scenario: ['轻便', '全画幅', 'vlog'], tag: ['索尼', '微单'], rating: 4.8, sales: 2300, url: '#', imgText: 'A7C' },
  { id: 'c09', name: '尼康 Z9', category: '相机', price: 5499, originalPrice: 5999, currency: 'USD', scenario: ['旗舰', '体育', '全画幅'], tag: ['尼康', '微单'], rating: 4.9, sales: 800, url: '#', imgText: 'Z9' },
  { id: 'c10', name: '索尼 ZV-E10', category: '相机', price: 699, originalPrice: 799, currency: 'USD', scenario: ['vlog', '半画幅'], tag: ['索尼', '微单'], rating: 4.6, sales: 4400, url: '#', imgText: 'ZV' },
  { id: 'c11', name: '佳能 EOS R50', category: '相机', price: 549, originalPrice: 649, currency: 'USD', scenario: ['入门', '视频'], tag: ['佳能', '微单'], rating: 4.5, sales: 3900, url: '#', imgText: 'R50' },
  { id: 'c12', name: '富士 X100VI', category: '相机', price: 1599, originalPrice: 1699, currency: 'USD', scenario: ['复古', '便携', '街拍'], tag: ['富士', '微单'], rating: 4.8, sales: 2100, url: '#', imgText: 'X100' },
  { id: 'c13', name: '大疆 Osmo Action 4', category: '相机', price: 349, originalPrice: 399, currency: 'USD', scenario: ['户外', '运动', '防水'], tag: ['大疆', '运动相机'], rating: 4.6, sales: 5800, url: '#', imgText: 'A4' },
  { id: 'c14', name: '理光 GR III', category: '相机', price: 999, originalPrice: 1099, currency: 'USD', scenario: ['口袋', '街拍', 'APS-C'], tag: ['理光', '相机'], rating: 4.6, sales: 1900, url: '#', imgText: 'GR3' }
]

// 给每条补上 imgUrl
const goods = rawGoods.map((g) => ({
  ...g,
  imgUrl: makeImg(g.category, g.imgText)
}))

module.exports = { goods }
