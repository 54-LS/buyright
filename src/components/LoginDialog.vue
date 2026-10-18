<template>
	<Transition name="dialog-fade">
		<div v-if="open" class="dialog-mask" @click.self="closeDialog">
			<section class="login-dialog" role="dialog" aria-modal="true" aria-label="登录">
				<button class="close-button" type="button" aria-label="关闭登录弹框" @click="closeDialog">
					<span></span><span></span>
				</button>

				<aside class="dialog-art" aria-hidden="true">
					<div class="art-brand">买对<span>AI</span></div>
					<p>买对每一件数码产品</p>
					<div class="art-scene">
						<div class="blue-character"><i class="eye eye-left"></i><i class="eye eye-right"></i><i class="smile"></i></div>
						<div class="yellow-character"><i class="eye eye-left"></i><i class="eye eye-right"></i><i class="smile"></i></div>
						<div class="orange-character"><i class="eye eye-left"></i><i class="eye eye-right"></i><i class="smile"></i></div>
					</div>
				</aside>

				<div class="dialog-content">
					<!-- 登录 -->
					<div v-if="mode === 'login'">
						<div class="login-tabs" role="tablist">
							<button class="tab-button active" type="button" role="tab" aria-selected="true">账号登录</button>
						</div>

						<a-form :model="formState" class="login-form" @submit.prevent="submitLogin">
							<a-form-item
								name="account"
								:rules="[{ message: '用户名或邮箱' }]"
							>
								<a-input class="form-input" v-model:value="formState.account" placeholder="用户名/邮箱" autocomplete="username" />
							</a-form-item>
							<a-form-item
								style="margin-top: -13px;"
								name="password"
								:rules="[{ message: '密码' }]"
							>
								<a-input-password class="password-input" v-model:value="formState.password" type="password" placeholder="密码" autocomplete="current-password" />
							</a-form-item>

							<p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
							<button class="submit-button" type="submit">登录</button>
						</a-form>

						<div class="form-links">
							<button type="button" @click="switchMode('register')">立即注册</button>
							<button type="button" @click="$emit('forgot')">忘记密码?</button>
						</div>
					</div>
					<!-- 注册 -->
					<div v-else>
						<div class="login-tabs" role="tablist">
							<button class="tab-button active" type="button" role="tab" aria-selected="true">注册账号</button>
						</div>

						<a-form :model="formState" class="login-form" @submit.prevent="submitRegister">
							<a-form-item
								name="account"
								:rules="[{ message: '用户名或邮箱' }]"
							>
								<a-input class="form-input" v-model:value="formState.account" placeholder="用户名/邮箱" autocomplete="username" />
							</a-form-item>
							<a-form-item
								style="margin-top: -13px;"
								name="password"
								:rules="[{ message: '密码' }]"
							>
								<a-input-password class="password-input" v-model:value="formState.password" type="password" placeholder="密码" autocomplete="current-password" />
							</a-form-item>
							<a-form-item
								style="margin-top: -13px;"
								name="confirmPassword"
								:rules="[{ message: '确认密码' }]"
							>
								<a-input-password class="password-input" v-model:value="formState.confirmPassword" type="password" placeholder="确认密码" autocomplete="new-password" />
							</a-form-item>
							<p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
							<button class="submit-button" type="submit">注册</button>
						</a-form>
						<div class="form-links">
							<button type="button" @click="switchMode('login')">返回登录</button>
						</div>
					</div>
				</div>
			</section>
		</div>
	</Transition>
</template>

<script setup>
import { ref,reactive } from 'vue'

defineProps({
	open: { type: Boolean, default: false },
	mode: { type: String, default: 'login' }
})
const emit = defineEmits(['update:open', 'login', 'register', 'forgot', 'mode-change'])
const formState = reactive({
  account: '',
  password: '',
  confirmPassword:''
});
const errorMessage = ref('')

function closeDialog() {
	emit('update:open', false)
	formState.account = ''
	formState.password = ''
	formState.confirmPassword = ''
	errorMessage.value = ''
}

function switchMode(nextMode) {
	errorMessage.value = ''
	formState.account = ''
	formState.password = ''
	formState.confirmPassword = ''
	emit('mode-change', nextMode)
}

function submitLogin() {
	if (!formState.account || !formState.password) {
		errorMessage.value = '请输入账号和密码'
		return
	}
	errorMessage.value = ''
	emit('login', { account: formState.account, credential: formState.password })
}

function submitRegister() {
	if (!formState.account || !formState.password || !formState.confirmPassword) {
		errorMessage.value = '请填写完整的注册信息'
		return
	}
	if (formState.password !== formState.confirmPassword) {
		errorMessage.value = '两次输入的密码不一致'
		return
	}
	errorMessage.value = ''
	emit('register', { account: formState.account, credential: formState.password })
}
</script>

