# STEP 02 - 数据基础设施

## 当前阶段做了什么

- 安装 `supabase` CLI 开发依赖
- 使用官方 CLI 初始化本地 `supabase/config.toml`
- 补充本地脚本：`supabase:start`、`supabase:stop`、`supabase:db:reset`
- 新增首个 migration，落地 `users`、`readings`、`subscriptions`、`daily_readings`
- 为核心表补基础索引和 RLS policy
- 新增业务用户同步逻辑：登录后可把 `auth.users` 映射到 `public.users`
- 新增 `/api/auth/sync`
- 让 `/api/reading` 在有 Supabase 配置时写入 `readings`
- 在 `/profile` 页面读取并展示业务用户信息

## 本阶段新增文件

- `supabase/config.toml`
- `supabase/migrations/20260421062000_init_arcana_core.sql`
- `supabase/seed.sql`
- `lib/db/users.ts`
- `lib/db/readings.ts`
- `app/api/auth/sync/route.ts`

## 当前环境状态

- `supabase` CLI 已安装，可通过 `npx supabase --version` 使用
- Docker 已安装，可支持后续本地 Supabase 容器化启动
- 本阶段没有强制执行 `supabase start`，避免在你未确认本地数据环境前自动拉起容器

## 当前阶段风险

- migration 已写好，但是否真正执行取决于你是否运行 `supabase start` / `supabase db reset` 或推送到远端项目
- 目前 `/api/reading` 仍是本地回退解读，只是新增了持久化，不是正式 Anthropic 输出
- 读牌结果写库依赖 `SUPABASE_SERVICE_ROLE_KEY`，未配置时会自动退化为“不持久化但仍可返回结果”
- 还没有补 `readings` 的查询接口和前端历史页，因此写入的数据暂时只能通过数据库看到

## 下一步做什么

1. 实现 `/api/reading/[id]`
2. 实现 `/api/reading/history`
3. 让 `/journal` 读取并展示真实历史记录
4. 把 `/reading` 提交成功后跳转到单次结果详情页
5. 再接 Anthropic 正式解读与 SSE
