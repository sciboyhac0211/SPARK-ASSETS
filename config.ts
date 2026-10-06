import type { VercelRequest, VercelResponse } from "@vercel/node";
import { generate, getModelCandidates, describeError } from "../_lib/ai.js";
import { getRedis } from "../_lib/presence.js";
import { ALLOWED_BOARDS } from "../_lib/banks.js";
import { allowAIRequest } from "../_lib/rateLimit.js";

// Status check. Open https://YOUR-APP.vercel.app/api/dev/config?test=1 after
// deploying to confirm the AI key actually works (it makes one tiny AI call).
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const hasGeminiKey = !!(process.env.GEMINI_API_KEY || "").trim();
  const status: Record<string, unknown> = {
    status: "active",
    environment: process.env.VERCEL_ENV || process.env.NODE_ENV || "production",
    hasGeminiKey,
    modelCandidates: getModelCandidates(),
    hasYouTubeKey: !!(process.env.YOUTUBE_API_KEY || "").trim(),
    presenceConfigured: !!getRedis(),
    supportedBoards: ALLOWED_BOARDS,
  };

  if (req.query?.test === "1" && hasGeminiKey && (await allowAIRequest(req))) {
    try {
      const started = Date.now();
      const result = await generate({ prompt: "Reply with just the word: OK", timeoutMs: 20_000 });
      status.aiTest = { ok: true, model: result?.model, reply: result?.text?.slice(0, 20), ms: Date.now() - started };
    } catch (err) {
      status.aiTest = { ok: false, error: describeError(err) };
    }
  }

  res.setHeader("Cache-Control", "no-store");
  res.json(status);
}
