<template>
  <a-config-provider :theme="{ token: { colorPrimary: '#ff4d4f' } }">
    <router-view />
  </a-config-provider>
</template>

<script setup>
</script>

<style>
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
  background: #f5f6f8;
}
</style>
