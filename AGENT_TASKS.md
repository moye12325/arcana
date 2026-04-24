# ARCANA AI Agent 开发任务清单 🌙

> 本文档用于指导 AI Agent 分阶段实现 ARCANA 项目  
> **执行模式**: 每个任务可由独立 subagent 完成，任务间有明确依赖关系

---

## 📌 任务执行规范

### Agent 执行格式
每个任务包含：
- **任务 ID**: 唯一标识（如 `P0-001`）
- **任务名称**: 简明描述
- **阶段**: 所属开发阶段
- **前置依赖**: 必须先完成的任务 ID
- **输入文件**: 需要读取的文件
- **输出文件**: 需要创建/修改的文件
- **验收标准**: 完成判断标准
- **执行指令**: 给 AI Agent 的具体指令

### 执行顺序
```
Phase 0 → Phase 1 → Phase 2 → Phase 3 → Phase 4
         ↓           ↓           ↓
      可演示 MVP    可商业化     可增长
```

---

# 🔧 Phase 0: 项目初始化（第 1 天）

## 任务 P0-001: 创建 Next.js 14 项目结构

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 0 |
| **前置依赖** | 无 |
| **预计工时** | 30min |
| **优先级** | P0 |

**输入**: 无  
**输出**: 
- `arcana/package.json`
- `arcana/next.config.js`
- `arcana/tsconfig.json`
- `arcana/tailwind.config.js`
- `arcana/postcss.config.js`
- `arcana/app/` 目录结构

**验收标准**:
- [ ] Next.js 14 项目可正常启动 (`npm run dev`)
- [ ] TypeScript 配置正确
- [ ] Tailwind CSS 正常加载

**执行指令**:
```
创建 Next.js 14 项目，使用 App Router，配置 TypeScript 和 Tailwind CSS。
要求：
1. 使用 create-next-app@latest 创建项目
2. 启用 App Router (--app)
3. 配置 TypeScript (--typescript)
4. 配置 Tailwind CSS (--tailwind)
5. 项目根目录为 /home/ubuntu/.openclaw/workspace/projects/arcana
```

---

## 任务 P0-002: 安装核心依赖

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 0 |
| **前置依赖** | P0-001 |
| **预计工时** | 30min |
| **优先级** | P0 |

**输入**: `package.json`  
**输出**: `node_modules/`, `package-lock.json`

**验收标准**:
- [ ] 所有依赖安装成功
- [ ] 无版本冲突警告

**执行指令**:
```
安装以下依赖包：

生产依赖：
- framer-motion (动画)
- zustand (状态管理)
- @tanstack/react-query (数据获取)
- @anthropic-ai/sdk (Claude API)
- @supabase/supabase-js (数据库客户端)
- @upstash/redis (Redis 客户端)
- satori (图片生成)
- sharp (图片处理)

开发依赖：
- @types/node
- @types/react
- @types/react-dom
- typescript
- tailwindcss
- postcss
- autoprefixer

使用 npm install 安装，确保无版本冲突。
```

---

## 任务 P0-003: 配置环境变量模板

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 0 |
| **前置依赖** | 无 |
| **预计工时** | 30min |
| **优先级** | P0 |

**输入**: 无  
**输出**: `.env.example`

**验收标准**:
- [ ] 包含所有必需环境变量
- [ ] 每个变量有注释说明用途
- [ ] 敏感信息使用占位符

**执行指令**:
```
创建 .env.example 文件，包含以下环境变量模板：

# AI
ANTHROPIC_API_KEY=sk-ant-...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Redis (Upstash)
UPSTASH_REDIS_REST_URL=https://xxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=eyJ...

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...

# App
NEXT_PUBLIC_URL=http://localhost:3000

每个变量添加注释说明用途和获取方式。
```

---

## 任务 P0-004: 创建基础目录结构

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 0 |
| **前置依赖** | P0-001 |
| **预计工时** | 30min |
| **优先级** | P0 |

