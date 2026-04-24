# ARCANA 详细开发方案

## 1. 当前目标

在不依赖最终卡牌图片素材的前提下，先完成可持续迭代的工程底座与 MVP 主流程，使项目具备以下能力：

- 可运行的 Next.js 单仓全栈结构
- 可扩展的塔罗牌数据模型与牌阵定义
- 服务端抽牌与基础配额能力
- 前端占卜流程页 `/reading`
- AI 解读前的安全过滤、提示词拼装与回退文案

卡牌图片、正式品牌视觉、真实 AI 流式输出、支付与分享留在后续阶段接入。

## 2. 分阶段路线

### Phase 0 已完成

- Next.js App Router 初始化
- TypeScript / Tailwind 基础配置
- Supabase / Redis / Stripe 环境变量与客户端占位
- 安全版本依赖安装与构建验证

### Phase 1A 现在先做

- 补齐塔罗领域模型
- 定义牌阵、方向、结果结构
- 实现服务端抽牌算法
- 建立占卜 API 与回退解读
- 完成不依赖图片的 `/reading` 页面

### Phase 1B 等待你提供素材后再接

- 替换卡面图片与牌背素材
- 调整翻牌视觉与卡面比例
- 加入正式字体与品牌图形
- 优化首页与分享卡片视觉

### Phase 1C 接入正式 AI

- Anthropic 流式输出
- 免费摘要 + 付费完整解读
- 危机内容拦截
- 结果存档

### Phase 2

- Supabase Auth
- 用户中心 / 历史记录
- Stripe 订阅
- 配额升级到账号维度

### Phase 3

- 分享图生成
- 每日运势
- 卡牌百科
- SEO 与监控

## 3. 现在就能推进的模块

### 3.1 塔罗核心域

目标：不等图片先把业务模型定死。

交付：

- `types/index.ts`
- `lib/tarot/spreads.ts`
- `lib/tarot/deck.ts`
- `lib/tarot/draw.ts`

策略：

- 卡牌元数据先使用文本信息与稳定 `slug`
- 图片路径统一预留为 `/images/cards/${slug}.jpg`
- 素材到位后只替换 `public/images/cards/`，不改业务逻辑

### 3.2 占卜流程 MVP

目标：让用户已经能完成一轮占卜。

交付：

- `app/(main)/reading/page.tsx`
- `components/tarot/SpreadSelector.tsx`
- `components/tarot/CardSpread.tsx`
- `components/tarot/CardFlip.tsx`
- `components/layout/DisclaimerModal.tsx`

策略：

- 图片未到前，正面展示牌名 / 位置 / 正逆位
- 牌背使用 CSS 纹理与品牌字样
- 翻牌动画继续保留，后面只替换正反面内容

### 3.3 解读 API

目标：先把服务端输入输出契约定下来。

交付：

- `app/api/reading/route.ts`
- `app/api/quota/route.ts`
- `lib/ai/prompts.ts`
- `lib/ai/safety.ts`

策略：

- 没有 API Key 时返回本地回退解读
- 有 API Key 后同一路由切换到正式模型调用
- 先保持 JSON 响应，后续升级到流式 SSE

## 4. 你后续需要提供的内容

### 必需

- 78 张卡牌图片
- 图片命名规则确认
- 最终品牌名是否固定为 `ARCANA`

### 强烈建议尽早提供

- 卡牌图片尺寸 / 比例
- 牌背是否统一一张图
- 是否采用韦特塔罗还是自定义牌组文案
- AI 输出语气偏好：更诗性、理性还是心理咨询风格

## 5. 卡牌素材接入约定

建议直接使用下面的文件规则：

```text
public/images/cards/
  major-the-fool.jpg
  major-the-magician.jpg
  ...
  cups-ace.jpg
  cups-two.jpg
  ...
public/images/card-back.jpg
```

如果你后面给我的文件名不同，也可以统一在 `deck.ts` 做映射层，不影响页面组件。

## 6. 数据与接口约定

### POST `/api/reading`

请求：

```json
{
  "spreadType": "three",
  "direction": "general",
  "question": "我最近该如何调整节奏？"
}
```

响应：

```json
{
  "ok": true,
  "reading": {
    "spreadType": "three",
    "direction": "general",
    "cards": [],
    "resultFree": "",
    "resultFull": null,
    "keyQuote": "",
    "quota": {
      "allowed": true,
      "remaining": 1,
      "limit": 1
    }
  }
}
```

### GET `/api/quota`

返回匿名用户当前的基础免费额度。后续接入登录后切换到账号维度。

## 7. 风险与决策

### 已决策

- 保持单仓 Next.js 全栈方案
- 不等待素材，先做文本卡片版 MVP
- API 契约先稳定，再接真实 AI 与数据库

### 风险

- 图片素材风格如果与当前页面视觉差异过大，后面需要改版组件样式
- 真正接入 Anthropic 流式输出时，前端渲染方式要从一次性 JSON 升级到增量流
- 牌义文案如果后面采用自定义设定，当前回退解读需要重新调语气

## 8. 接下来最合理的开发顺序

1. 完成塔罗数据结构与抽牌逻辑
2. 完成 `/reading` 页面与交互
3. 完成 API 回退解读
4. 接入真实 Anthropic 调用
5. 接入 Supabase 记录存档
6. 你提供图片后替换卡面资源
