# STEP 04 - 自定义模型流式解读

## 当前阶段做了什么

- 不再使用 Anthropic 方案，改为接入自定义 OpenAI-compatible `responses` API
- 新增本地环境变量：
  - `OPENAI_API_KEY`
  - `CUSTOM_MODEL_BASE_URL`
  - `CUSTOM_MODEL_NAME`
  - `CUSTOM_MODEL_REASONING_EFFORT`
- 新增 `lib/ai/custom-model.ts`，通过 `POST /responses` 调用自定义模型
- 更新 Prompt 结构，要求模型输出 `KEY_QUOTE` 和 `SUMMARY`
- 服务端 `/api/reading` 升级为 `text/event-stream`
- 前端 `/reading` 升级为消费 SSE，逐段显示摘要
- 读牌结果仍然会在服务端结束后尝试持久化到 `readings`
- 为自定义模型调用增加 `15s` 超时，超时后自动回退到本地解读

## 本阶段新增文件

- `lib/ai/custom-model.ts`
- `docs/progress/STEP-04-custom-model-streaming.md`
- `.env.local`

## 当前阶段风险

- 当前流式体验是“服务端先拿到完整模型输出，再切片通过 SSE 推给前端”，不是直接透传上游流
- 自定义模型接口虽然按 `responses` 协议实现，但返回体如果与 OpenAI 兼容格式差异过大，仍可能需要再适配一次
- `.env.local` 已写入本地密钥，仅适用于当前机器；如果你轮换密钥，需要同步更新
- 目前只解析 `KEY_QUOTE` 和 `SUMMARY`，还没有完整付费解读和多段结果结构
- 在本次运行态验证里，上游模型没有稳定返回结构化解读，因此实际结果走了超时回退逻辑；接口链路本身是通的，但模型输出质量还需要继续校准

## 下一步做什么

1. 让详情页区分免费摘要与完整解读结构
2. 做真实 Redis 配额
3. 开始接入订阅与付费门槛
4. 后续再补分享卡片和每日运势
