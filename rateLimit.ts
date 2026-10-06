// Simple per-IP rate limit for the routes that spend your Gemini credits.
//
// Your API endpoints are public URLs, so without a limit anyone could script
// thousands of calls against your paid key. Limits are generous because a
// whole classroom on school Wi-Fi often shares ONE public IP address.
//
// Uses the Upstash Redis database if you connected one (see README, it's the
// same one used for the "students online" counter). Without Redis it falls
// back to an in-memory counter per server instance, which is weaker but free.
// Any error here "fails open" - a broken limiter must never break the app.

import type { VercelRequest } from "@vercel/node";
import { getRedis } from "./presence.js";

const WINDOW_SECONDS = 10 * 60;
const DEFAULT_LIMIT = 300; // AI requests per IP per 10 minutes

const memory = new Map<string, { count: number; resetAt: number }>();

export function getClientIp(req: VercelRequest): string {
  const fwd = req.headers["x-forwarded-for"];
  const first = (Array.isArray(fwd) ? fwd[0] : fwd || "").split(",")[0].trim();
  const real = req.headers["x-real-ip"];
  return first || (Array.isArray(real) ? real[0] : real) || "unknown";
}

/** Returns true if the request is allowed. */
export async function allowAIRequest(req: VercelRequest): Promise<boolean> {
  const limit = Number(process.env.AI_RATE_LIMIT) > 0 ? Number(process.env.AI_RATE_LIMIT) : DEFAULT_LIMIT;
  const ip = getClientIp(req);
  const windowId = Math.floor(Date.now() / 1000 / WINDOW_SECONDS);

  try {
    const redis = getRedis();
    if (redis) {
      const key = `spark:rl:ai:${ip}:${windowId}`;
      const count = await redis.incr(key);
      if (count === 1) await redis.expire(key, WINDOW_SECONDS + 5);
      return count <= limit;
    }
  } catch (err) {
    console.warn("[rateLimit] redis unavailable, using memory limiter", err);
  }

  const now = Date.now();
  const entry = memory.get(ip);
  if (!entry || entry.resetAt < now) {
    memory.set(ip, { count: 1, resetAt: now + WINDOW_SECONDS * 1000 });
    if (memory.size > 5000) memory.clear(); // keep memory bounded
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}
