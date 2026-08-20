import type { VercelRequest, VercelResponse } from "@vercel/node";

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.json({
    status: "active",
    environment: process.env.NODE_ENV || "production",
    hasGeminiKey: !!process.env.GEMINI_API_KEY,
    supportedBoards: ["CBSE", "ICSE", "IB Diploma", "AP / US High School", "A-Levels / GCSE", "State Boards"],
  });
}
