# 买对 · AI 决策型购物助手

> 你说人话需求(预算/场景/品类),它先查**真实商品库**,再给你带真实价格、评分、销量的推荐卡片——而不是像通用 AI 那样凭记忆编型号和价格。

## 这是什么项目

一个 Vue3 练手 + 面试项目。核心想讲清楚一个点:
**确定性交给代码(查库、预算硬过滤、排序),自然语言交给 LLM(听懂需求、对比解释),把 AI 的幻觉空间压到最小。**

- 阶段 1(已完成):前端骨架 + 对话 → 商品卡片渲染
- 阶段 2(已完成):拆出 Node/Express 后端,商品库与检索逻辑搬到服务端,前端变薄只调接口
- 阶段 3(已完成):接入真实 LLM function calling(Kimi/Moonshot),模型负责意图识别与调用 `searchProduct` 工具,数据仍由确定性代码筛选
- **阶段 4(进行中)**:用真实公开数据集(Google Shopping sample,1001 条)替换 mock,加导入/清洗脚本

## 技术栈

**前端** Vite · Vue3 (`<script setup>`) · ant-design-vue · Pinia · Vue Router · axios
**后端** Node.js · Express(商品检索 + Agent)
**大模型** Kimi / Moonshot(OpenAI 兼容 Chat Completions + function calling)

## 本地运行(需要开两个终端)

```bash
# 终端 1:启动后端(端口 3002)
cd server
npm install

# 首次使用真实 Kimi 模型:配置 Key
# 申请地址 https://platform.kimi.com/console/api-keys
cp .env.example .env      # 然后编辑 .env,填入 KIMI_API_KEY

npm run dev

# 终端 2:启动前端(端口 5173)
npm install
npm run dev
```

浏览器打开 `http://localhost:5173`,在下面对话框输入即可。试试:
- 「150 以内,雨天通勤用的伞推荐一把」
- 「预算 200,帮我挑个保温杯」
- 「夏天通勤,有什么防晒推荐」

> 配置了 `KIMI_API_KEY` 时,回答由**真实 Kimi function calling** 生成;未配置则自动退回本地 `mockAgent`(规则解析),两种模式前端体验一致,方便离线演示。

## 目录结构

```
├── server/                        # Node/Express 后端
│   ├── index.js                   # 入口 + 按是否配置 Key 选择 Kimi/mock
│   ├── data/goods.js              # 商品库(雨具/防晒/保温杯,共 17 条)
│   ├── services/searchGoods.js    # ★ 确定性多条件筛选(预算硬过滤在此)
│   └── agent/
│       ├── kimiAgent.js           # ★ 真实 LLM function calling(阶段3)
│       └── mockAgent.js           # 兜底:规则解析 + 模板话术(无 Key 时用)
└── src/                           # Vue 前端
    ├── api/
    │   ├── http.js                # axios 实例(baseURL http://localhost:3002)
    │   └── agent.js               # ★ 前端唯一接口封装:POST /api/agent/chat
    ├── components/ProductCard.vue # 商品卡片
    ├── views/chat/ShoppingChat.vue# 主页面(上下分区对话 + 卡片)
    ├── router/index.js
    └── main.js / App.vue
```

## 阶段路线(roadmap)

- [x] **阶段 1**:Vite 骨架 + 本地 mock 对话 + 商品卡片渲染
- [x] **阶段 2**:拆出 Node/Express 后端,商品检索接口化(确定性多条件筛选)
- [x] **阶段 3**:接真实 LLM function calling(Kimi/Moonshot,OpenAI 兼容)
- [x] **阶段 4**:接入真实公开数据集(Google Shopping sample 1001 条)+ 导入/清洗脚本
- [ ] **阶段 5**:登录/注册 + 鉴权 + 用户管理后台 + 演示脚本

## 真实数据集导入(阶段 4)

商品库默认是内置 mock(`雨具/防晒/保温杯`,17 条)。要换成**真实商品数据**,跑一次导入脚本:

```bash
cd server
node scripts/import-google-shopping.js   # 下载 GitHub 上 1001 条 Google Shopping 示例并清洗
node scripts/translate.js                # 可选:用 Kimi 把英文商品名批量翻译成中文(nameZh)
```

脚本说明:

| 脚本 | 作用 | 产物 |
|---|---|---|
| `import-google-shopping.js` | 下载 + 解析 CSV + 清洗 + 字段映射 | `server/data/goods.generated.json` |
| `translate.js` | 用 Kimi 批量翻译英文名 → 中文 | 回写同一个文件(填 `nameZh`) |

导入后重启后端,`goodsLoader` 会自动优先加载真实数据(`goods.generated.json`),
否则回退内置 mock。搜索层 `searchGoods`、Agent 工具 `kimiAgent` **无需改动**——它们只认统一的商品结构。

> 数据来自 [luminati-io/Google-Shopping-dataset-sample](https://github.com/luminati-io/Google-Shopping-dataset-sample)
> (Bright Data 提供的公开示例数据集,1001 条,含真实商品名/价格/评分/评价数/图)。
> 价格保留外币(GBP/USD/EUR),商品名优先显示中文翻译、英文原名保留用于检索。

## 关键设计:为什么数据层不让 LLM 碰

```
用户一句话
   │
   ▼
后端 Agent(Kimi function calling)
   │  ① 模型理解意图 → 决定要不要调工具(返回 tool_calls)
   │  ② 发起工具调用 searchProduct({ keyword, scenario, maxPrice })
   ▼
searchGoods(确定性代码)  ← 预算过滤/排序/截断全在这
   │  超预算商品在这里被硬淘汰,模型无法越过
   ▼
真实商品 JSON 回填给模型(role: tool)→ 模型负责「对比 + 说人话」
   │
   ▼
前端渲染:解释文字 + 商品卡片(价格/评分/销量是字段,不是话术)
```

## 面试可讲(给自己看的速记)

- 为什么"比通用 AI 官网强":官网推荐商品靠训练记忆(价格会过期/编造);本项目查自己的库,价格评分销量是**字段不是话术**,永不编造。
- 为什么需要"工具 + 模型":实时/事实类信息(商品、天气、热搜)必须走确定性 API/代码,LLM 负责听懂人话与组织回答。这就是 Function Calling / Agent 的核心场景。
- 怎么防止模型乱推超预算商品:预算过滤在**确定性代码里硬做**(`searchGoods`),模型拿到的列表已经滤掉超预算项,它没有能力越过。
- function calling 怎么工作:模型不直接给答案,而是返回"我想调 searchProduct,参数是 xxx"→ 后端执行真实查询 → 把结果以 `tool` 角色回填 → 模型基于真实数据生成最终回答。最多循环 3 轮防止死循环。
- 前后端职责:前端只发消息、渲染结果;业务逻辑(解析→检索→成句)全在后端,前端可替换成任意端(小程序/App)而不动核心。