**输入**: 现有 `arcana/` 目录  
**输出**: 完整的目录结构

**验收标准**:
- [ ] 所有目录创建完成
- [ ] 每个目录包含 `.gitkeep` 文件

**执行指令**:
```
创建以下目录结构（使用 mkdir -p）：

arcana/
├── app/
│   ├── (main)/
│   │   ├── reading/
│   │   ├── daily/
│   │   ├── cards/
│   │   ├── journal/
│   │   ├── profile/
│   │   └── pricing/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   └── api/
│       ├── reading/
│       ├── quota/
│       ├── daily/
│       ├── share/
│       └── payment/
├── components/
│   ├── tarot/
│   ├── ui/
│   ├── layout/
│   └── share/
├── lib/
│   ├── tarot/
│   ├── ai/
│   └── (根文件：db.ts, redis.ts, stripe.ts, quota.ts)
├── data/
├── types/
└── public/
    └── images/

每个目录创建 .gitkeep 文件保持目录结构。
```

---

## 任务 P0-005: 配置 TypeScript 类型定义

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 0 |
| **前置依赖** | 无 |
| **预计工时** | 1h |
| **优先级** | P0 |

**输入**: `docs/ARCANA_开发说明书.md` (附录类型定义)  
**输出**: `types/index.ts`

**验收标准**:
- [ ] 所有类型定义完整
- [ ] TypeScript 编译无错误
- [ ] 类型命名与文档一致

**执行指令**:
```
根据开发说明书附录，创建 types/index.ts，包含以下类型定义：

1. TarotCard - 塔罗牌基础类型
2. DrawnCard - 抽取的牌（含正逆位和位置）
3. Reading - 占卜记录
4. User - 用户信息
5. Subscription - 订阅信息
6. QuotaResult - 配额检查结果
7. SpreadType - 牌阵类型 ('single' | 'three' | 'five' | 'celtic' | 'love')
8. UserTier - 用户层级 ('free' | 'pro' | 'premium')
9. Direction - 占卜方向 ('love' | 'career' | 'growth' | 'general')

参考 docs/ARCANA_开发说明书.md 附录的 TypeScript 类型定义。
```

---

## 任务 P0-006: 配置 Supabase 客户端

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 0 |
| **前置依赖** | P0-003 |
| **预计工时** | 1h |
| **优先级** | P0 |

**输入**: `.env.example`  
**输出**: `lib/db.ts`

**验收标准**:
- [ ] 客户端初始化正确
- [ ] 环境变量读取正确
- [ ] 导出类型安全的客户端实例

**执行指令**:
```
创建 lib/db.ts，配置 Supabase 客户端：

1. 从环境变量读取 SUPABASE_URL 和 SUPABASE_ANON_KEY
2. 创建 createClient 实例
3. 导出类型安全的客户端
4. 添加错误处理

参考开发说明书 2.2 节和 4.1 节数据库设计。
```

---

## 任务 P0-007: 配置 Redis (Upstash) 客户端

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 0 |
| **前置依赖** | P0-003 |
| **预计工时** | 30min |
| **优先级** | P0 |

**输入**: `.env.example`  
**输出**: `lib/redis.ts`

**验收标准**:
- [ ] Redis 客户端初始化正确
- [ ] 支持 incr/expire/get 操作
- [ ] 类型安全

**执行指令**:
```
创建 lib/redis.ts，配置 Upstash Redis 客户端：

1. 从环境变量读取 UPSTASH_REDIS_REST_URL 和 UPSTASH_REDIS_REST_TOKEN
2. 创建 Redis 实例
3. 导出客户端

使用 @upstash/redis 包。
```

---

# 🎯 Phase 1: MVP 核心功能（第 2-5 天）

## 任务 P1-001: 整理 78 张牌数据

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | P0-004 |
| **预计工时** | 2h |
| **优先级** | P0 |

