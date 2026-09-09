import http from './http'

/**
 * 登录。JWT 由后端写入 HttpOnly Cookie,前端不读取 token。
 * @param {string} username 用户名
 * @param {string} password 密码
 * @returns {Promise<object>} 当前登录用户
 */
export async function login(username, password) {
	const res = await http.post('/api/auth/login', { username, password })
	const body = res.data
	if (body.code !== 200) {
		throw new Error(body.msg || '登录失败')
	}
	return body.user
}

/**
 * 注册。注册成功后后端会自动写入登录 Cookie。
 */
export async function register(username, password) {
	const res = await http.post('/api/auth/register', { username, password })
	const body = res.data
	if (body.code !== 200) {
		throw new Error(body.msg || '注册失败')
	}
	return body.user
}

/** 获取当前登录用户,可用于页面初始化时恢复登录状态。 */
export async function fetchCurrentUser() {
	const res = await http.get('/api/auth/me')
	const body = res.data
	if (body.code !== 200) {
		throw new Error(body.msg || '获取登录状态失败')
	}
	return body.user
}

/** 退出登录。 */
export async function logout() {
	const res = await http.post('/api/auth/logout')
	const body = res.data
	if (body.code !== 200) {
		throw new Error(body.msg || '退出登录失败')
	}
}