<style scoped>
.dialog-mask { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 24px; background: rgba(28, 30, 32, .28); backdrop-filter: blur(7px); }
.login-dialog { position: relative; display: grid; grid-template-columns: 377px minmax(380px, 1fr); width: min(862px, 100%); min-height: 505px; overflow: hidden; border-radius: 15px; background: var(--app-surface); box-shadow: 0 22px 60px rgba(35, 28, 20, .2); }
.dialog-art { position: relative; overflow: hidden; padding: 62px 42px 0; background: var(--app-soft-bg); }
.dialog-art::before { position: absolute; top: 0; left: 0; width: 96px; height: 96px; border-radius: 0 0 100% 0; background: var(--app-surface); content: ''; }
.art-brand { position: relative; z-index: 1; color: var(--app-text); font-size: 47px; font-weight: 900; line-height: 1; }
.art-brand span { color: #FF4D4F; }
.dialog-art p { position: relative; z-index: 1; margin-top: 13px; color: var(--app-text-secondary); font-size: 17px; letter-spacing: 7px; }
.art-scene { position: absolute; right: -4px; bottom: 18px; left: 0; height: 245px; }
.blue-character, .yellow-character, .orange-character { position: absolute; border: 6px solid #111; }
.blue-character { bottom: 31px; left: -39px; width: 116px; height: 170px; border-radius: 60% 48% 48% 65%; background: #05c9eb; transform: rotate(25deg); }
.yellow-character { right: -28px; bottom: 50px; width: 116px; height: 194px; border-radius: 52% 52% 36% 38%; background: #ffdf40; transform: rotate(-9deg); }
.orange-character { bottom: -21px; left: 102px; width: 249px; height: 162px; border-radius: 55% 55% 45% 48%; background: #FF4D4F; transform: rotate(8deg); }
.eye, .smile { position: absolute; display: block; }
.eye { width: 13px; height: 23px; border-radius: 50%; background: #111; }
.eye-left { top: 62px; left: 30px; }.eye-right { top: 58px; left: 61px; }.smile { top: 88px; left: 38px; width: 30px; height: 17px; border-bottom: 5px solid #111; border-radius: 0 0 50% 50%; }
.orange-character .eye-left { top: 43px; left: 69px; }.orange-character .eye-right { top: 41px; left: 110px; }.orange-character .smile { top: 69px; left: 82px; }
.close-button { position: absolute; top: 22px; right: 21px; z-index: 2; width: 28px; height: 28px; border: 0; background: transparent; cursor: pointer; }
.close-button span { position: absolute; top: 13px; left: 3px; width: 20px; height: 2px; background: #8d8d8d; transform: rotate(45deg); }.close-button span + span { transform: rotate(-45deg); }
.dialog-content { padding: 53px 69px 33px; }.login-tabs { display: flex; gap: 34px; margin-bottom: 43px; }
.tab-button, .form-links button { border: 0; background: transparent; cursor: pointer; }.tab-button { padding: 0 0 10px; color: var(--app-text-secondary); font-size: 17px; }.tab-button.active { color: var(--app-text); font-weight: 700; }.tab-button.active::after { display: block; width: 28px; height: 3px; margin: 8px auto -11px; border-radius: 3px; background: #FF4D4F; content: ''; }
.login-form { display: grid; gap: 14px; }.field { display: block; }
:deep(.form-input.ant-input) { box-sizing: border-box; width: 100%; height: 47px; padding: 0 18px; border: 1px solid var(--app-border); border-radius: 8px; background: var(--app-input-bg); outline: 0; color: var(--app-text); font-family: inherit; font-size: 16px; font-weight: 400; line-height: 45px; box-shadow: none; transition: border-color .2s, box-shadow .2s; }
:deep(.form-input.ant-input:hover), :deep(.form-input.ant-input:focus) { border-color: #ff754b; box-shadow: 0 0 0 3px rgba(255, 121, 0, .1); }
:deep(.form-input.ant-input::placeholder) { color: #bfbfbf; }
:deep(.password-input.ant-input-affix-wrapper) { box-sizing: border-box; width: 100%; height: 47px; padding: 0 12px 0 18px; border: 1px solid var(--app-border); border-radius: 8px; background: var(--app-input-bg); box-shadow: none; transition: border-color .2s, box-shadow .2s; }
:deep(.password-input.ant-input-affix-wrapper:hover), :deep(.password-input.ant-input-affix-wrapper:focus-within) { border-color: #ff754b; box-shadow: 0 0 0 3px rgba(255, 121, 0, .1); }
:deep(.password-input .ant-input) { box-sizing: border-box; height: 45px; padding: 0; border: 0; border-radius: 8px; background: transparent; box-shadow: none; color: var(--app-text); font-family: inherit; font-size: 16px; font-weight: 400; line-height: 45px; }
:deep(.form-input.ant-input::placeholder), :deep(.password-input .ant-input::placeholder) { color: #bfbfbf; font-size: 16px; font-weight: 400; }
:deep(.password-input .ant-input-suffix) { padding-right: 12px; color: #8d8d8d; }
.error-message { margin: -4px 0 -2px; color: #e44f38; font-size: 12px; }.submit-button { height: 47px; margin-top: 26px; border: 0; border-radius: 8px; background: #191c1f; color: #fff; font-size: 15px; font-weight: 700; cursor: pointer; transition: background .2s, transform .2s; }.submit-button:hover { background: #FF4D4F; transform: translateY(-1px); }
.form-links { display: flex; justify-content: space-between; margin-top: 11px; }.form-links button { padding: 0; color: #1677ff; font-size: 13px; }.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); }
.dialog-fade-enter-active, .dialog-fade-leave-active { transition: opacity .2s ease; }.dialog-fade-enter-active .login-dialog, .dialog-fade-leave-active .login-dialog { transition: transform .2s ease; }.dialog-fade-enter-from, .dialog-fade-leave-to { opacity: 0; }.dialog-fade-enter-from .login-dialog, .dialog-fade-leave-to .login-dialog { transform: translateY(12px) scale(.98); }
@media (max-width: 700px) { .dialog-mask { padding: 14px; }.login-dialog { display: block; min-height: 0; }.dialog-art { display: none; }.dialog-content { padding: 48px 26px 27px; }.agreement { margin-top: 68px; font-size: 10px; } }
</style>
