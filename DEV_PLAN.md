# ARCANA 开发计划 🌙

> 基于 `docs/ARCANA_开发说明书.md` 制定的详细开发计划  
> **技术栈**: Next.js 14 · PostgreSQL (Supabase) · Redis (Upstash) · Claude API · Vercel

---

## 📅 总体时间线

| 阶段 | 周期 | 核心目标 | 验收标准 |
|------|------|----------|----------|
| **Phase 0** | 第 1 天 | 项目初始化 | Next.js 14 项目搭建完成，基础依赖安装 |
| **Phase 1** | 第 2-5 天 | MVP 核心功能 | 用户可完成完整三牌阵占卜并看到 AI 解读 |
| **Phase 2** | 第 6-14 天 | 商业化基础 | 用户系统 + 配额控制 + 付费功能 |
| **Phase 3** | 第 15-21 天 | 增长功能 | 分享卡片 + 每日运势 + SEO 优化 |
| **Phase 4** | 第 22 天起 | 深度优化 | 占卜日记 + 月度报告 + 性能调优 |

---

## 🔧 Phase 0: 项目初始化（第 1 天）

### 任务清单

| 任务 | 预计工时 | 优先级 | 状态 |
|------|----------|--------|------|
| 创建 Next.js 14 项目 (App Router) | 30min | P0 | ⬜ |
| 安装核心依赖 (Tailwind, Framer Motion, Zustand) | 30min | P0 | ⬜ |
| 配置环境变量模板 `.env.example` | 30min | P0 | ⬜ |
| 配置 Supabase 客户端 | 1h | P0 | ⬜ |
| 配置 Redis (Upstash) 客户端 | 30min | P0 | ⬜ |
| 配置 TypeScript 类型定义 | 1h | P0 | ⬜ |
| 创建基础目录结构 | 30min | P0 | ⬜ |

### 交付物

```
arcana/
├── app/
│   ├── (main)/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── api/
├── components/
│   ├── tarot/
│   ├── ui/
│   └── layout/
├── lib/
│   ├── tarot/
│   ├── ai/
│   ├── db.ts
│   └── redis.ts
├── data/
│   └── cards.json
├── types/
│   └── index.ts
├── .env.example
├── next.config.js
├── tailwind.config.js
└── package.json
```

### 环境变量模板

```bash
# AI
ANTHROPIC_API_KEY=sk-ant-...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Redis (Upstash)
UPSTASH_REDIS_REST_URL=https://xxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=eyJ...

# App
NEXT_PUBLIC_URL=http://localhost:3000
```

---

## 🎯 Phase 1: MVP 核心功能（第 2-5 天）

### 1.1 塔罗牌数据层（第 2 天上午）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| 整理 78 张牌数据 (`data/cards.json`) | 2h | P0 |
| 实现牌数据加载 (`lib/tarot/deck.ts`) | 30min | P0 |
| 定义牌阵配置 (`lib/tarot/spreads.ts`) | 30min | P0 |
| 实现发牌算法 (`lib/tarot/draw.ts`) | 1h | P0 |

**发牌算法要求**：
- 使用 `crypto.getRandomValues()` 加密随机数
- Fisher-Yates 洗牌算法
- 正逆位 50% 概率
- **必须在服务端执行**

### 1.2 占卜流程 UI（第 2 天下午 - 第 3 天）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| 牌阵选择器组件 (`SpreadSelector.tsx`) | 2h | P0 |
| 翻牌动画组件 (`CardFlip.tsx`) | 3h | P0 |
| 牌阵展示组件 (`CardSpread.tsx`) | 2h | P0 |
| 占卜流程页面 (`app/reading/page.tsx`) | 3h | P0 |
| 免责声明弹窗 (`DisclaimerModal.tsx`) | 1h | P0 |

**翻牌动画要求**：
- CSS `rotateY(180deg)`，持续 0.6s
- 牌背：凯尔特结节风格 SVG
- 逆位牌追加 `rotate-180` class
- 多牌阵支持延迟动画

