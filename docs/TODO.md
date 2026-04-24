# ARCANA 开发待办

## Phase 0: 初始化

- [x] 统一为 `Next.js App Router` 单仓结构
- [x] 删除 `Vite + FastAPI` 占位内容
- [x] 创建基础目录结构
- [x] 创建 `.env.example`
- [x] 初始化 `TypeScript`、`Tailwind CSS`、`Next.js` 配置
- [x] 安装依赖并完成首次构建验证

## Phase 1: MVP

- [ ] 整理 `78` 张塔罗牌最终文案与图片素材
- [x] 实现 `lib/tarot/deck.ts`（当前为代码生成的基础牌组元数据）
- [x] 实现 `lib/tarot/spreads.ts`
- [x] 实现 `lib/tarot/draw.ts`
- [x] 搭建 `/reading` 页面与三牌阵流程
- [x] 实现免责声明确认
- [x] 接入自定义 AI 流式解读接口
- [x] 实现真实基础免费配额
- [x] 实现 `POST /api/reading` 回退解读接口
- [x] 实现 `GET /api/reading/[id]`
- [x] 实现 `GET /api/reading/history`
- [x] 实现 `/reading/[id]` 详情页
- [x] 让 `/journal` 展示真实历史记录

## 当前 MVP 说明

- 卡牌图片尚未接入，当前使用文本卡片完成交互与流程验证
- `imagePath` 字段与资源目录已经预留，后续补图不会影响主流程
- AI 当前优先走自定义 OpenAI-compatible Responses API，失败时回退本地文案

## Phase 2: 用户与订阅

- [x] 接入 Supabase Auth 基础设施（登录/注册/退出/受保护页面）
- [x] 创建 `users`、`readings`、`subscriptions`、`daily_readings` migration
- [x] 完成历史记录与用户中心第一版
- [x] 接入 Stripe 支付与订阅基础设施（checkout / portal / webhook / 定价页）
- [ ] 完成 Stripe 真实环境联调与订阅状态验收
- [ ] 补全用户中心订阅状态、资料编辑与权益反馈

## Phase 3: 增长能力

- [ ] 分享卡片生成
- [ ] 每日运势生成与展示
- [ ] `cards` 百科页与 SEO
- [ ] 分享短链与公开结果页

## 当前技术路线

| 模块 | 方案 |
|------|------|
| Web 框架 | Next.js 15.5.15 App Router |
| UI | React + Tailwind CSS |
| 数据库 | Supabase / PostgreSQL |
| 缓存 / 配额 | Upstash Redis |
| AI | 自定义 OpenAI-compatible Responses API |
| 部署 | Vercel |