**输入**: `docs/arcana-demo.html` (如有牌数据)  
**输出**: `data/cards.json`

**验收标准**:
- [ ] 78 张牌数据完整（0-77）
- [ ] 每张牌包含所有必需字段
- [ ] JSON 格式正确

**执行指令**:
```
创建 data/cards.json，包含 78 张塔罗牌完整数据。

每张牌字段：
- id: number (0-77)
- name: string (中文名)
- nameEn: string (英文名)
- arcana: "major" | "minor"
- number: number
- suit?: "wands" | "cups" | "swords" | "pentacles"
- element: "fire" | "water" | "air" | "earth" | "spirit"
- keywords: string[]
- keywordsReversed: string[]
- description: string
- meaningUpright: string
- meaningReversed: string
- slug: string

大牌 22 张 (0-21)，小牌 56 张 (22-77)。
参考 docs/ARCANA_开发说明书.md 5.1.1 节。
```

---

## 任务 P1-002: 实现牌数据加载模块

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | P1-001 |
| **预计工时** | 30min |
| **优先级** | P0 |

**输入**: `data/cards.json`  
**输出**: `lib/tarot/deck.ts`

**验收标准**:
- [ ] 导出 TAROT_DECK 常量
- [ ] 类型正确
- [ ] 支持按 ID/名称/Slug 查找

**执行指令**:
```
创建 lib/tarot/deck.ts：

1. 导入 data/cards.json
2. 导出 TAROT_DECK 常量（只读数组）
3. 实现辅助函数：
   - getCardById(id: number): TarotCard | undefined
   - getCardBySlug(slug: string): TarotCard | undefined
```

---

## 任务 P1-003: 定义牌阵配置

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | 无 |
| **预计工时** | 30min |
| **优先级** | P0 |

**输入**: 开发说明书 5.1.2 节  
**输出**: `lib/tarot/spreads.ts`

**验收标准**:
- [ ] 5 种牌阵定义完整
- [ ] 每种牌阵包含位置信息
- [ ] 免费/付费标识正确

**执行指令**:
```
创建 lib/tarot/spreads.ts，定义以下牌阵：

1. single (每日一问) - 1 张牌 - free
   positions: ['当下核心信息']

2. three (三牌阵) - 3 张牌 - free
   positions: ['过去', '现在', '未来']

3. five (五芒星阵) - 5 张牌 - pro
   positions: ['现状', '挑战', '潜意识', '行动建议', '可能结果']

4. celtic (凯尔特十字) - 10 张牌 - pro
   positions: ['现状','阻碍','潜意识基础','过去影响','可能结果',
               '近期未来','内在态度','外部影响','希望与恐惧','最终结果']

5. love (关系牌阵) - 7 张牌 - pro
   positions: ['你的状态','对方的状态','关系核心','当前障碍',
               '你的期待','对方的期待','关系走向']

导出 SPREADS 常量对象。
```

---

## 任务 P1-004: 实现发牌算法

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | P1-002, P1-003 |
| **预计工时** | 1h |
| **优先级** | P0 |

**输入**: `lib/tarot/deck.ts`, `lib/tarot/spreads.ts`  
**输出**: `lib/tarot/draw.ts`

**验收标准**:
- [ ] 使用加密级随机数 (crypto.getRandomValues)
- [ ] Fisher-Yates 洗牌算法
- [ ] 正逆位 50% 概率
- [ ] 返回 DrawnCard[] 数组

**执行指令**:
```
创建 lib/tarot/draw.ts，实现发牌算法：

关键要求：
1. 使用 crypto.getRandomValues() 生成加密随机数
2. 禁止使用 Math.random()
3. Fisher-Yates 洗牌算法
4. 每张牌随机决定正逆位（最高位判断）
5. 在服务端执行

函数签名：
export function drawCards(count: number, spreadPositions: string[]): DrawnCard[]
```

---

