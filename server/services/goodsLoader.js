/**
 * goodsLoader —— 商品库统一加载入口
 * ---------------------------------------------------------------
 * 说明:当前项目测试/演示统一使用「内置数码 mock」(data/goods.js)。
 * 不再自动加载真实数据集(goods.generated.json),
 * 以免数据集不均衡/需要翻译等影响演示体验。
 *
 * 若以后想切回真实数据,把 USE_GENERATED 改成 true,
 * 并确保 data/goods.generated.json 存在即可。
 */
const fs = require('fs')
const path = require('path')

// 是否加载真实数据集(默认 false = 用内置 mock)
const USE_GENERATED = false

const GENERATED_FILE = path.join(__dirname, '..', 'data', 'goods.generated.json')

function loadGoods() {
  if (USE_GENERATED && fs.existsSync(GENERATED_FILE)) {
    try {
      const raw = JSON.parse(fs.readFileSync(GENERATED_FILE, 'utf8'))
      if (raw.goods && raw.goods.length > 0) {
        console.log(`[goodsLoader] 使用真实数据集:${raw.goods.length} 条`)
        return raw.goods
      }
    } catch (e) {
      console.warn('[goodsLoader] 解析 goods.generated.json 失败,回退 mock:', e.message)
    }
  }

  const { goods } = require('../data/goods')
  console.log(`[goodsLoader] 使用内置数码 mock:${goods.length} 条`)
  return goods
}

const goods = loadGoods()

module.exports = { goods }
