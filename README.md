# ARCANA

ARCANA 是一个面向心理探索与娱乐体验的塔罗 Web 应用，基于 `Next.js App Router`、`Supabase`、`Upstash Redis`、`Stripe` 和自定义 OpenAI-compatible Responses API 构建。

当前仓库已经包含：

- 抽牌与流式解读主流程
- 登录、注册、用户中心、占卜历史
- Redis 配额控制
- Stripe 订阅基础设施
- 卡牌百科与基础 SEO 页面

## Tech Stack

- `Next.js 15`
- `TypeScript`
- `Tailwind CSS`
- `Supabase / PostgreSQL`
- `Upstash Redis`
- `Stripe`
- OpenAI-compatible Responses API

## Quick Start

1. 安装依赖

```bash
npm install
```

2. 复制环境变量模板

```bash
cp .env.example .env.local
```

3. 按需填写以下服务配置

- Supabase
- Upstash Redis
- Stripe
- OpenAI-compatible model endpoint

4. 启动开发环境

```bash
npm run dev
```

默认访问 `http://localhost:3000`。

## Environment Variables

项目使用 `.env.example` 作为公开模板，敏感信息请只写入本地 `.env.local`。

核心变量包括：

- `OPENAI_API_KEY`
- `CUSTOM_MODEL_BASE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

## Available Scripts

```bash
npm run dev
npm run build
npm run start
npm run typecheck
npm run supabase:start
npm run supabase:stop
npm run supabase:db:reset
```

## Project Structure

```text
arcana/
├── app/
├── components/
├── data/
├── docs/
├── lib/
├── public/
├── scripts/
├── supabase/
├── types/
├── .env.example
└── README.md
```

## Status

- [x] MVP 抽牌与解读主流程
- [x] 认证、历史记录、用户中心
- [x] 订阅与支付基础设施
- [x] 卡牌百科基础页面
- [ ] 单次购买与分享能力
- [ ] 每日运势与更多增长模块

## Open Source

默认以 MIT License 开源。欢迎提交 Issue 和 PR。

开始贡献前，建议先阅读：

- `docs/ARCANA_开发说明书.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/TODO.md`

## License

[MIT](./LICENSE)