## 任务 P1-005: 实现 System Prompt 构建

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | 无 |
| **预计工时** | 1h |
| **优先级** | P0 |

**输入**: 开发说明书 5.2.1 节  
**输出**: `lib/ai/prompts.ts`

**验收标准**:
- [ ] System Prompt 包含合规定性
- [ ] User Prompt 根据免费/付费分层
- [ ] 金句提取格式正确

**执行指令**:
```
创建 lib/ai/prompts.ts，实现：

1. buildSystemPrompt(): string
   - 心理探索工具定位
   - 语言规范（禁止"预测""算命"等）
   - 边界处理（健康/法律/投资问题）
   - 格式要求

2. buildUserPrompt(params): string
   - 根据 tier 参数生成分层 Prompt
   - 免费用户：120-150 字 + 金句
   - 付费用户：900-1100 字，结构化输出

参考开发说明书 5.2.1 和 5.2.2 节。
```

---

## 任务 P1-006: 实现内容安全过滤

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | P1-005 |
| **预计工时** | 1h |
| **优先级** | P0 |

**输入**: 开发说明书 7.2 节  
**输出**: `lib/ai/safety.ts`

**验收标准**:
- [ ] 确定性表述替换规则完整
- [ ] 危机关键词检测正常
- [ ] 返回类型正确

**执行指令**:
```
创建 lib/ai/safety.ts，实现：

1. 确定性表述替换规则（REPLACEMENTS 数组）：
   - "一定会" → "牌面提示你可能"
   - "命中注定" → "值得关注的方向是"
   - "保证成功" → "这个方向值得尝试"
   - "预测到" → "牌面象征着"

2. 危机关键词检测（CRISIS_KEYWORDS 数组）：
   - '不想活', '轻生', '自杀', '了结生命' 等

3. sanitizeOutput(text): { safe, text, crisis }
   - 检测危机关键词，返回 crisis: true
   - 替换确定性表述
   - 返回处理后的文本

参考开发说明书 7.2 节。
```

---

## 任务 P1-007: 实现配额检查模块

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | P0-007 |
| **预计工时** | 1h |
| **优先级** | P0 |

**输入**: `lib/redis.ts`  
**输出**: `lib/quota.ts`

**验收标准**:
- [ ] Redis Key 命名规范
- [ ] TTL 24 小时自动重置
- [ ] 返回 QuotaResult 类型

**执行指令**:
```
创建 lib/quota.ts，实现配额检查：

Key 命名规范：
- quota:free:{userId}:{YYYY-MM-DD}
- quota:guest:{hashedIP}:{YYYY-MM-DD}

函数：
export async function checkQuota(userId: string | null): Promise<QuotaResult>

逻辑：
1. Pro/Premium 用户直接返回 allowed: true
2. 免费用户/游客：Redis incr 计数
3. 首次写入设置 TTL 86400s
4. 返回配额结果

参考开发说明书 5.3.2 节。
```

---

## 任务 P1-008: 实现占卜 API (SSE 流式)

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | P1-004, P1-005, P1-006, P1-007 |
| **预计工时** | 3h |
| **优先级** | P0 |

**输入**: 所有前置任务输出  
**输出**: `app/api/reading/route.ts`

**验收标准**:
- [ ] SSE 流式响应正确
- [ ] 牌面数据先推送
- [ ] AI 文本逐 token 流式
- [ ] 完成信号包含 readingId 和 keyQuote

**执行指令**:
```
创建 app/api/reading/route.ts，实现占卜 API：

请求处理流程：
1. 解析请求体 (spreadType, direction, question, userId)
2. 配额检查 (checkQuota)
3. 服务端发牌 (drawCards)
4. 构建 Prompt (buildSystemPrompt + buildUserPrompt)
5. 调用 Claude API 流式输出
6. 内容安全过滤 (sanitizeOutput)
7. 存储占卜记录
8. 返回 SSE 流

SSE 帧格式：
- { type: 'cards', cards: DrawnCard[] }
- { type: 'text', text: string }
- { type: 'done', readingId, keyQuote }
- data: [DONE]

响应头：
- Content-Type: text/event-stream
- Cache-Control: no-cache
- Connection: keep-alive

参考开发说明书 5.2.3 节。
```

