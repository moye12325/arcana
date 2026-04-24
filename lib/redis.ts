import { Redis } from "@upstash/redis";
import { getRedisEnv } from "@/lib/env";

export function createRedisClient() {
  const redisEnv = getRedisEnv();

  return new Redis({
    url: redisEnv.upstashRedisRestUrl,
    token: redisEnv.upstashRedisRestToken
  });
}
