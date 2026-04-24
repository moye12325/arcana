import type { TarotCard } from "@/types";

const majorArcana = [
  ["major-the-fool", "愚者", "The Fool"],
  ["major-the-magician", "魔术师", "The Magician"],
  ["major-the-high-priestess", "女祭司", "The High Priestess"],
  ["major-the-empress", "皇后", "The Empress"],
  ["major-the-emperor", "皇帝", "The Emperor"],
  ["major-the-hierophant", "教皇", "The Hierophant"],
  ["major-the-lovers", "恋人", "The Lovers"],
  ["major-the-chariot", "战车", "The Chariot"],
  ["major-strength", "力量", "Strength"],
  ["major-the-hermit", "隐者", "The Hermit"],
  ["major-wheel-of-fortune", "命运之轮", "Wheel of Fortune"],
  ["major-justice", "正义", "Justice"],
  ["major-the-hanged-man", "倒吊人", "The Hanged Man"],
  ["major-death", "死神", "Death"],
  ["major-temperance", "节制", "Temperance"],
  ["major-the-devil", "恶魔", "The Devil"],
  ["major-the-tower", "高塔", "The Tower"],
  ["major-the-star", "星星", "The Star"],
  ["major-the-moon", "月亮", "The Moon"],
  ["major-the-sun", "太阳", "The Sun"],
  ["major-judgement", "审判", "Judgement"],
  ["major-the-world", "世界", "The World"]
] as const;

const rankLabels = [
  ["ace", "王牌", "Ace"],
  ["two", "二", "Two"],
  ["three", "三", "Three"],
  ["four", "四", "Four"],
  ["five", "五", "Five"],
  ["six", "六", "Six"],
  ["seven", "七", "Seven"],
  ["eight", "八", "Eight"],
  ["nine", "九", "Nine"],
  ["ten", "十", "Ten"],
  ["page", "侍从", "Page"],
  ["knight", "骑士", "Knight"],
  ["queen", "皇后", "Queen"],
  ["king", "国王", "King"]
] as const;

const suits = [
  ["cups", "圣杯"],
  ["wands", "权杖"],
  ["swords", "宝剑"],
  ["pentacles", "星币"]
] as const;

function buildMajorArcana(): TarotCard[] {
  return majorArcana.map(([slug, name, nameEn], index) => ({
    id: index,
    slug,
    name,
    nameEn,
    arcana: "major",
    keywords: ["原型", "觉察", "流动"],
    uprightMeaning: `${name}提示你正视当前的核心课题，主动理解自己正在经历的阶段。`,
    reversedMeaning: `${name}逆位提醒你留意阻滞、拖延或认知偏差，避免被情绪牵着走。`,
    imagePath: `/images/cards/${slug}.jpg`
  }));
}

function buildMinorArcana(startId: number): TarotCard[] {
  const cards: TarotCard[] = [];
  let currentId = startId;

  for (const [suit, suitZh] of suits) {
    for (const [rankSlug, rankZh, rankEn] of rankLabels) {
      const slug = `${suit}-${rankSlug}`;

      cards.push({
        id: currentId,
        slug,
        name: `${suitZh}${rankZh}`,
        nameEn: `${rankEn} of ${suit[0].toUpperCase()}${suit.slice(1)}`,
        arcana: "minor",
        suit,
        keywords: [suitZh, "行动", "感受"],
        uprightMeaning: `${suitZh}${rankZh}象征一个可以被整理和行动化的现实线索。`,
        reversedMeaning: `${suitZh}${rankZh}逆位表示节奏失衡，适合先校正预期再做决定。`,
        imagePath: `/images/cards/${slug}.jpg`
      });

      currentId += 1;
    }
  }

  return cards;
}

const deck = [...buildMajorArcana(), ...buildMinorArcana(majorArcana.length)];

export function getDeck(): TarotCard[] {
  return deck;
}

export function getCardBySlug(slug: string): TarotCard | undefined {
  return deck.find((card) => card.slug === slug);
}

export function getCardById(id: number): TarotCard | undefined {
  return deck.find((card) => card.id === id);
}

export function getDeckSize(): number {
  return deck.length;
}
