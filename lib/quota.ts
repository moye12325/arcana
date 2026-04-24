import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import type { UserTier } from "@/types";
import { hasRedisEnv } from "@/lib/env";
import { createRedisClient } from "@/lib/redis";

export type QuotaResult = {
  allowed: boolean;
  remaining: number | null;
  limit: number | null;
  isUnlimited: boolean;
};

type MemoryQuotaState = {
  count: number;
  expiresAt: number;
};

const memoryQuotaStore = new Map<string, MemoryQuotaState>();

function getDailyLimitByTier(tier: UserTier) {
  if (tier === "pro" || tier === "premium") {
    return null;
  }

  return 1;
}

function getShanghaiDateKey(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(now);
}

function getNextShanghaiMidnight(now = new Date()) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });

  const [year, month, day] = formatter.format(now).split("-");
  const midnightUtc = new Date(`${year}-${month}-${day}T16:00:00.000Z`);

  if (midnightUtc.getTime() <= now.getTime()) {
    midnightUtc.setUTCDate(midnightUtc.getUTCDate() + 1);
  }

  return midnightUtc.getTime();
}

function hashIdentity(identity: string) {
  return createHash("sha256").update(identity).digest("hex").slice(0, 24);
}

export function getQuotaIdentity(input: { request?: Request | NextRequest; userId?: string | null }) {
  if (input.userId) {
    return `user:${input.userId}`;
  }

  const forwardedFor = input.request?.headers.get("x-forwarded-for");
  const realIp = input.request?.headers.get("x-real-ip");
  const rawIp = forwardedFor?.split(",")[0]?.trim() || realIp?.trim() || "anonymous";

  return `ip:${hashIdentity(rawIp)}`;
}

function buildQuotaKey(identity: string) {
  return `quota:reading:${getShanghaiDateKey()}:${identity}`;
}

function buildQuotaResult(count: number, tier: UserTier): QuotaResult {
  const limit = getDailyLimitByTier(tier);

  if (limit === null) {
    return {
      allowed: true,
      remaining: null,
      limit: null,
      isUnlimited: true
    };
  }

  const remaining = Math.max(0, limit - count);

  return {
    allowed: count < limit,
    remaining,
    limit,
    isUnlimited: false
  };
}

async function getMemoryQuota(key: string, tier: UserTier) {
  if (getDailyLimitByTier(tier) === null) {
    return buildQuotaResult(0, tier);
  }

  const state = memoryQuotaStore.get(key);

  if (!state || state.expiresAt <= Date.now()) {
    memoryQuotaStore.delete(key);
    return buildQuotaResult(0, tier);
  }

  return buildQuotaResult(state.count, tier);
}

async function consumeMemoryQuota(key: string, tier: UserTier) {
  const limit = getDailyLimitByTier(tier);

  if (limit === null) {
    return buildQuotaResult(0, tier);
  }

  const now = Date.now();
  const current = memoryQuotaStore.get(key);

  if (!current || current.expiresAt <= now) {
    memoryQuotaStore.set(key, {
      count: 1,
      expiresAt: getNextShanghaiMidnight()
    });

    return {
      allowed: true,
      remaining: limit - 1,
      limit,
      isUnlimited: false
    };
  }

  if (current.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      limit,
      isUnlimited: false
    };
  }

  current.count += 1;
  memoryQuotaStore.set(key, current);

  return {
    allowed: true,
    remaining: Math.max(0, limit - current.count),
    limit,
    isUnlimited: false
  };
}

export async function getDailyQuota(identity: string, tier: UserTier = "free"): Promise<QuotaResult> {
  const key = buildQuotaKey(identity);

  if (!hasRedisEnv()) {
    return getMemoryQuota(key, tier);
  }

  if (getDailyLimitByTier(tier) === null) {
    return buildQuotaResult(0, tier);
  }

  const redis = createRedisClient();
  const count = (await redis.get<number>(key)) ?? 0;

  return buildQuotaResult(count, tier);
}

export async function consumeDailyQuota(identity: string, tier: UserTier = "free"): Promise<QuotaResult> {
  const key = buildQuotaKey(identity);

  if (!hasRedisEnv()) {
    return consumeMemoryQuota(key, tier);
  }

  const limit = getDailyLimitByTier(tier);

  if (limit === null) {
    return buildQuotaResult(0, tier);
  }

  const redis = createRedisClient();
  const count = await redis.incr(key);

  if (count === 1) {
    const ttlSeconds = Math.max(1, Math.floor((getNextShanghaiMidnight() - Date.now()) / 1000));
    await redis.expire(key, ttlSeconds);
  }

  if (count > limit) {
    return {
      allowed: false,
      remaining: 0,
      limit,
      isUnlimited: false
    };
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - count),
    limit,
    isUnlimited: false
  };
}
