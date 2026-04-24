# STEP 01 - 认证基础设施

## 当前阶段做了什么

- 新增 `@supabase/ssr`，建立浏览器端、服务端和 middleware 三类 Supabase 客户端封装
- 拆分环境变量读取，避免认证模块依赖 AI / Redis 环境变量
- 实现 `/login` 与 `/register` 页面
- 实现基础登录、注册、退出登录流程
- 为 `/profile` 与 `/journal` 增加登录保护
- 新增 `(main)` 布局，补主导航入口
- 完成 `npm run typecheck` 与 `npm run build` 验证

## 本阶段新增文件

- `lib/supabase/client.ts`
- `lib/supabase/server.ts`
- `lib/supabase/middleware.ts`
- `middleware.ts`
- `components/auth/AuthForm.tsx`
- `components/auth/SignOutButton.tsx`
- `app/(auth)/login/page.tsx`
- `app/(auth)/register/page.tsx`
- `app/(main)/layout.tsx`
- `app/(main)/profile/page.tsx`
- `app/(main)/journal/page.tsx`

## 当前阶段风险

- 现在只完成了 Supabase Auth 层，没有把 `auth.users` 和业务表 `users` 做同步
- 注册后是否需要邮箱确认，取决于 Supabase 项目配置；当前页面只能兼容，不会替你修改云端配置
- `/profile` 与 `/journal` 只是受保护入口，真正的用户资料和历史记录数据还没接数据库
- 当前仍未做 `login/register` 的服务端表单 action 和审计日志，只是标准 Supabase 客户端调用

## 下一步做什么

1. 落地数据库 schema，至少先创建 `users` 和 `readings`
2. 在注册成功后补业务用户资料同步
3. 让 `/api/reading` 把抽牌结果写入 `readings`
4. 补 `/api/reading/[id]` 和 `/api/reading/history`
5. 让 `/journal` 展示真实历史记录
