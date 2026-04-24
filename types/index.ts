export type SpreadType = "single" | "three" | "five" | "celtic" | "love";

export type UserTier = "free" | "pro" | "premium";

export type Direction = "love" | "career" | "growth" | "general";

export type TarotCard = {
  id: number;
  slug: string;
  name: string;
  nameEn: string;
  arcana: "major" | "minor";
  suit?: "cups" | "wands" | "swords" | "pentacles";
  keywords: string[];
  uprightMeaning: string;
  reversedMeaning: string;
  imagePath: string;
};

export type DrawnCard = {
  id: number;
  slug: string;
  name: string;
  nameEn: string;
  isReversed: boolean;
  position: string;
  imagePath: string;
};

export type Reading = {
  id: string;
  userId: string | null;
  question: string | null;
  direction: Direction;
  spreadType: SpreadType;
  cards: DrawnCard[];
  resultFree: string | null;
  resultFull: string | null;
  keyQuote: string | null;
  isPublic: boolean;
  shareToken: string | null;
  createdAt: string;
};

export type User = {
  id: string;
  email: string;
  nickname: string | null;
  avatarUrl: string | null;
  tier: UserTier;
  locale: string;
  disclaimerAcceptedAt?: string | null;
  lastActiveAt?: string | null;
  createdAt: string;
};

export type Subscription = {
  id: string;
  userId: string;
  plan: "monthly" | "yearly";
  status: "trialing" | "active" | "cancelled" | "past_due";
  currentPeriodEnd: string | null;
  createdAt: string;
};

export type SpreadDefinition = {
  type: SpreadType;
  name: string;
  description: string;
  cardCount: number;
  positions: string[];
};

export type DrawCardsInput = {
  spreadType: SpreadType;
};

export type ReadingRequest = {
  spreadType: SpreadType;
  direction: Direction;
  question?: string;
};

export type ReadingApiResponse = {
  ok: boolean;
  reading?: {
    id: string | null;
    spreadType: SpreadType;
    direction: Direction;
    cards: DrawnCard[];
    resultFree: string;
    resultFull: string | null;
    keyQuote: string;
    persisted: boolean;
    quota: {
      allowed: boolean;
      remaining: number | null;
      limit: number | null;
      isUnlimited: boolean;
    };
  };
  error?: string;
};

export type ReadingStreamMeta = {
  spreadType: SpreadType;
  direction: Direction;
  cards: DrawnCard[];
  quota: {
    allowed: boolean;
    remaining: number | null;
    limit: number | null;
    isUnlimited: boolean;
  };
};

export type ReadingStreamDone = {
  id: string | null;
  persisted: boolean;
  keyQuote: string;
  resultFree: string;
  resultFull: string | null;
};
