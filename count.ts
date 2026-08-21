import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getRedis, countOnlineNow } from "../_lib/presence.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const redis = getRedis();
  if (!redis) {
    return res.json({ success: false, reason: "presence_not_configured", count: 0 });
  }

  try {
    const count = await countOnlineNow(redis);
    res.json({ success: true, count });
  } catch (err) {
    res.status(500).json({ success: false, error: "Failed to read presence count", count: 0 });
  }
}
