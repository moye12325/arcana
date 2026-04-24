const crisisKeywords = ["自杀", "轻生", "结束生命", "不想活", "伤害自己"];
const bannedPredictionWords = ["算命", "注定", "命中注定", "预言", "绝对会", "一定会发生"];

export function containsCrisisKeywords(text: string): boolean {
  return crisisKeywords.some((keyword) => text.includes(keyword));
}

export function containsBannedPredictionWords(text: string): boolean {
  return bannedPredictionWords.some((keyword) => text.includes(keyword));
}

export function sanitizeQuestion(question: string): string {
  let result = question.trim();

  for (const word of bannedPredictionWords) {
    result = result.replaceAll(word, "趋势");
  }

  return result;
}

export function getSafetyDecision(question: string) {
  const normalized = question.trim();

  if (!normalized) {
    return {
      allowed: true,
      sanitizedQuestion: "",
      reason: null
    };
  }

  if (containsCrisisKeywords(normalized)) {
    return {
      allowed: false,
      sanitizedQuestion: normalized,
      reason: "检测到危机词汇，当前流程不提供相关建议，请优先寻求现实中的专业支持。"
    };
  }

  return {
    allowed: true,
    sanitizedQuestion: sanitizeQuestion(normalized),
    reason: null
  };
}