---

## 任务 P1-009: 实现翻牌动画组件

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | P0-004 |
| **预计工时** | 3h |
| **优先级** | P0 |

**输入**: 开发说明书 8.2 节  
**输出**: `components/tarot/CardFlip.tsx`

**验收标准**:
- [ ] CSS 翻牌动画流畅 (60fps)
- [ ] 牌背图案为凯尔特结节风格
- [ ] 逆位牌正确显示
- [ ] 支持动画延迟

**执行指令**:
```
创建 components/tarot/CardFlip.tsx：

Props:
- card: DrawnCard | null (null 表示未揭示)
- isRevealed: boolean
- position: string (位置标签)
- onClick: () => void
- delay?: number (动画延迟 ms)

实现：
1. 牌背：凯尔特结节风格 SVG 图案
2. 翻牌动画：CSS rotateY(180deg)，0.6s，ease-in-out
3. 逆位牌：追加 rotate-180 class
4. 未揭示时显示牌背
5. 揭示后显示牌面（牌名 + 位置标签）

使用 Framer Motion 或纯 CSS 实现。
```

---

## 任务 P1-010: 实现牌阵展示组件

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | P1-009 |
| **预计工时** | 2h |
| **优先级** | P0 |

**输入**: `components/tarot/CardFlip.tsx`  
**输出**: `components/tarot/CardSpread.tsx`

**验收标准**:
- [ ] 支持多种牌阵布局
- [ ] 位置标签清晰显示
- [ ] 响应式适配移动端

**执行指令**:
```
创建 components/tarot/CardSpread.tsx：

Props:
- cards: DrawnCard[]
- revealed: boolean[] (每张牌是否揭示)
- onCardClick: (index: number) => void
- spreadType: SpreadType

实现：
1. 根据 spreadType 渲染对应数量牌位
2. 每个牌位包含 CardFlip 组件
3. 位置标签显示在牌下方
4. 响应式布局（移动端单列，PC 多列）
5. 支持点击翻牌
```

---

## 任务 P1-011: 实现牌阵选择器组件

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | P1-003 |
| **预计工时** | 2h |
| **优先级** | P0 |

**输入**: `lib/tarot/spreads.ts`  
**输出**: `components/tarot/SpreadSelector.tsx`

**验收标准**:
- [ ] 展示所有 5 种牌阵
- [ ] 付费牌阵显示锁图标
- [ ] 选中效果明显

**执行指令**:
```
创建 components/tarot/SpreadSelector.tsx：

Props:
- selectedSpread: SpreadType | null
- userTier: UserTier
- onSelect: (spreadType: SpreadType) => void

实现：
1. 网格展示 5 种牌阵卡片
2. 每张卡片显示：名称、牌数、位置列表
3. 付费牌阵（tier !== 'free'）显示锁图标
4. 选中效果：紫色边框高亮 + 位置示意图展开
5. 点击付费牌阵时，若用户未订阅，触发升级事件
```

---

## 任务 P1-012: 实现流式解读展示组件

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | P1-008, P1-009 |
| **预计工时** | 2h |
| **优先级** | P0 |

**输入**: `app/api/reading/route.ts`  
**输出**: `components/tarot/ReadingStream.tsx`

**验收标准**:
- [ ] SSE 流接收正常
- [ ] Markdown 渲染正确
- [ ] 免费用户遮罩显示正确

