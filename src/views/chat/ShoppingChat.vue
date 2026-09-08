<template>
  <div class="chat-page">
    <!-- 顶部标题栏 -->
    <header class="chat-header">
      <div class="brand">
        <span class="logo">买对</span>
        <span class="subtitle">AI 决策型<span class="product-type">数码产品</span>购物助手 · 说需求,帮你买对</span>
      </div>
    </header>

    <!-- 核心对话区 -->
    <div class="message-area" ref="msgArea">
      <div class="chat-column">
        <div v-if="messages.length === 0" class="empty-tip">
          <h2>今天想买点什么?</h2>
          <div class="suggest-list">
            <a-button v-for="s in suggestions" :key="s" class="suggest-btn" @click="send(s)">
              {{ s }}
            </a-button>
          </div>
        </div>

        <div v-for="(msg, i) in messages" :key="i" class="msg-row" :class="msg.role">
          <div class="avatar" :class="msg.role">
            {{ msg.role === 'user' ? '我' : 'AI' }}
          </div>
          <div class="bubble">
            <div class="reply-text">{{ msg.reply }}</div>
            <!-- 当这条 AI 消息带商品时,渲染商品卡片区(下区) -->
            <div v-if="msg.products && msg.products.length" class="product-area">
              <ProductCard
                v-for="p in msg.products"
                :key="p.id"
                :product="p"
                class="product-item"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 输入区(下):固定底部 -->
    <footer class="input-area">
      <div class="input-box">
        <a-input
          v-model:value="inputText"
          size="large"
          placeholder="例如:预算 800 美元以内,推荐一款 iPhone"
          @pressEnter="handleSend"
        />
        <a-button
          type="primary"
          size="large"
          :loading="loading"
          @click="handleSend"
        >
          发送
        </a-button>
      </div>
      <p class="input-hint">输入需求,AI 会先查真实商品库,再给你带真实价格的推荐</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import ProductCard from '@/components/ProductCard.vue'
import { fetchChatAnswer } from '@/api/agent'

const inputText = ref('')
const loading = ref(false)
const messages = ref([]) // { role: 'user'|'assistant', reply: string, products?: [] }
const msgArea = ref(null)

const suggestions = [
  '预算 800 美元以内,推荐一款 iPhone',
  '帮我挑一台 1000 美元以内的 MacBook',
  '想买个 Apple Watch 送人,预算 300 美元'
]

// 发送一条消息
async function handleSend() {
  const text = inputText.value.trim()
  if (!text || loading.value) return

  // 把用户的话先加进对话
  messages.value.push({ role: 'user', reply: text })
  inputText.value = ''
  scrollToBottom()

  loading.value = true
  try {
    // 调后端 POST /api/agent/chat
    const { reply, products } = await fetchChatAnswer(text)
    messages.value.push({ role: 'assistant', reply, products: products || [] })
  } catch (e) {
    messages.value.push({ role: 'assistant', reply: '出错了,请稍后再试。' })
    console.error(e)
  } finally {
    loading.value = false
    scrollToBottom()
  }
}

// 供快捷按钮直接发送
function send(text) {
  inputText.value = text
  handleSend()
}

// 让对话区自动滚到底部
function scrollToBottom() {
  nextTick(() => {
    if (msgArea.value) msgArea.value.scrollTop = msgArea.value.scrollHeight
  })
}
</script>

<style scoped>
.chat-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f6f8;
}

/* 顶部 */
.chat-header {
  background: #fff;
  padding: 14px 24px;
  border-bottom: 1px solid #eee;
  flex-shrink: 0;
}
.brand .logo {
  font-size: 20px;
  font-weight: 800;
  color: #ff4d4f;
  margin-right: 12px;
}
.brand .subtitle {
  color: #888;
  font-size: 14px;
}
.brand .subtitle .product-type {
  padding: 0 5px;
  color:#ff4d4f;
  font-weight: 800;
}

/* 对话区 */
.message-area {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

/* 中间列:让对话内容居中,限制最大宽度(和输入框同宽) */
.chat-column {
  max-width: 860px;
  margin: 0 auto;
  padding: 0 8px;
  display: flex;
  flex-direction: column;
}
.empty-tip {
  text-align: center;
  margin-top: 12vh;
  color: #666;
}
.empty-tip h2 {
  font-size: 24px;
  margin-bottom: 8px;
}
.suggest-list {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

/* 消息行 */
.msg-row {
  display: flex;
  gap: 10px;
  margin-bottom: 18px;
}
.msg-row.user {
  flex-direction: row-reverse; /* 用户消息靠右 */
}
.avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 13px;
  flex-shrink: 0;
}
.avatar.user {
  background: #ff4d4f;
}
.avatar.assistant {
  background: #333;
}
.bubble {
  max-width: 640px;
  background: #fff;
  border-radius: 12px;
  padding: 12px 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  line-height: 1.7;
}
.reply-text {
  white-space: pre-wrap;
  word-break: break-word;
  color: #333;
  font-size: 15px;
}

/* 商品卡片区 */
.product-area {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  border-top: 1px dashed #eee;
  padding-top: 12px;
}

/* 输入区 */
.input-area {
  flex-shrink: 0;
  background: #fff;
  border-top: 1px solid #eee;
  padding: 12px 24px 16px;
}
.input-box {
  max-width: 860px; /* 与对话中间列同宽,视觉对齐 */
  margin: 0 auto;
  display: flex;
  gap: 10px;
}
.input-hint {
  text-align: center;
  color: #bbb;
  font-size: 12px;
  margin-top: 6px;
}
</style>
