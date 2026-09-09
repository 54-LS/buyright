/**
 * http —— 统一 axios 实例(前端)
 * ---------------------------------------------------------------
 * 阶段 2:baseURL 指向本地 Node 后端。
 * 之后如果要接登录,请求/响应拦截器(带 token、401 跳转)加在这里。
 */
import axios from 'axios'

const http = axios.create({
  baseURL: 'http://localhost:3002', // 后端服务地址(server/index.js)
  timeout: 15000,
  // 登录使用 HttpOnly Cookie,跨端口请求时必须允许携带凭证
  withCredentials: true
})

// 预留:请求拦截器(登录后自动带 token)
// http.interceptors.request.use((config) => {
//   const token = localStorage.getItem('token')
//   if (token) config.headers.Authorization = `Bearer ${token}`
//   return config
// })

export default http