**执行指令**:
```
创建 components/tarot/ReadingStream.tsx：

Props:
- readingId: string
- tier: UserTier
- onComplete: (keyQuote: string) => void

实现：
1. 使用 EventSource 或 fetch 接收 SSE 流
2. 监听帧类型：cards/text/done/error
3. 使用 react-markdown 渲染解读文本
4. 免费用户：展示完整免费解读后，渲染渐变遮罩 + "解锁完整解读"按钮
5. 付费用户：无遮罩，显示完整内容
6. 完成时调用 onComplete(keyQuote)
```

---

## 任务 P1-013: 实现免责声明弹窗

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | 无 |
| **预计工时** | 1h |
| **优先级** | P0 |

**输入**: 开发说明书 7.3 节  
**输出**: `components/DisclaimerModal.tsx`

**验收标准**:
- [ ] 首次访问强制显示
- [ ] 必须勾选复选框才能确认
- [ ] 确认后写入 localStorage

**执行指令**:
```
创建 components/DisclaimerModal.tsx：

Props:
- isOpen: boolean
- onAccept: () => void

实现：
1. 全屏 Modal，背景不可滚动
2. 声明文案：
   - 本产品为娱乐工具
   - 不构成预测、算命
   - 不替代心理咨询、医疗或法律专业意见
3. 复选框："我已阅读并理解上述声明"
4. 确认按钮（勾选后可点击）："我已了解，开始探索"
5. 确认后调用 onAccept()，调用方写入 localStorage

声明文案参考开发说明书 7.3 节。
```

---

## 任务 P1-014: 实现占卜流程页面

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | P1-010, P1-011, P1-012, P1-013 |
| **预计工时** | 3h |
| **优先级** | P0 |

**输入**: 所有前置组件  
**输出**: `app/(main)/reading/page.tsx`

**验收标准**:
- [ ] 完整占卜流程可运行
- [ ] 选牌阵 → 翻牌 → 解读 流程顺畅
- [ ] 错误处理完善

**执行指令**:
```
创建 app/(main)/reading/page.tsx：

页面流程：
1. 首次访问检查免责声明（localStorage）
2. 选择占卜方向（love/career/growth/general）
3. 选择牌阵（SpreadSelector）
4. 填写问题（可选）
5. 点击"开始占卜"，调用 API
6. 展示翻牌动画（CardSpread）
7. 流式展示 AI 解读（ReadingStream）
8. 完成后显示分享按钮

状态管理：
- 使用 Zustand 管理页面状态
- 错误处理：配额超限/网络错误/AI 服务不可用

参考开发说明书 8.1 节。
```

---

## 任务 P1-015: 实现配额查询 API

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | P1-007 |
| **预计工时** | 30min |
| **优先级** | P0 |

**输入**: `lib/quota.ts`  
**输出**: `app/api/quota/route.ts`

**验收标准**:
- [ ] GET 请求返回配额信息
- [ ] 响应格式正确

**执行指令**:
```
创建 app/api/quota/route.ts：

GET /api/quota

响应格式：
{
  "tier": "free",
  "used": 1,
  "limit": 1,
  "allowed": false,
  "resetAt": "2026-03-20T00:00:00+08:00"
}

从请求头或 Cookie 获取 userId，调用 checkQuota()。
```

---

## 任务 P1-016: MVP 集成测试

| 字段 | 内容 |
|------|------|
| **阶段** | Phase 1 |
| **前置依赖** | 所有 P1 任务 |
| **预计工时** | 2h |
| **优先级** | P0 |

**输入**: 所有 Phase 1 产出  
**输出**: 测试报告

**验收标准**:
- [ ] 完整流程端到端测试通过
- [ ] 移动端响应式正常
- [ ] 无控制台错误

**执行指令**:
```
执行 MVP 集成测试：

测试用例：
1. 首次访问 → 免责声明弹窗 → 确认
2. 选择三牌阵 → 翻牌 → 查看 AI 解读
3. 配额检查（模拟超限）
4. 移动端响应式测试
5. 网络错误处理
6. 性能测试（首屏加载 < 2.5s）

记录所有问题并修复。
```

