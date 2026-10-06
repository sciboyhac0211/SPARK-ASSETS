import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getRedis, recordHeartbeat } from "../_lib/presence.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ success: false });

  const redis = getRedis();
  if (!redis) {
    // No Redis connected yet — fail quietly so the app keeps working,
    // just without a live count (see README to set this up).
    return res.json({ success: false, reason: "presence_not_configured" });
  }

  try {
    const { sessionId } = req.body || {};
    if (!sessionId || typeof sessionId !== "string" || sessionId.length > 64) {
      return res.status(400).json({ success: false, error: "sessionId required" });
    }
    await recordHeartbeat(redis, sessionId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: "Failed to record heartbeat" });
  }
}