### 1.3 AI 解读引擎（第 4 天）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| System Prompt 构建 (`lib/ai/prompts.ts`) | 1h | P0 |
| 内容安全过滤 (`lib/ai/safety.ts`) | 1h | P0 |
| 流式 API 实现 (`app/api/reading/route.ts`) | 3h | P0 |
| 前端 SSE 流接收组件 (`ReadingStream.tsx`) | 2h | P0 |

**合规要求**：
- 禁止"预测""算命""命中注定"等词汇
- 危机关键词检测（自杀/轻生）
- 免费用户解读 ≤150 字 + 金句

### 1.4 基础配额系统（第 5 天上午）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| Redis 配额检查 (`lib/quota.ts`) | 1h | P0 |
| 配额 API (`app/api/quota/route.ts`) | 30min | P0 |
| 前端配额状态展示 | 1h | P0 |
| 配额超限提示 Modal | 1h | P0 |

### 1.5 MVP 联调测试（第 5 天下午）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| 完整流程端到端测试 | 2h | P0 |
| 移动端响应式适配 | 1h | P0 |
| 性能优化（首屏加载） | 1h | P0 |

**MVP 验收标准**：
- ✅ 用户可选择三牌阵
- ✅ 翻牌动画流畅（60fps）
- ✅ AI 流式解读正常显示
- ✅ 免费用户每日限 1 次
- ✅ 免责声明首次强制确认

---

## 💰 Phase 2: 商业化基础（第 6-14 天）

### 2.1 用户系统（第 6-7 天）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| Supabase Auth 集成 | 2h | P0 |
| 登录/注册页面 | 2h | P0 |
| 用户数据库表 (`users`) | 1h | P0 |
| 占卜记录表 (`readings`) | 1h | P0 |
| 历史记录 API | 2h | P0 |
| 用户中心页面 | 2h | P1 |

### 2.2 付费功能（第 8-10 天）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| 订阅数据库表 (`subscriptions`) | 1h | P0 |
| Stripe 集成 (`lib/stripe.ts`) | 2h | P0 |
| 创建结账会话 API | 1h | P0 |
| Webhook 事件处理 | 3h | P0 |
| 定价页面 (`/pricing`) | 2h | P0 |
| 付费牌阵解锁逻辑 | 2h | P0 |

**定价方案**：
| 方案 | 价格 | 权益 |
|------|------|------|
| Pro 月付 | ¥28/月 | 全部牌阵 + 无限占卜 |
| Pro 年付 | ¥198/年 | 省 41% |
| 单次解锁 | ¥9.9/次 | 单条凯尔特十字解读 |

### 2.3 配额系统升级（第 11 天）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| 账号维度配额（替换 IP） | 1h | P0 |
| 用户层级配额检查 | 1h | P0 |
| 配额查询 API 优化 | 30min | P0 |

### 2.4 占卜记录存储（第 12-13 天）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| 占卜记录存入数据库 | 2h | P0 |
| 历史记录列表页 | 2h | P0 |
| 单条记录详情页 | 2h | P0 |
| 分享 Token 生成 | 1h | P1 |

### 2.5 Phase 2 测试（第 14 天）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| 支付流程端到端测试 | 2h | P0 |
| 用户权限测试 | 1h | P0 |
| 数据一致性验证 | 1h | P0 |

---

## 🚀 Phase 3: 增长功能（第 15-21 天）

### 3.1 分享卡片（第 15-16 天）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| Satori + Sharp 集成 | 1h | P0 |
| 卡片 JSX 模板设计 | 2h | P0 |
| 图片生成 API (`/api/share/card`) | 2h | P0 |
| 分享短链机制 | 1h | P0 |
| 分享页 (`/r/[token]`) | 2h | P0 |

**卡片规格**：1080×1080 px，包含主牌名 + 核心金句 + 品牌名

### 3.2 每日运势（第 17-18 天）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| 每日运势表 (`daily_readings`) | 1h | P0 |
| Vercel Cron Job 配置 | 30min | P0 |
| 每日预生成 API (`/api/cron/daily-reading`) | 2h | P0 |
| 每日运势页面 (`/daily`) | 2h | P0 |
| 签到功能 | 1h | P1 |

