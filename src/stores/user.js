import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import {
	fetchCurrentUser,
	login as loginApi,
	logout as logoutApi,
	register as registerApi
} from '@/api/login'

export const useUserStore = defineStore('user', () => {
	// JWT 保存在 HttpOnly Cookie 中,这里仅保存后端返回的公开用户信息
	const user = ref(null)
	const loading = ref(false)
	const isLoggedIn = computed(() => user.value !== null)

	// 登录
	async function login(username, password) {
		loading.value = true
		try {
			user.value = await loginApi(username, password)
			return user.value
		} finally {
			loading.value = false
		}
	}

	// 注册
	async function register(username, password) {
		loading.value = true
		try {
			return await registerApi(username, password)
		} finally {
			loading.value = false
		}
	}

	// 获取当前用户信息
	async function restoreUser() {
		loading.value = true
		try {
			user.value = await fetchCurrentUser()
			return user.value
		} catch {
			// 未登录或 Cookie 已过期时,恢复为空状态
			user.value = null
			return null
		} finally {
			loading.value = false
		}
	}

	// 退出登录
	async function logout() {
		loading.value = true
		try {
			await logoutApi()
		} finally {
			user.value = null
			loading.value = false
		}
	}

	function clearUser() {
		user.value = null
	}

	return {
		user,
		loading,
		isLoggedIn,
		login,
		register,
		restoreUser,
		logout,
		clearUser
	}
})
