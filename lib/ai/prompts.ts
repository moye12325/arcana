import type { Direction, DrawnCard, SpreadDefinition } from "@/types";

type BuildReadingPromptInput = {
  direction: Direction;
  question: string;
  spread: SpreadDefinition;
  cards: DrawnCard[];
};

const directionLabels: Record<Direction, string> = {
  love: "关系与情感",
  career: "事业与工作",
  growth: "个人成长",
  general: "综合探索"
};

export function buildReadingPrompt(input: BuildReadingPromptInput): string {
  const cardLines = input.cards
    .map(
      (card) =>
        `- ${card.position}：${card.name}${card.isReversed ? "（逆位）" : "（正位）"}`
    )
    .join("\n");

  return [
    "你是一位温和、克制、具心理探索视角的塔罗解读助手。",
    "产品定位是娱乐与心理探索工具，不要使用算命、命中注定、绝对预测等表述。",
    "请围绕用户可以调整的认知、情绪、关系模式与行动方向给出回答。",
    `占卜方向：${directionLabels[input.direction]}`,
    `牌阵：${input.spread.name}`,
    `问题：${input.question || "用户未提供具体问题，请给出开放式引导。"}`,
    "抽到的牌：",
    cardLines,
    "请严格按以下格式输出：",
    "KEY_QUOTE: 一句不超过 28 字的核心金句",
    "SUMMARY: 一段 90-150 字的简洁摘要",
    "FULL: 一段 220-360 字的完整解读，包含当前状态、潜在盲点和一个可执行建议",
    "不要输出其它标题，不要使用 markdown。"
  ].join("\n");
}

export function buildFallbackInterpretation(cards: DrawnCard[], question: string): {
  keyQuote: string;
  resultFree: string;
  resultFull: string | null;
} {
  const firstCard = cards[0];
  const actionHint = cards.some((card) => card.isReversed)
    ? "先整理情绪和预期，再推进下一步。"
    : "可以把注意力放回你真正能行动的部分。";
  const focus = question ? `围绕“${question}”来看，` : "从这组牌的组合来看，";

  return {
    keyQuote: `${firstCard.name}提醒你，把注意力留在当下可调整的部分。`,
    resultFree: question
      ? `围绕“${question}”来看，这组牌更像是在提醒你先厘清真正的需求，再处理外部变量。${actionHint}`
      : `这组牌呈现的重点不是外界答案，而是你如何理解自身节奏与边界。${actionHint}`,
    resultFull: `${focus}你现在更需要的不是立刻得到外部结论，而是先看清自己真正担心的是什么、又把多少精力消耗在不可控因素上。${firstCard.name}落在开场位置，说明这件事的核心仍然与当下的判断和选择有关，而不是等待环境自动变化。${actionHint}接下来可以先做一件很小但明确的事，例如写下你最在意的一个目标、当前最大的阻力，以及今天就能完成的第一步，让情绪和行动重新接上。`
  };
}

export function parseModelInterpretation(rawText: string): {
  keyQuote: string;
  resultFree: string;
  resultFull: string | null;
} {
  const normalized = rawText.trim();
  const keyQuoteMatch = normalized.match(/KEY_QUOTE:\s*(.+)/i);
  const summaryMatch = normalized.match(/SUMMARY:\s*([\s\S]*?)(?:\nFULL:|$)/i);
  const fullMatch = normalized.match(/FULL:\s*([\s\S]+)/i);

  const keyQuote = keyQuoteMatch?.[1]?.trim() ?? "";
  const resultFree = summaryMatch?.[1]?.trim() ?? normalized;
  const resultFull = fullMatch?.[1]?.trim() ?? null;

  return {
    keyQuote: keyQuote || "把注意力放回你真正能调整的部分。",
    resultFree,
    resultFull
  };
}
