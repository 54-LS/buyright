<template>
  <div class="chat-page">
    <!-- 顶部标题栏 -->
    <header class="chat-header">
      <div class="brand">
        <span class="logo">买对</span>
        <span class="subtitle">AI 决策型<span class="product-type">数码产品</span>购物助手 · 说需求,帮你买对</span>
      </div>
      <div class="header-actions">
        <a-button class="theme-toggle" @click="toggleTheme">
          {{ isDark ? '浅色模式' : '深色模式' }}
        </a-button>
        <a-button v-if="!isLoggedIn" class="login-trigger" type="primary" @click="loginOpen = true">登录</a-button>
        <a-dropdown v-else>
          <a class="login-user" @click.prevent>
             {{ user.username }}
          </a>
          <template #overlay>
            <a-menu>
              <a-menu-item>
                <a href="javascript:;">个人中心</a>
              </a-menu-item>
              <a-menu-item>
                <a href="javascript:;" @click="layoutHandler">退出登录</a>
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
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
          :disabled="loading"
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

    <LoginDialog
      v-model:open="loginOpen"
      :mode="loginMode"
      @login="handleLogin"
      @register="handleRegister"
      @mode-change="loginMode = $event"
    />
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted, onUnmounted, inject } from 'vue'
import { storeToRefs } from 'pinia'
import ProductCard from '@/components/ProductCard.vue'
import LoginDialog from '@/components/LoginDialog.vue'
import { fetchChatAnswer } from '@/api/agent'
import { useUserStore } from '@/stores/user'
import { message,Modal } from 'ant-design-vue'

const userStore = useUserStore()
const { user,isLoggedIn } = storeToRefs(userStore)
const isDark = inject('isDark')
const toggleTheme = inject('toggleTheme')
const inputText = ref('')
const loading = ref(false)
const loginOpen = ref(false)
const loginMode = ref('login')
const messages = ref([]) // { role: 'user'|'assistant', reply: string, products?: [] }
const msgArea = ref(null)

const suggestions = [
  '预算 800 美元以内,推荐一款 iPhone',
  '帮我挑一台 1000 美元以内的 MacBook',
  '想买个相机送人,预算 5000 美元'
]

function handleUnauthorized() {
  userStore.clearUser()
  loginMode.value = 'login'
  loginOpen.value = true
  message.warning('登录已失效,请重新登录')
}

onMounted(async() => {
  window.addEventListener('auth:unauthorized', handleUnauthorized)
  await userStore.restoreUser()
  if( !isLoggedIn.value){
    loginMode.value = 'login'
    loginOpen.value = true
  }
})

onUnmounted(() => {
  window.removeEventListener('auth:unauthorized', handleUnauthorized)
})

// 发送一条消息
async function handleSend() {
  if (!isLoggedIn.value) {
    message.error('未登录！请先登录')
    return
  }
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
  if (!isLoggedIn.value) {
    message.error('未登录！请先登录')
    return
  }
  inputText.value = text
  handleSend()
}

// 登录
async function handleLogin(credentials) {
  try {
    await userStore.login(credentials.account, credentials.credential)
    message.success(`欢迎回来, ${user.value.username}`)
    loginOpen.value = false
  } catch (err) {
    const failure = err.response?.data
    const errorMessage = failure?.msg || err.message || '登录失败,请稍后再试'
    message.error(errorMessage)
  }
}

// 注册成功后回到登录页,由用户主动登录
async function handleRegister(credentials) {
  try {
    await userStore.register(credentials.account, credentials.credential)
    loginMode.value = 'login'
    message.success('注册成功,请登录')
  } catch (err) {
    const failure = err.response?.data
    const errorMessage = failure?.msg || err.message || '注册失败,请稍后再试'
    message.error(errorMessage)
  }
}

// 退出登录
async function layoutHandler(){
  Modal.confirm({
    title: '提示',
    content: '确定要退出登录吗',
    okText:'确定',
    cancelText:'取消',
    onOk() {
      userStore.logout()
      message.success('退出登录成功')
    },
    onCancel() {},
  });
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
  background: var(--app-page-bg);
}

/* 顶部 */
.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--app-surface);
  padding: 14px 24px;
  border-bottom: 1px solid var(--app-border);
  flex-shrink: 0;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}
.login-trigger {
  flex-shrink: 0;
}
.login-user {
  padding-right:10px;
  color: var(--app-text);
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
  color: var(--app-text-secondary);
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
  background: var(--app-surface);
  border-radius: 12px;
  padding: 12px 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  line-height: 1.7;
}
.reply-text {
  white-space: pre-wrap;
  word-break: break-word;
  color: var(--app-text);
  font-size: 15px;
}

/* 商品卡片区 */
.product-area {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  border-top: 1px dashed var(--app-border);
  padding-top: 12px;
}

/* 输入区 */
.input-area {
  flex-shrink: 0;
  background: var(--app-surface);
  border-top: 1px solid var(--app-border);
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
