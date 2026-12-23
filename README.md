# 买对 · AI 决策型购物助手

> 描述需求(品类 / 预算 / 场景),AI 帮你挑数码产品——它会**先查真实商品库,再给带真实价格、评分、销量的推荐卡片**,而不是像通用 AI 那样凭记忆编型号和价格。

## 项目介绍

一个「前端 + AI 应用」方向的个人项目。核心想讲清楚一个工程思路:

> **确定性交给代码(查库、预算硬过滤、排序),自然语言交给 LLM(听懂需求、对比解释),把 AI 的幻觉空间压到最小。**

通用大模型推荐商品时会凭训练记忆报价格,可能过时甚至编造;本项目让模型只负责「听懂 + 解释」,所有事实数据由确定性代码从商品库查出,杜绝编造。

## 页面展示



![页面展示1](assets/image-20260910121508829.png)

![页面展示1](assets/image-20260910121455253.png)

![页面展示1](assets/image-20260916160841745.png)

## 功能一览

- **AI 对话选品**:自然语言输入需求,模型通过 Function Calling 调用 `searchProduct` 工具查库,再生成中文推荐
- **商品卡片**:展示真实价格(区分货币符号)、评分、销量、商品图
- **多条件检索**:按关键词 / 品类 / 预算 / 评分筛选,支持按销量、价格、评分排序
- **登录认证**:注册 / 登录 / 退出,基于 **HttpOnly Cookie + JWT**(前端 JS 读不到凭证,防 XSS)
- **兜底机制**:未配置 API Key 或模型调用失败时,自动退回本地规则版,保证离线可演示

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | Vite · Vue3 (`<script setup>`) · ant-design-vue · Pinia · Vue Router · axios |
| 后端 | Node.js · Express(商品检索 + Agent 编排 + 认证) |
| 大模型 | Kimi / Moonshot(OpenAI 兼容 Chat Completions + Function Calling) |
| 认证 | JWT 存 HttpOnly Cookie · cookie-parser · scrypt 密码哈希 |
| 数据 | 自建数码 mock(6 大品类,约 50 条,美元计价) |

## 本地运行

### Windows 一键启动

首次运行前请安装 **Node.js LTS**(自带 npm)。在项目根目录双击 `start.bat`，脚本会在依赖缺失时根据锁文件自动安装前后端依赖，并分别打开后端和前端终端；启动器窗口会显示检查进度及服务地址，最后按任意键关闭。前端启动后浏览器会打开 `http://localhost:5173`。

默认不需要 Kimi API Key：未配置时会使用本地 mock 模式。需要使用真实 Kimi 模型时，将 `server/.env.example` 复制为 `server/.env`，再填写 `KIMI_API_KEY`。`server/.env` 已被 Git 忽略，不要提交密钥。

请确保端口 `3002`(后端)和 `5173`(前端)未被其他程序占用。停止项目时，分别关闭脚本打开的前端和后端终端窗口。

### 手动启动(需要两个终端)

```bash
# 终端 1:后端(端口 3002)
cd server
npm install

# 可选:复制 .env.example 为 .env 并填写 KIMI_API_KEY(申请:https://platform.kimi.com/console/api-keys)
# JWT_SECRET 开发环境可用默认值,生产环境务必改成随机长串

npm run dev

# 终端 2:前端(端口 5173)
npm install
npm run dev
```

浏览器打开 `http://localhost:5173`。**默认账号:`admin` / `admin123`**(首次启动后端自动创建),也可自行注册。

试着问:
- 预算 800 美元以内,推荐一款 iPhone
- 帮我挑一台 1000 美元以内的 MacBook
- 想买个相机送人,预算 5000 美元

> 配置了 `KIMI_API_KEY` 时,回答由**真实 Kimi Function Calling** 生成;未配置或调用出错则自动退回本地 `mockAgent`,前端体验一致,方便离线演示。

## 目录结构

```
├── server/                         # Node/Express 后端
│   ├── index.js                    # 入口:CORS(带 Cookie)+ 路由挂载 + Agent 编排
│   ├── auth/auth.js                # ★ 认证路由 + requireAuth 中间件(JWT + HttpOnly Cookie)
│   ├── services/
│   │   ├── userStore.js            # 用户存储(JSON 文件 + scrypt 哈希 + 默认账号)
│   │   ├── searchGoods.js          # ★ 确定性多条件筛选(预算硬过滤 + 容错降级)
│   │   └── goodsLoader.js          # 商品库加载器(统一入口,数据源可切换)
│   ├── data/
│   │   ├── goods.js                # 自建数码商品库(6 类约 50 条)
│   │   └── users.json              # 用户数据(运行时生成)
│   └── agent/
│       ├── kimiAgent.js            # ★ 真实 LLM Function Calling(核心)
│       └── mockAgent.js            # 兜底:规则解析 + 模板话术(无 Key 时用)
└── src/                            # Vue 前端
    ├── api/
    │   ├── http.js                 # axios 实例(withCredentials + 401 拦截)
    │   ├── agent.js                # POST /api/agent/chat
    │   └── login.js                # 认证接口封装
    ├── stores/user.js              # Pinia:登录态(登录/注册/退出/恢复)
    ├── components/
    │   ├── ProductCard.vue         # 商品卡片
    │   └── LoginDialog.vue         # 登录/注册弹窗
    ├── views/chat/ShoppingChat.vue # ★ 主页面:居中对话列 + 商品卡片
    ├── router/index.js
    └── main.js / App.vue
```

## 接口一览

| 方法 | 路径 | 说明 | 入参 |
|---|---|---|---|
| POST | `/api/auth/register` | 注册(成功即登录,种 Cookie) | `{ username, password }` |
| POST | `/api/auth/login` | 登录(种 HttpOnly Cookie) | `{ username, password }` |
| POST | `/api/auth/logout` | 退出(清 Cookie) | — |
| GET | `/api/auth/me` | 获取当前登录用户 | 靠 Cookie 识别 |
| POST | `/api/agent/chat` | AI 对话(**需登录**) | `{ text }` |
| GET | `/api/goods/search` | 商品检索(调试用) | `?keyword=&category=&maxPrice=&sort=` |
