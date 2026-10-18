<template>
  <a-config-provider :theme="themeConfig">
    <router-view />
  </a-config-provider>
</template>

<script setup>
import { computed, provide, ref, watch } from 'vue'
import { theme as antdTheme } from 'ant-design-vue'

const isDark = ref(false)  // 是否是深色主题
// ant-design-vue的主题配置
const themeConfig = computed(() => ({
  // 暗色算法 theme.darkAlgorithm；默认算法 theme.defaultAlgorithm
  algorithm: isDark.value ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
  token: {
    colorPrimary: '#ff4d4f',
    colorBgBase: isDark.value ? '#141414' : '#ffffff'
  }
}))

// 点击切换主题
function toggleTheme() {
  isDark.value = !isDark.value
}

provide('isDark', isDark)
provide('toggleTheme', toggleTheme)

watch(
  isDark,
  (dark) => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  },
  { immediate: true }
)
</script>

<style>
:root {
  --app-page-bg: #f5f6f8;
  --app-surface: #fff;
  --app-border: #eee;
  --app-text: #333;
  --app-text-secondary: #666;
  --app-soft-bg: #f7f8fa;
  --app-input-bg: #fff;
}
:root[data-theme='dark'] {
  --app-page-bg: #141414;
  --app-surface: #1f1f1f;
  --app-border: #303030;
  --app-text: #e6e6e6;
  --app-text-secondary: #aaa;
  --app-soft-bg: #262626;
  --app-input-bg: #141414;
}
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
html,
body,
#app {
  height: 100%;
}
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',
    'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  background: var(--app-page-bg);
}
</style>
