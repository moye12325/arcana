# STEP 03 - 占卜记录查询闭环

## 当前阶段做了什么

- 新增 `GET /api/reading/[id]`
- 新增 `GET /api/reading/history`
- 新增 `lib/db/readings.ts` 查询能力：单条查询、按用户列表查询
- 新增 `/reading/[id]` 详情页
- 让 `/journal` 读取真实历史记录并跳转详情页
- 更新 `/reading` 流程：若结果已持久化，则自动跳转到详情页；未持久化则保留本页预览
- 抽出 `ReadingResultPanel` 复用结果展示 UI

## 本阶段新增文件

- `app/api/reading/[id]/route.ts`
- `app/api/reading/history/route.ts`
- `app/(main)/reading/[id]/page.tsx`
- `components/reading/ReadingResultPanel.tsx`

## 当前阶段风险

- 详情页和历史页依赖 `readings` 表已经真实存在；如果 migration 未执行，页面仍然会为空或回退
- 游客占卜因为没有稳定身份，目前不能进入持久化详情页，只能在当前页面预览
- 结果仍是回退解读，不是正式 Anthropic 输出
- 还没有做分页、筛选和阅读状态，所以历史页只适合小规模数据

## 下一步做什么

1. 接入 Anthropic 正式解读
2. 把 `/api/reading` 升级为流式 SSE
3. 在详情页区分免费摘要与完整解读
4. 为订阅和配额打基础
