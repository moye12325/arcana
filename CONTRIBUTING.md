# Contributing

欢迎提交 Issue 和 Pull Request。

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Before Opening a PR

- 确保本地 `npm run typecheck` 通过
- 如有构建相关改动，确保 `npm run build` 通过
- 不要提交 `.env.local`、密钥或其他敏感信息
- 尽量附上改动目的和验证方式

## Scope

当前更适合贡献的方向：

- UI/UX 改进
- 支付与订阅联调
- 分享、每日运势、SEO
- 文档完善

大型重构建议先开 Issue 讨论。
