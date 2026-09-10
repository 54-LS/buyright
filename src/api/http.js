/**
 * http —— 统一 axios 实例(前端)
 * ---------------------------------------------------------------
 * 阶段 2:baseURL 指向本地 Node 后端。
 * 登录,请求/响应拦截器(带 token、401 跳转)加在这里。
 */
import axios from 'axios'

const http = axios.create({
  baseURL: 'http://localhost:3002', // 后端服务地址(server/index.js)
  timeout: 15000,
  // 登录使用 HttpOnly Cookie,跨端口请求时必须允许携带凭证
  withCredentials: true
})
// 响应拦截器
http.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response?.status === 401) {
      const requestUrl = error.config?.url || ''

      // 登录失败要交给登录页展示具体错误,不触发全局掉线处理
      if (!requestUrl.endsWith('/api/auth/login')) {
        window.dispatchEvent(new CustomEvent('auth:unauthorized', {
          detail: error.response.data
        }))
      }
    }
    return Promise.reject(error)
  }
)

export default http
