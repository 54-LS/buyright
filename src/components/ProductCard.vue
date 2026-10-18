<template>
  <div class="product-card">
    <div class="card-img-wrap">
      <img :src="product.imgUrl" :alt="product.name" class="card-img" />
      <span class="card-cat">{{ product.category }}</span>
    </div>
    <div class="card-info">
      <h4 class="card-name" :title="product.name">{{ product.name }}</h4>
      <div class="card-tags">
        <a-tag v-for="t in product.tag" :key="t" color="blue">{{ t }}</a-tag>
      </div>
      <div class="card-meta">
        <span class="price">{{ currencySymbol }}{{ product.price }}</span>
        <span v-if="product.originalPrice && product.originalPrice !== product.price" class="original-price">{{ currencySymbol }}{{ product.originalPrice }}</span>
        <span class="rating">⭐ {{ product.rating }}</span>
      </div>
      <div class="card-foot">
        <span class="sales">已售 {{ product.sales }} 件</span>
        <a-button type="primary" size="small" href="javascript:void 0" @click="goBuy">
          去看看
        </a-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
})

// 按商品货币代码显示对应符号;拿不到时默认人民币
const CURRENCY_SYMBOL = { CNY: '¥', USD: '$', GBP: '£', EUR: '€' }
const currencySymbol = computed(
  () => CURRENCY_SYMBOL[props.product.currency] || props.product.currency || '¥'
)

const goBuy = () => {
  window.open(props.product.url || 'https://www.taobao.com', '_blank')
}
</script>

<style scoped>
.product-card {
  background: var(--app-surface);
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--app-border);
  transition: box-shadow 0.2s;
  width: 100%;
  max-width: 240px;
}
.product-card:hover {
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
}
.card-img-wrap {
  position: relative;
  padding-top: 100%; /* 正方形 */
  background: var(--app-soft-bg);
}
.card-img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.card-cat {
  position: absolute;
  left: 8px;
  top: 8px;
  background: rgba(0, 0, 0, 0.45);
  color: #fff;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 20px;
}
.card-info {
  padding: 10px 12px 12px;
}
.card-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--app-text);
  margin: 0 0 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.card-tags {
  margin-bottom: 6px;
}
.card-meta {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-bottom: 8px;
}
.price {
  color: #ff4d4f;
  font-size: 18px;
  font-weight: 700;
}
.original-price {
  color: #999;
  font-size: 12px;
  text-decoration: line-through;
}
.rating {
  margin-left: auto;
  font-size: 12px;
  color: var(--app-text-secondary);
}
.card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.sales {
  font-size: 12px;
  color: #999;
}
</style>