**Cron 配置**：
```json
// vercel.json
{
  "crons": [{
    "path": "/api/cron/daily-reading",
    "schedule": "1 0 * * *"
  }]
}
```

### 3.3 SEO 优化（第 19-20 天）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| 牌义百科列表页 (`/cards`) | 2h | P0 |
| 单牌详情页 (`/cards/[slug]`) | 3h | P0 |
| `generateStaticParams` 预渲染 78 页 | 2h | P0 |
| `generateMetadata` SEO 元数据 | 1h | P0 |
| 站点地图生成 | 1h | P1 |

### 3.4 Phase 3 测试（第 21 天）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| 分享功能端到端测试 | 2h | P0 |
| 每日运势自动生成功能验证 | 1h | P0 |
| SEO 页面收录检查 | 1h | P0 |

---

## 🌟 Phase 4: 深度优化（第 22 天起）

### 4.1 占卜日记（Pro 功能）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| 占卜日记页面 (`/journal`) | 3h | P1 |
| 守护牌统计（出现频率 TOP3） | 2h | P1 |
| 情绪曲线图表 | 2h | P1 |
| 方向分布饼图 | 1h | P1 |
| 私人笔记功能 | 1h | P2 |

### 4.2 月度洞察（Premium 功能）

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| 月度报告生成 API | 3h | P2 |
| 月度报告页面 | 2h | P2 |
| 报告邮件推送 | 2h | P2 |

### 4.3 性能优化

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| 首屏加载优化（LCP < 2.5s） | 2h | P0 |
| 图片 CDN 优化（Cloudflare R2） | 1h | P1 |
| API 响应时间优化 | 2h | P1 |
| 打包体积优化 | 1h | P1 |

### 4.4 监控与分析

| 任务 | 预计工时 | 优先级 |
|------|----------|--------|
| Sentry 错误追踪集成 | 1h | P0 |
| Vercel Analytics 配置 | 30min | P0 |
| 关键事件埋点 | 2h | P1 |

---

## ⚠️ 风险与应对

| 风险 | 影响 | 概率 | 应对方案 |
|------|------|------|----------|
| **合规风险** | 高 | 中 | System Prompt 内置合规模板 + 输出过滤 + 免责声明 |
| **AI 成本超支** | 中 | 中 | 免费用户限流 + 每日运势缓存 + 流式输出优化 |
| **支付接入延迟** | 中 | 低 | 先接 Stripe 海外，国内支付后续接入 |
| **内容安全事件** | 高 | 低 | 危机关键词检测 + 心理援助热线提示 + 日志审计 |
| **部署问题** | 低 | 低 | Vercel 一键部署，提前测试 CI/CD 流程 |

---

## 📊 进度追踪

### 里程碑检查点

| 里程碑 | 目标日期 | 状态 |
|--------|----------|------|
| Phase 0 完成 | 第 1 天 | ⬜ |
| MVP 可演示 | 第 5 天 | ⬜ |
| 支付功能上线 | 第 10 天 | ⬜ |
| 分享功能上线 | 第 16 天 | ⬜ |
| SEO 页面完成 | 第 20 天 | ⬜ |
| 生产环境部署 | 第 21 天 | ⬜ |

### 每日站会检查项

- 昨日完成什么？
- 今日计划做什么？
- 有什么阻塞问题？

---

## 🎬 下一步行动

**立即开始 Phase 0**：

```bash
# 1. 创建 Next.js 14 项目
npx create-next-app@latest arcana --typescript --tailwind --app --eslint

# 2. 安装核心依赖
cd arcana
npm install framer-motion zustandom @tanstack/react-query @anthropic-ai/sdk
npm install @supabase/supabase-js @upstash/redis

# 3. 创建目录结构
mkdir -p app/\(main\)/reading app/api/reading components/tarot lib/tarot lib/ai data types

# 4. 复制环境变量模板
cp .env.example .env.local
```

---

*The cards speak, we listen.* 🔮

**文档版本**: v1.0  
**创建日期**: 2026-04-15  
**最后更新**: 2026-04-15
