# ARCANA 塔罗占卜平台 — 全栈开发说明书

> **文档版本**：v1.0  
> **创建日期**：2026-03-19  
> **技术栈**：Next.js 14 · PostgreSQL · Claude API  
> **目标平台**：Web（PC + Mobile）

---

## 目录

1. [项目概述](#一项目概述)
2. [技术选型](#二技术选型)
3. [项目目录结构](#三项目目录结构)
4. [数据库设计](#四数据库设计)
5. [功能模块详细说明](#五功能模块详细说明)
6. [API 接口设计](#六api-接口设计)
7. [合规与安全设计](#七合规与安全设计)
8. [前端页面与组件设计](#八前端页面与组件设计)
9. [开发阶段与里程碑](#九开发阶段与里程碑)
10. [性能优化与部署](#十性能优化与部署)
11. [附录：TypeScript 类型定义](#附录typescript-类型定义)

---

## 一、项目概述

### 1.1 产品定位

ARCANA 是一款基于 AI 的在线塔罗牌心理探索平台，将古典塔罗牌义与大语言模型结合，为用户提供个性化的心理投射解读服务。产品定位为**娱乐与自我探索工具**，采用 Freemium 商业模式：免费功能引流、付费深度解读变现。

### 1.2 核心价值

- **每日免费占卜**：降低试用门槛，积累用户基数
- **AI 深度解读**：基于 Claude API 生成个性化、有温度的解读内容
- **分享裂变**：结果卡片分享带来自然传播
- **会员订阅**：深度功能付费解锁，形成稳定收入

### 1.3 合规定位

> ⚠️ **重要合规说明**  
> 本产品全程定性为"心理探索与娱乐工具"，基于荣格原型心理学理论。所有功能文案、AI 输出内容均须避免使用"预测""算命""命中注定"等表述，避免被认定为封建迷信或违规占卜活动。详见第七章合规模块设计。

---

## 二、技术选型

### 2.1 技术栈总览

| 层级 | 技术 | 选型理由 |
|------|------|----------|
| 前端框架 | Next.js 14 (App Router) | SSR/SSG 兼顾 SEO；API Routes 全栈一体；Vercel 原生支持 |
| UI 样式 | Tailwind CSS | 快速开发，响应式友好，与设计系统契合 |
| 动画 | Framer Motion | 翻牌、揭示等塔罗氛围动效，性能优异 |
| 状态管理 | Zustand + React Query | Zustand 管理 UI 状态，React Query 处理异步数据缓存 |
| 后端 | Next.js API Routes | 与前端同一仓库，减少部署复杂度；Serverless 函数按需伸缩 |
| 主数据库 | PostgreSQL (Supabase) | 关系型结构适合用户/订单/记录；Supabase 提供托管+实时+Auth |
| 缓存/限流 | Redis (Upstash) | Serverless Redis，按请求计费；用于配额计数、会话缓存 |
| AI 引擎 | Anthropic Claude API | 支持流式输出；解读质量高；系统提示词可精确控制风格 |
| 用户认证 | Supabase Auth | 支持邮箱、Google、微信登录；JWT 会话管理 |
| 支付（海外） | Stripe | 订阅管理成熟，Webhook 可靠，支持多币种 |
| 支付（大陆） | 微信支付 + 支付宝 | 大陆用户主流支付方式，需申请商户号 |
| 图片生成 | Satori + Sharp | 服务端将 JSX 渲染为 PNG，无需浏览器环境，用于分享卡片 |
| 部署 | Vercel | Next.js 原生支持，自动 CI/CD，边缘网络加速 |
| 监控 | Sentry + Vercel Analytics | 错误追踪 + 访问量/漏斗分析 |

### 2.2 环境变量配置

开发前在 `.env.local` 配置以下所有环境变量：

```bash
# AI
ANTHROPIC_API_KEY=sk-ant-...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Redis (Upstash)
REDIS_URL=rediss://...

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...

# App
NEXT_PUBLIC_URL=https://arcana.app
```

---

## 三、项目目录结构

采用 Next.js 14 App Router 标准结构，按业务模块组织：

```
arcana/
├── app/
│   ├── (auth)/                      # 认证页面组（不含主 layout）
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (main)/                      # 主应用页面组
│   │   ├── layout.tsx               # 含导航栏、页脚
│   │   ├── page.tsx                 # 首页 / Landing Page
│   │   ├── reading/
│   │   │   ├── page.tsx             # 占卜流程（选牌阵、填问题）
│   │   │   └── [id]/page.tsx        # 结果详情页
│   │   ├── daily/page.tsx           # 每日运势
│   │   ├── cards/
│   │   │   ├── page.tsx             # 78 张牌列表
│   │   │   └── [slug]/page.tsx      # 单张牌详情（SEO 核心）
│   │   ├── journal/page.tsx         # 占卜日记（需登录）
│   │   ├── profile/page.tsx         # 用户中心
│   │   └── pricing/page.tsx         # 定价页
│   └── api/
│       ├── reading/
│       │   ├── route.ts             # POST 发起占卜（SSE 流式）
│       │   ├── [id]/route.ts        # GET 查询单条记录
│       │   └── history/route.ts     # GET 历史记录列表
│       ├── quota/route.ts           # GET 查询剩余配额
│       ├── share/
│       │   ├── card/route.ts        # GET 生成分享图片（PNG）
│       │   └── create/route.ts      # POST 创建分享链接
│       ├── daily/route.ts           # GET 今日运势
│       ├── cron/
│       │   └── daily-reading/route.ts  # Vercel Cron 每日预生成
│       └── payment/
│           ├── create-checkout/route.ts
│           ├── webhook/route.ts
│           └── portal/route.ts
├── components/
│   ├── tarot/
│   │   ├── CardFlip.tsx             # 翻牌动画组件
│   │   ├── CardSpread.tsx           # 牌阵展示
│   │   ├── ReadingStream.tsx        # 流式解读展示（含付费遮罩）
│   │   └── SpreadSelector.tsx       # 牌阵选择器
│   ├── ui/                          # 通用 UI 组件（Button、Modal 等）
│   ├── layout/                      # Header、Footer、DisclaimerModal
│   └── share/
│       └── ShareCard.tsx            # 分享卡片预览
├── lib/
│   ├── tarot/
│   │   ├── deck.ts                  # 78 张牌完整数据
│   │   ├── spreads.ts               # 牌阵定义
│   │   └── draw.ts                  # 发牌算法
│   ├── ai/
│   │   ├── prompts.ts               # Prompt 构建函数
│   │   └── safety.ts                # 内容安全过滤
│   ├── quota.ts                     # Redis 配额检查
│   ├── db.ts                        # Supabase 客户端
│   └── stripe.ts                    # Stripe 客户端
├── types/
│   └── index.ts                     # 全局 TypeScript 类型定义
└── data/
    ├── cards.json                   # 78 张牌完整数据（含牌义）
    └── daily-themes.json            # 每日运势主题库
```

---

## 四、数据库设计

使用 Supabase 托管的 PostgreSQL。所有时间字段统一使用 `TIMESTAMPTZ`（带时区），主键使用 `UUID` + `gen_random_uuid()`。

### 4.1 users — 用户表

```sql
CREATE TABLE users (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email                 TEXT UNIQUE NOT NULL,
  nickname              TEXT,
  avatar_url            TEXT,
  tier                  TEXT NOT NULL DEFAULT 'free',        -- 'free' | 'pro' | 'premium'
  tier_expires_at       TIMESTAMPTZ,                         -- NULL 表示免费用户
  zodiac                TEXT,                                -- 星座（可选，用于每日运势个性化）
  birth_date            DATE,
  locale                TEXT NOT NULL DEFAULT 'zh-CN',
  disclaimer_accepted_at TIMESTAMPTZ,                        -- 免责声明确认时间
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_active_at        TIMESTAMPTZ
);
```

### 4.2 readings — 占卜记录表

```sql
CREATE TABLE readings (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES users(id) ON DELETE SET NULL, -- NULL 表示游客记录
  question      TEXT,                                          -- 用户填写的问题（可选）
  direction     TEXT NOT NULL,    -- 'love' | 'career' | 'growth' | 'general'
  spread_type   TEXT NOT NULL,    -- 'single' | 'three' | 'five' | 'celtic' | 'love'
  cards         JSONB NOT NULL,   -- DrawnCard[] 数组，含 id/name/isReversed/position
  result_free   TEXT,             -- 免费简短解读（≤150字），始终存储
  result_full   TEXT,             -- 完整深度解读（付费后存储，建议加密）
  key_quote     TEXT,             -- 解读核心金句，用于分享卡片
  mood_before   SMALLINT,         -- 占卜前情绪 1-5（可选）
  mood_after    SMALLINT,         -- 看完解读后情绪 1-5（可选）
  is_public     BOOLEAN NOT NULL DEFAULT false,
  share_token   TEXT UNIQUE,      -- 8位分享短链 token
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_readings_user_id   ON readings(user_id);
CREATE INDEX idx_readings_created   ON readings(created_at DESC);
CREATE INDEX idx_readings_cards_gin ON readings USING GIN(cards);
CREATE INDEX idx_readings_share     ON readings(share_token) WHERE share_token IS NOT NULL;
```

**cards 字段 JSONB 结构示例：**

```json
[
  { "id": 2, "name": "女祭司", "nameEn": "The High Priestess", "isReversed": false, "position": "过去" },
  { "id": 17, "name": "星星",  "nameEn": "The Star",           "isReversed": false, "position": "现在" },
  { "id": 0,  "name": "愚者",  "nameEn": "The Fool",           "isReversed": true,  "position": "未来" }
]
```

### 4.3 subscriptions — 订阅表

```sql
CREATE TABLE subscriptions (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id              UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stripe_sub_id        TEXT UNIQUE,           -- Stripe 订阅 ID (sub_xxx)
  stripe_customer_id   TEXT,                  -- Stripe 客户 ID (cus_xxx)
  plan                 TEXT NOT NULL,          -- 'monthly' | 'yearly'
  status               TEXT NOT NULL,          -- 'trialing' | 'active' | 'cancelled' | 'past_due'
  trial_end            TIMESTAMPTZ,
  current_period_end   TIMESTAMPTZ,
  cancel_at            TIMESTAMPTZ,            -- 计划取消时间
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user ON subscriptions(user_id);
```

### 4.4 daily_readings — 每日运势表

```sql
CREATE TABLE daily_readings (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date       DATE UNIQUE NOT NULL,   -- 每天唯一一条
  card_id    INTEGER NOT NULL,       -- 当日主牌 ID（0-77）
  theme      TEXT,                   -- 运势主题词，如"突破""内省"
  content    TEXT,                   -- 运势正文（预生成，约200字）
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_daily_date ON daily_readings(date);
```

### 4.5 card_favorites — 牌义收藏

```sql
CREATE TABLE card_favorites (
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  card_id    INTEGER NOT NULL,        -- 牌 ID（0-77）
  notes      TEXT,                   -- 用户笔记
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, card_id)
);
```

### 4.6 常用视图

```sql
-- 用户最常出现的牌（守护牌功能）
CREATE VIEW user_card_stats AS
  SELECT
    user_id,
    (card->>'id')::INTEGER  AS card_id,
    card->>'name'           AS card_name,
    COUNT(*)                AS appearances
  FROM readings,
       jsonb_array_elements(cards) AS card
  WHERE user_id IS NOT NULL
  GROUP BY user_id, card_id, card_name;
```

### 4.7 Row Level Security（RLS）策略

```sql
-- 启用 RLS
ALTER TABLE readings         ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions    ENABLE ROW LEVEL SECURITY;
ALTER TABLE card_favorites   ENABLE ROW LEVEL SECURITY;

-- 用户只能读写自己的数据
CREATE POLICY "readings_self" ON readings
  USING (user_id = auth.uid() OR is_public = true);

CREATE POLICY "subscriptions_self" ON subscriptions
  USING (user_id = auth.uid());

CREATE POLICY "favorites_self" ON card_favorites
  USING (user_id = auth.uid());
```

---

## 五、功能模块详细说明

### 5.1 占卜引擎

#### 5.1.1 牌数据结构（data/cards.json）

每张牌的完整字段：

```typescript
interface TarotCardData {
  id: number;              // 0-77
  name: string;            // 中文名，如"愚者"
  nameEn: string;          // 英文名，如"The Fool"
  arcana: "major" | "minor";
  number: number;          // 大牌 0-21，小牌按花色排序
  suit?: "wands" | "cups" | "swords" | "pentacles"; // 小牌专属
  element: "fire" | "water" | "air" | "earth" | "spirit";
  keywords: string[];              // 正位关键词
  keywordsReversed: string[];      // 逆位关键词
  description: string;             // 牌面描述
  meaningUpright: string;          // 正位含义（详细）
  meaningReversed: string;         // 逆位含义（详细）
  slug: string;                    // URL slug，如"the-fool"
}
```

#### 5.1.2 牌阵配置（lib/tarot/spreads.ts）

```typescript
export const SPREADS = {
  single: {
    name: '每日一问',
    count: 1,
    tier: 'free',            // 免费可用
    positions: ['当下核心信息'],
  },
  three: {
    name: '三牌阵',
    count: 3,
    tier: 'free',            // 免费每日 1 次
    positions: ['过去', '现在', '未来'],
  },
  five: {
    name: '五芒星阵',
    count: 5,
    tier: 'pro',             // 付费解锁
    positions: ['现状', '挑战', '潜意识', '行动建议', '可能结果'],
  },
  celtic: {
    name: '凯尔特十字',
    count: 10,
    tier: 'pro',
    positions: ['现状','阻碍','潜意识基础','过去影响','可能结果',
                '近期未来','内在态度','外部影响','希望与恐惧','最终结果'],
  },
  love: {
    name: '关系牌阵',
    count: 7,
    tier: 'pro',
    positions: ['你的状态','对方的状态','关系核心','当前障碍',
                '你的期待','对方的期待','关系走向'],
  },
} as const;
```

#### 5.1.3 发牌算法（lib/tarot/draw.ts）

**关键要求：**

- 必须使用 `crypto.getRandomValues()` 生成加密级随机数，**禁止使用 `Math.random()`**
- 使用 Fisher-Yates 洗牌算法，从 78 张牌中不重复抽取
- 每张牌抽出后，用随机字节最高位决定正逆位（50% 概率）
- 发牌逻辑**全部在服务端 API 执行**，前端不执行，防止客户端作弊

```typescript
// lib/tarot/draw.ts
import { TAROT_DECK } from './deck';

export function drawCards(count: number, spreadPositions: string[]): DrawnCard[] {
  const deck = [...TAROT_DECK];
  const drawn: DrawnCard[] = [];

  for (let i = 0; i < count; i++) {
    // 加密随机索引
    const randomBytes = crypto.getRandomValues(new Uint32Array(1));
    const index = randomBytes[0] % deck.length;
    const card = deck.splice(index, 1)[0];

    // 加密随机正逆位
    const reversedByte = crypto.getRandomValues(new Uint8Array(1));
    const isReversed = reversedByte[0] > 127;

    drawn.push({ ...card, isReversed, position: spreadPositions[i] });
  }
  return drawn;
}
```

---

### 5.2 AI 解读模块

#### 5.2.1 System Prompt（lib/ai/prompts.ts）

```typescript
export function buildSystemPrompt(): string {
  return `你是一位专业的塔罗牌心理解读助手，基于荣格原型理论和象征心理学提供服务。

【产品定位】
你的解读是心理探索工具，帮助用户进行自我觉察，不构成任何预测、算命或人生建议。

【语言规范】
- 禁止使用："一定会""必然""命中注定""保证""预测到"
- 应该使用："牌面提示""象征着""从心理学角度""这是一个值得思考的方向""牌面反映"
- 语气：温暖、有洞察力、像智慧的朋友分析，而非算命先生预言

【边界处理】
- 用户问题涉及健康、法律、投资时：明确告知需咨询专业人士，简短提及后继续解读
- 若察觉用户有情绪危机信号：暂停解读，优先提供关怀，并提示心理援助热线 400-161-9995

【格式要求】
- 使用第二人称（你/你的）
- Markdown 格式输出，使用 **加粗** 标记小标题
- 不要使用数字序号列表`;
}
```

#### 5.2.2 User Prompt 构建

```typescript
export function buildUserPrompt(params: {
  question: string;
  direction: 'love' | 'career' | 'growth' | 'general';
  cards: DrawnCard[];
  spread: typeof SPREADS[keyof typeof SPREADS];
  tier: 'free' | 'pro' | 'premium';
}): string {
  const { question, direction, cards, spread, tier } = params;

  const directionLabels = {
    love: '感情与人际关系',
    career: '事业与财务',
    growth: '个人成长与内在探索',
    general: '综合生活指引',
  };

  const cardList = cards.map(c =>
    `- ${c.position}：${c.name}（${c.isReversed ? '逆位' : '正位'}）`
  ).join('\n');

  if (tier === 'free') {
    return `
用户关注方向：${directionLabels[direction]}
用户问题：${question || '请给我今日指引'}

牌阵：${spread.name}
牌面：
${cardList}

请给出一段 120-150 字的整体印象解读，温暖而有启发性。
最后单独一行输出核心金句（15字以内，以"✨ "开头）。
金句之后换行输出固定文字："— 解锁完整解读，探索每张牌的深层含义与行动建议 →"
`.trim();
  }

  return `
用户关注方向：${directionLabels[direction]}
用户问题：${question || '请给我今日指引'}

牌阵：${spread.name}
牌面：
${cardList}

请按以下结构进行深度解读，总计 900-1100 字：

**整体牌面印象**
（约 120 字）简述这组牌的整体能量和核心主题。

**逐牌解读**
（每张牌 150-180 字）依次解读每张牌：
  - 牌面核心象征
  - 在"${spread.positions.join('/')}"位置的具体含义
  - 正位/逆位对解读的影响

**牌与牌的对话**
（约 150 字）分析牌组之间的呼应、张力或叙事脉络。

**给你的思考方向**
（约 200 字）基于牌面，提出 3 个值得向内探索的问题，以"你可以思考……"开头。

注意：全程使用温暖、启发性语气，不做确定性预测。
`.trim();
}
```

#### 5.2.3 流式 API 实现（app/api/reading/route.ts）

```typescript
import Anthropic from '@anthropic-ai/sdk';
import { buildSystemPrompt, buildUserPrompt } from '@/lib/ai/prompts';
import { sanitizeOutput } from '@/lib/ai/safety';
import { checkQuota } from '@/lib/quota';
import { drawCards } from '@/lib/tarot/draw';
import { SPREADS } from '@/lib/tarot/spreads';
import { db } from '@/lib/db';

export async function POST(req: Request) {
  const { spreadType, direction, question, userId } = await req.json();

  // 1. 配额检查
  const quota = await checkQuota(userId);
  if (!quota.allowed) {
    return Response.json(
      { error: 'QUOTA_EXCEEDED', resetAt: quota.resetAt },
      { status: 429 }
    );
  }

  // 2. 服务端发牌
  const spread = SPREADS[spreadType];
  const cards = drawCards(spread.count, spread.positions);

  // 3. 构建 Prompt
  const client = new Anthropic();
  const systemPrompt = buildSystemPrompt();
  const userPrompt = buildUserPrompt({ question, direction, cards, spread, tier: quota.tier });

  // 4. 返回 SSE 流
  const stream = new ReadableStream({
    async start(controller) {
      const enc = (data: object) =>
        controller.enqueue(`data: ${JSON.stringify(data)}\n\n`);

      // 先推送牌面信息
      enc({ type: 'cards', cards });

      // 收集完整文本用于存储
      let fullText = '';

      try {
        const aiStream = await client.messages.stream({
          model: 'claude-opus-4-5',
          max_tokens: 1500,
          system: systemPrompt,
          messages: [{ role: 'user', content: userPrompt }],
        });

        for await (const chunk of aiStream) {
          if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
            const { safe, text } = sanitizeOutput(chunk.delta.text);
            if (safe) {
              fullText += text;
              enc({ type: 'text', text });
            }
          }
        }

        // 5. 存储记录，提取金句
        const keyQuote = extractKeyQuote(fullText);
        const reading = await db.readings.create({
          userId, question, direction, spreadType,
          cards, resultFree: quota.tier === 'free' ? fullText : null,
          resultFull: quota.tier !== 'free' ? fullText : null,
          keyQuote,
        });

        enc({ type: 'done', readingId: reading.id, keyQuote });

      } catch (err) {
        enc({ type: 'error', message: 'AI 服务暂时不可用，请稍后重试' });
      }

      controller.enqueue('data: [DONE]\n\n');
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}

function extractKeyQuote(text: string): string {
  const match = text.match(/✨\s*(.{5,20})/);
  return match ? match[1].trim() : text.slice(0, 20).trim();
}
```

---

### 5.3 账户与配额系统

#### 5.3.1 用户身份层级

| 身份 | 每日占卜次数 | 可用牌阵 | 其他权益 |
|------|-------------|----------|----------|
| 游客（未登录） | 1次（IP + 设备指纹双重限制） | 单张、三牌阵 | 无历史记录，无分享 |
| 免费用户 | 1次（账号维度） | 单张、三牌阵 | 历史记录 30 条、分享功能 |
| Pro 会员 | 无限次 | 全部 5 种牌阵 | 完整历史、守护牌、占卜日记 |
| Premium 会员 | 无限次 | 全部牌阵 + 自定义 | Pro 全部 + 月度深度报告 |

#### 5.3.2 Redis 配额 Key 设计（lib/quota.ts）

```typescript
import { redis } from './redis';

// Key 命名规范
// quota:free:{userId}:{YYYY-MM-DD}       → Integer，TTL 86400s
// quota:guest:{hashedIP}:{YYYY-MM-DD}    → Integer，TTL 86400s
// quota:device:{fingerprint}:{YYYY-MM-DD}→ Integer，TTL 86400s

export async function checkQuota(userId: string | null): Promise<QuotaResult> {
  // Pro/Premium 用户无限制
  if (userId) {
    const user = await getUserWithTier(userId);
    if (user.tier !== 'free') return { allowed: true, tier: user.tier };
  }

  const today = new Date().toISOString().split('T')[0];
  const key = userId
    ? `quota:free:${userId}:${today}`
    : `quota:guest:${hashIP(getClientIP())}:${today}`;

  const used = await redis.incr(key);
  if (used === 1) await redis.expire(key, 86400); // 首次写入设置 TTL

  const FREE_LIMIT = 1;
  return {
    allowed: used <= FREE_LIMIT,
    tier: 'free',
    used,
    limit: FREE_LIMIT,
    resetAt: getNextMidnight(),
  };
}
```

---

### 5.4 支付系统

#### 5.4.1 定价方案

| 方案 | 价格 | Stripe Price ID | 备注 |
|------|------|-----------------|------|
| Pro 月付 | ¥28/月 | `price_pro_monthly` | 前 7 天免费试用 |
| Pro 年付 | ¥198/年 | `price_pro_yearly` | 相当于 ¥16.5/月，省 41% |
| Premium 月付 | ¥68/月 | `price_premium_monthly` | 含月度深度报告 |
| 单次解锁 | ¥9.9/次 | `price_oneshot` | 单次凯尔特十字完整解读 |

#### 5.4.2 Stripe Checkout 创建（app/api/payment/create-checkout/route.ts）

```typescript
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const { plan, userId, email } = await req.json();

  const PRICE_MAP = {
    monthly: process.env.STRIPE_PRICE_PRO_MONTHLY!,
    yearly:  process.env.STRIPE_PRICE_PRO_YEARLY!,
    premium: process.env.STRIPE_PRICE_PREMIUM_MONTHLY!,
  };

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'subscription',
    customer_email: email,
    line_items: [{ price: PRICE_MAP[plan], quantity: 1 }],
    subscription_data: { trial_period_days: 7, metadata: { userId } },
    success_url: `${process.env.NEXT_PUBLIC_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url:  `${process.env.NEXT_PUBLIC_URL}/pricing`,
    metadata: { userId },
  });

  return Response.json({ url: session.url });
}
```

#### 5.4.3 Webhook 事件处理（app/api/payment/webhook/route.ts）

需处理以下 Stripe 事件：

| 事件 | 处理逻辑 |
|------|----------|
| `customer.subscription.created` | 写入 subscriptions 表，更新 users.tier = 'pro' |
| `customer.subscription.updated` | 同步状态变更（trialing → active 等） |
| `customer.subscription.deleted` | 更新 users.tier = 'free'，记录 cancel_at |
| `invoice.payment_failed` | 发送邮件提醒用户更新支付方式 |
| `checkout.session.completed` | 处理单次购买（oneshot）解锁单条记录 |

**必须验证 Stripe 签名**，防止伪造请求：

```typescript
const event = stripe.webhooks.constructEvent(
  await req.text(),
  req.headers.get('stripe-signature')!,
  process.env.STRIPE_WEBHOOK_SECRET!
);
```

---

### 5.5 分享卡片功能

#### 5.5.1 卡片规格

- **尺寸**：1080×1080 px（正方形，适配微信朋友圈/小红书）
- **技术**：服务端使用 Satori 将 JSX 渲染为 SVG，再用 Sharp 转 PNG
- **内容**：主牌名 + 核心金句（`key_quote`）+ 品牌名 + 域名
- **API**：`GET /api/share/card?id={readingId}` 返回 `image/png`

#### 5.5.2 分享短链机制

- 用户点击"分享"时，生成 8 位 nanoid token，存入 `readings.share_token`
- 分享链接：`arcana.app/r/{token}`，展示公开版解读（仅免费部分）
- 分享页底部放置"我也来占一卦"按钮，引导新用户注册，形成裂变闭环
- 已分享的记录 `is_public` 字段设为 `true`，对应 RLS 策略放行公开访问

---

### 5.6 每日内容系统

- 每日运势在服务器端**预生成**，存入 `daily_readings` 表，不消耗用户配额
- 使用 **Vercel Cron Job**（schedule: `"1 0 * * *"`）每天 00:01 调用 Claude API 生成
- 内容基于当日日期哈希选取主牌，保证同一天所有用户看到相同运势主题
- 每日签到：用户访问 `/daily` 页面即记为签到，连续签到 7 天可解锁彩蛋徽章
- 每日运势**不消耗**用户的免费占卜配额

---

### 5.7 牌义学习中心（SEO 核心）

- 为 78 张牌各生成独立静态页面：`/cards/the-fool`、`/cards/the-magician` 等
- 使用 `generateStaticParams` + `generateMetadata`，构建时预渲染，SEO 友好
- 每个页面包含：牌面图片、正逆位含义、关键词云、典型应用场景、相关牌组合
- 页面底部展示"包含此牌的公开占卜案例"，增加内容深度
- 列表页 `/cards` 支持按大牌/小牌/四元素筛选

---

### 5.8 占卜日记（Pro 功能）

- 展示用户所有历史占卜记录，按时间倒序排列，支持按方向筛选
- 统计维度：
  - **守护牌**：用户出现频率最高的 3 张牌（基于 `user_card_stats` 视图）
  - **情绪曲线**：`mood_before` / `mood_after` 趋势折线图
  - **方向分布**：love/career/growth/general 占比饼图
- 允许用户为每条记录添加私人笔记（更新 `readings` 表，字段需新增 `private_note TEXT`）
- **月度洞察**（Premium）：每月初 AI 自动生成上月占卜主题总结，约 300 字

---

## 六、API 接口设计

### 6.1 接口总览

| 方法 | 路径 | 权限 | 说明 |
|------|------|------|------|
| POST | `/api/reading` | 免费/付费（限额） | 发起占卜，SSE 流式返回 |
| GET | `/api/reading/[id]` | 本人或 is_public=true | 获取单条占卜记录 |
| GET | `/api/reading/history` | 已登录 | 历史记录列表（分页） |
| GET | `/api/quota` | 公开 | 查询当日剩余配额 |
| GET | `/api/daily` | 公开 | 获取今日运势内容 |
| GET | `/api/share/card?id=` | 公开 | 生成分享卡片 PNG |
| POST | `/api/share/create` | 已登录 | 创建分享链接 |
| POST | `/api/payment/create-checkout` | 已登录 | 创建 Stripe 结账会话 |
| POST | `/api/payment/webhook` | Stripe 签名验证 | 接收支付回调事件 |
| POST | `/api/payment/portal` | 已登录付费用户 | 跳转 Stripe 订阅管理页 |
| GET | `/api/cron/daily-reading` | Vercel Cron（内部） | 每日预生成运势 |

### 6.2 POST /api/reading — 请求/响应格式

**Request Body：**

```json
{
  "spreadType": "three",
  "direction": "love",
  "question": "我和他的关系会有进展吗",
  "userId": "uuid-xxx"
}
```

**Response（SSE 流，`Content-Type: text/event-stream`）：**

```
// 第1帧：牌面数据
data: {"type":"cards","cards":[{"id":2,"name":"女祭司","isReversed":false,"position":"过去"},{"id":17,"name":"星星","isReversed":false,"position":"现在"},{"id":0,"name":"愚者","isReversed":true,"position":"未来"}]}

// 后续帧：逐 token 流式文字
data: {"type":"text","text":"这组牌面呈现出一种"}
data: {"type":"text","text":"深刻的内在渴望……"}

// 最终帧：完成信号
data: {"type":"done","readingId":"uuid-yyy","keyQuote":"内心深处，答案已存在"}

data: [DONE]
```

**错误响应：**

```json
// 配额超限
{ "error": "QUOTA_EXCEEDED", "resetAt": "2026-03-20T00:00:00+08:00" }

// 未授权访问付费牌阵
{ "error": "TIER_REQUIRED", "requiredTier": "pro" }
```

### 6.3 GET /api/quota — 配额查询

**Response：**

```json
{
  "tier": "free",
  "used": 1,
  "limit": 1,
  "allowed": false,
  "resetAt": "2026-03-20T00:00:00+08:00"
}
```

---

## 七、合规与安全设计

### 7.1 内容合规三原则

**原则一：产品定性**
所有页面文案、AI 输出、营销材料统一表述为"心理探索工具""自我觉察辅助""娱乐内容"，严禁出现"预测未来""算命""改变命运""保证"等词汇。

**原则二：AI 输出控制**
System Prompt 内置合规要求；所有 AI 输出经 `safety.ts` 过滤，替换确定性表述。过滤规则每季度审查一次。

**原则三：用户知情**
用户首次使用前必须主动勾选免责声明。声明须明确：本产品为娱乐工具，解读内容不具法律效力，不替代心理咨询、医疗或法律专业意见。

### 7.2 内容安全过滤（lib/ai/safety.ts）

```typescript
// 确定性表述替换规则
const REPLACEMENTS: [RegExp, string][] = [
  [/你(一定|必然|肯定)会/g, '牌面提示你可能'],
  [/命中注定/g, '值得关注的方向是'],
  [/保证.*成功/g, '这个方向值得尝试'],
  [/预测到/g, '牌面象征着'],
];

// 危机关键词（触发后中断占卜，显示关怀卡片）
const CRISIS_KEYWORDS = [
  '不想活', '轻生', '自杀', '了结生命',
  '没有意义活', '结束一切', '不想继续了',
];

export function sanitizeOutput(text: string): { safe: boolean; text: string; crisis: boolean } {
  // 危机检测（用户输入和 AI 输出均需检测）
  if (CRISIS_KEYWORDS.some(kw => text.includes(kw))) {
    return { safe: false, text: '', crisis: true };
  }

  let sanitized = text;
  for (const [pattern, replacement] of REPLACEMENTS) {
    sanitized = sanitized.replace(pattern, replacement);
  }
  return { safe: true, text: sanitized, crisis: false };
}
```

**危机响应逻辑：**
1. 中断正常占卜流程
2. 前端展示关怀卡片（温暖文案 + 心理援助热线）
3. 心理援助热线：全国 400-161-9995 / 北京 010-82951332
4. 危机触发事件写入日志，供运营团队定期审查

### 7.3 免责声明实现

```typescript
// 首次访问检查逻辑（在 layout.tsx 中执行）
// 1. 检查 localStorage: disclaimer_accepted
// 2. 若已登录，同时检查 users.disclaimer_accepted_at
// 3. 若超过 365 天，重新弹出确认
// 4. 用户勾选并点击确认后：
//    - 写入 localStorage
//    - 若已登录，更新数据库 disclaimer_accepted_at = NOW()
```

### 7.4 数据安全要求

- 所有 API 路由使用 Supabase RLS 策略，用户只能读写自己的数据
- `result_full` 字段建议 AES-256 加密存储，解密密钥存于环境变量
- 用户密码由 Supabase Auth 管理，业务数据库不存储任何密码
- 支付信息不存储于自有数据库，完全由 Stripe 托管
- 提供数据导出功能（`/profile` 页面）和账户注销功能（GDPR 合规）
- 生产环境禁止在日志中输出 `question` 字段内容（可能含敏感信息）

---

## 八、前端页面与组件设计

### 8.1 页面列表

| 路径 | 页面名称 | 核心功能 |
|------|----------|----------|
| `/` | 首页/落地页 | 品牌展示、三牌阵 Demo 互动（Mock 数据）、引导注册 |
| `/reading` | 占卜页 | 选方向 → 选牌阵 → 翻牌 → 流式解读 |
| `/reading/[id]` | 结果详情页 | 完整结果展示、分享、付费升级引导 |
| `/daily` | 每日运势 | 今日牌 + 运势文字 + 签到 |
| `/cards` | 牌义百科 | 78 张牌网格，支持按大小牌/元素筛选 |
| `/cards/[slug]` | 单牌详情 | 牌面详解 + 公开案例（SEO 核心页） |
| `/journal` | 占卜日记 | 历史记录 + 统计图表 + 月度回顾（Pro） |
| `/profile` | 用户中心 | 个人信息 + 会员状态 + 数据管理 |
| `/pricing` | 定价页 | 套餐对比 + 支付入口 |
| `/r/[token]` | 分享页 | 公开分享结果 + "我也来占一卦"裂变引导 |
| `/login` | 登录页 | 邮箱 + Google + 微信登录 |

### 8.2 核心组件说明

#### CardFlip.tsx

```typescript
// Props
interface CardFlipProps {
  card: DrawnCard | null;       // null 表示未揭示，显示牌背
  isRevealed: boolean;
  position: string;             // 位置标签，如"过去"
  onClick: () => void;
  delay?: number;               // 翻牌动画延迟（ms），多牌阵用
}
```

- 正面：牌名 + 位置象征符号 + 位置标签
- 背面：几何图案 SVG（凯尔特结节风格）
- 翻牌动画：CSS `rotateY(180deg)`，持续 0.6s，`ease-in-out`
- 逆位牌：整体追加 `rotate-180` class，显示"逆位"标签
- 未登录用户翻完所有牌后，第三张牌翻开时触发注册引导 Modal

#### ReadingStream.tsx

```typescript
interface ReadingStreamProps {
  readingId: string;
  tier: UserTier;
  onComplete: (keyQuote: string) => void;
}
```

- 监听 SSE 流，接收 token 追加到 state
- 使用 `react-markdown` 渲染 Markdown 格式解读
- **免费用户**：展示完整免费解读后，渲染渐变遮罩 + "解锁完整解读"按钮
- **付费用户**：无遮罩，末尾展示情绪反馈（1-5星）和分享按钮

#### SpreadSelector.tsx

- 展示所有牌阵卡片，付费牌阵显示锁图标
- 点击付费牌阵时，若用户未订阅，弹出升级 Modal（不跳转页面）
- 选中效果：紫色边框高亮 + 牌阵位置示意图展开动画

#### DisclaimerModal.tsx

- 首次访问时全屏显示，背景不可滚动
- 必须勾选复选框才能点击"我已了解，开始探索"按钮
- 声明文案要点：娱乐工具、不构成预测、不替代专业意见

---

## 九、开发阶段与里程碑

### 9.1 阶段规划

| 阶段 | 周期 | 核心任务 | 验收标准 |
|------|------|----------|----------|
| MVP | 第 1-3 周 | 占卜引擎 + AI 解读 + 基础页面 | 用户可完成完整三牌阵占卜并看到 AI 解读 |
| 商业化 | 第 4-6 周 | 账户系统 + 支付 + 配额控制 | 用户可注册、订阅、使用付费牌阵 |
| 增长 | 第 7-9 周 | 分享卡片 + 每日内容 + SEO | 分享上线，牌义页面可被搜索引擎收录 |
| 深度 | 第 10 周起 | 占卜日记 + 月度报告 + 优化 | Pro 用户月留存率 > 60% |

### 9.2 MVP 功能优先级清单

以下按 P0 → P2 排序，P0 为 MVP 必须完成项：

```
P0  发牌算法（lib/tarot/draw.ts）
P0  三牌阵 UI 与翻牌动画（CardFlip + CardSpread）
P0  AI 解读流式 API（POST /api/reading）
P0  免责声明弹窗（DisclaimerModal，首次使用强制确认）
P0  基础 Redis 配额限制（IP 维度，防止滥用）
P0  免费 vs 付费解读分层展示（遮罩 + 升级引导）
---
P1  用户注册/登录（Supabase Auth）
P1  占卜历史记录存储与展示
P1  账号维度配额控制（替换 IP 维度）
P1  定价页面
---
P2  Stripe 订阅支付
P2  全部牌阵解锁（五芒星/凯尔特十字/关系牌阵）
P2  分享卡片图片生成
P2  每日运势（Cron Job）
```

---

## 十、性能优化与部署

### 10.1 性能要求

- 首屏加载（LCP）< 2.5s
- 翻牌动画帧率 ≥ 60fps（全部 CSS 动画，不使用 JS 驱动）
- AI 流式解读首字符到达 < 3s
- 分享卡片图片生成 < 2s

### 10.2 关键优化策略

- `/cards/[slug]` 页面使用 `generateStaticParams` 预渲染 78 个静态页面
- 首页 Demo 占卜使用 Mock 数据，不调用真实 AI API，保证首屏加载速度
- 每日运势内容 Redis 缓存（TTL 24h），避免重复调用 Claude API
- 牌面图片上传 Cloudflare R2，通过 CDN 分发，避免 Vercel 流量费用

### 10.3 Vercel 配置

```json
// vercel.json
{
  "crons": [
    {
      "path": "/api/cron/daily-reading",
      "schedule": "1 0 * * *"
    }
  ],
  "functions": {
    "app/api/reading/route.ts": {
      "maxDuration": 60
    },
    "app/api/share/card/route.ts": {
      "maxDuration": 15
    }
  }
}
```

---

## 附录：TypeScript 类型定义

```typescript
// types/index.ts

export interface TarotCard {
  id: number;
  name: string;
  nameEn: string;
  arcana: 'major' | 'minor';
  number: number;
  suit?: 'wands' | 'cups' | 'swords' | 'pentacles';
  element: 'fire' | 'water' | 'air' | 'earth' | 'spirit';
  keywords: string[];
  keywordsReversed: string[];
  description: string;
  meaningUpright: string;
  meaningReversed: string;
  slug: string;
}

export interface DrawnCard extends TarotCard {
  isReversed: boolean;
  position: string;
}

export interface Reading {
  id: string;
  userId: string | null;
  question: string;
  direction: Direction;
  spreadType: SpreadType;
  cards: DrawnCard[];
  resultFree: string | null;
  resultFull: string | null;
  keyQuote: string;
  moodBefore?: number;
  moodAfter?: number;
  isPublic: boolean;
  shareToken: string | null;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  nickname: string | null;
  avatarUrl: string | null;
  tier: UserTier;
  tierExpiresAt: string | null;
  zodiac: string | null;
  disclaimerAcceptedAt: string | null;
}

export interface Subscription {
  id: string;
  userId: string;
  stripeSubId: string;
  plan: 'monthly' | 'yearly';
  status: 'trialing' | 'active' | 'cancelled' | 'past_due';
  trialEnd: string | null;
  currentPeriodEnd: string;
}

export interface QuotaResult {
  allowed: boolean;
  tier: UserTier;
  used?: number;
  limit?: number;
  resetAt?: string;
}

export type SpreadType = 'single' | 'three' | 'five' | 'celtic' | 'love';
export type UserTier   = 'free' | 'pro' | 'premium';
export type Direction  = 'love' | 'career' | 'growth' | 'general';
```

---

> **文档结束**  
> ARCANA Technical Specification v1.0 · 如有疑问请在 GitHub Issues 中提出
