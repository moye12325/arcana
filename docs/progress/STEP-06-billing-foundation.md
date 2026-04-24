# STEP 06 - 订阅与支付基础设施

## 当前阶段做了什么

- 安装 `stripe` 官方 SDK
- 新增 Stripe 环境变量与 Price ID 模板
- 新增 `lib/stripe.ts`，封装 Stripe 客户端与价格映射
- 新增 `lib/db/subscriptions.ts`，支持订阅查询与同步
- 新增 `/pricing` 页面与基础订阅卡片 UI
- 新增 `POST /api/payment/create-checkout`
- 新增 `POST /api/payment/portal`
- 新增 `POST /api/payment/webhook`
- webhook 已可同步 `subscriptions` 表，并更新 `users.tier`

## 本阶段新增文件

- `lib/db/subscriptions.ts`
- `components/billing/PricingPlans.tsx`
- `app/(main)/pricing/page.tsx`
- `app/api/payment/create-checkout/route.ts`
- `app/api/payment/portal/route.ts`
- `app/api/payment/webhook/route.ts`

## 当前阶段风险

- 如果没有配置 Stripe 环境变量，定价页面可以打开，但不能发起真实支付
- webhook 只覆盖了订阅主链路，单次购买 `oneshot` 还未处理
- 目前订阅同步默认把有效订阅统一映射到 `pro`，尚未区分更细的 Premium 权限
- 还没有支付成功页、失败页和账单管理入口按钮

## 下一步做什么

1. 在详情页区分免费摘要与完整解读
2. 为订阅用户放开更高配额或完整解读能力
3. 补单次购买 `oneshot` 逻辑
4. 再补分享卡片和每日运势
