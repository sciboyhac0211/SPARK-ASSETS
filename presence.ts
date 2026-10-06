// Tiny "who's online right now" tracker, backed by Upstash Redis (added to
// your Vercel project via the free Marketplace integration — see README).
//
// Model: a single Redis sorted set called "spark:presence". Each browser tab
// gets a random session id and periodically "checks in" — we store
// {member: sessionId, score: lastSeenTimestamp}. To count people "online
// now" we just drop anyone who hasn't checked in for 25+ seconds and count
// what's left. No accounts, no signup, nothing to configure per-student.

import { Redis } from "@upstash/redis";

const PRESENCE_KEY = "spark:presence";
const ONLINE_WINDOW_MS = 45_000; // "active" if seen in the last 45s (browsers ping every 20s)

export function getRedis(): Redis | null {
  // Vercel's Upstash Redis integration injects KV_REST_API_URL / KV_REST_API_TOKEN.
  // Support the raw Upstash names too, in case you connected it directly instead.
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

export async function recordHeartbeat(redis: Redis, sessionId: string) {
  const now = Date.now();
  await redis.zadd(PRESENCE_KEY, { score: now, member: sessionId });
  // Housekeeping: drop stale sessions so the set never grows forever.
  await redis.zremrangebyscore(PRESENCE_KEY, 0, now - ONLINE_WINDOW_MS);
}

export async function countOnlineNow(redis: Redis): Promise<number> {
  const now = Date.now();
  await redis.zremrangebyscore(PRESENCE_KEY, 0, now - ONLINE_WINDOW_MS);
  return redis.zcard(PRESENCE_KEY);
}
