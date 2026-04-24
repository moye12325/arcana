import type { SpreadDefinition, SpreadType } from "@/types";

export const spreadDefinitions: Record<SpreadType, SpreadDefinition> = {
  single: {
    type: "single",
    name: "单张指引",
    description: "适合快速聚焦一个当下议题。",
    cardCount: 1,
    positions: ["核心讯息"]
  },
  three: {
    type: "three",
    name: "三牌阵",
    description: "从过去、现在、未来理解一个问题的走向。",
    cardCount: 3,
    positions: ["过去", "现在", "未来"]
  },
  five: {
    type: "five",
    name: "五牌阵",
    description: "适合梳理问题背景、阻碍与下一步行动。",
    cardCount: 5,
    positions: ["现状", "助力", "阻碍", "建议", "结果趋势"]
  },
  celtic: {
    type: "celtic",
    name: "凯尔特十字",
    description: "适合处理复杂问题，覆盖内在动机与外部环境。",
    cardCount: 10,
    positions: ["现状", "挑战", "意识层", "潜意识", "过去基础", "近期发展", "自我状态", "外部环境", "希望或担忧", "整体验证"]
  },
  love: {
    type: "love",
    name: "关系牌阵",
    description: "聚焦关系互动、需求差异与连接机会。",
    cardCount: 5,
    positions: ["你的状态", "对方状态", "关系阻碍", "关系潜力", "下一步建议"]
  }
};

export function getSpreadDefinition(spreadType: SpreadType): SpreadDefinition {
  return spreadDefinitions[spreadType];
}

export function listSpreadDefinitions(): SpreadDefinition[] {
  return Object.values(spreadDefinitions);
}