---

# 💰 Phase 2: 商业化基础（第 6-14 天）

> Phase 2 任务清单（简略版，详细任务可按需展开）

| 任务 ID | 任务名称 | 预计工时 | 优先级 |
|---------|----------|----------|--------|
| P2-001 | 实现 Supabase Auth 集成 | 2h | P0 |
| P2-002 | 创建登录/注册页面 | 2h | P0 |
| P2-003 | 实现用户数据库表 | 1h | P0 |
| P2-004 | 实现占卜记录表 | 1h | P0 |
| P2-005 | 实现历史记录 API | 2h | P0 |
| P2-006 | 实现订阅数据库表 | 1h | P0 |
| P2-007 | 集成 Stripe | 2h | P0 |
| P2-008 | 创建结账会话 API | 1h | P0 |
| P2-009 | 实现 Webhook 事件处理 | 3h | P0 |
| P2-010 | 创建定价页面 | 2h | P0 |
| P2-011 | 实现付费牌阵解锁逻辑 | 2h | P0 |
| P2-012 | 实现用户中心页面 | 2h | P1 |

---

# 🚀 Phase 3: 增长功能（第 15-21 天）

> Phase 3 任务清单（简略版）

| 任务 ID | 任务名称 | 预计工时 | 优先级 |
|---------|----------|----------|--------|
| P3-001 | 集成 Satori + Sharp | 1h | P0 |
| P3-002 | 设计分享卡片 JSX 模板 | 2h | P0 |
| P3-003 | 实现图片生成 API | 2h | P0 |
| P3-004 | 实现分享短链机制 | 1h | P0 |
| P3-005 | 创建分享页面 | 2h | P0 |
| P3-006 | 创建每日运势表 | 1h | P0 |
| P3-007 | 配置 Vercel Cron Job | 30min | P0 |
| P3-008 | 实现每日预生成 API | 2h | P0 |
| P3-009 | 创建每日运势页面 | 2h | P0 |
| P3-010 | 创建牌义百科列表页 | 2h | P0 |
| P3-011 | 创建单牌详情页 | 3h | P0 |
| P3-012 | 配置 generateStaticParams | 2h | P0 |
| P3-013 | 配置 generateMetadata | 1h | P0 |

---

# 🌟 Phase 4: 深度优化（第 22 天起）

> Phase 4 任务清单（简略版）

| 任务 ID | 任务名称 | 预计工时 | 优先级 |
|---------|----------|----------|--------|
| P4-001 | 创建占卜日记页面 | 3h | P1 |
| P4-002 | 实现守护牌统计 | 2h | P1 |
| P4-003 | 实现情绪曲线图表 | 2h | P1 |
| P4-004 | 实现月度报告生成 | 3h | P2 |
| P4-005 | 性能优化（LCP < 2.5s） | 2h | P0 |
| P4-006 | 集成 Sentry 错误追踪 | 1h | P0 |
| P4-007 | 配置 Vercel Analytics | 30min | P0 |

---

## 📌 任务执行顺序

```
Phase 0 (P0-001 → P0-007)
    ↓
Phase 1 (P1-001 → P1-016) → MVP 可演示
    ↓
Phase 2 (P2-001 → P2-012) → 可商业化
    ↓
Phase 3 (P3-001 → P3-013) → 可增长
    ↓
Phase 4 (P4-001 → P4-007) → 深度优化
```

---

## 🎬 启动 Phase 0

**建议执行顺序**：
1. P0-001: 创建 Next.js 项目
2. P0-002: 安装依赖
3. P0-004: 创建目录结构
4. P0-003: 配置环境变量
5. P0-005: 配置类型定义
6. P0-006: 配置 Supabase
7. P0-007: 配置 Redis

**要开始执行 Phase 0 吗？** 我可以为每个任务创建 subagent 并行执行。🌸
