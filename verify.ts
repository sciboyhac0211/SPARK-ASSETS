import type { VercelRequest, VercelResponse } from "@vercel/node";
import { generate, describeError } from "../_lib/ai.js";
import { cleanText } from "../_lib/banks.js";
import { allowAIRequest } from "../_lib/rateLimit.js";

function fallback(query: string) {
  return {
    success: true,
    source: "fallback",
    verificationText: `We couldn't reach the AI fact-checker right now. You can verify "${query}" using the trusted sources below.`,
    citations: [
      { title: `Google Scholar: ${query}`, url: `https://scholar.google.com/scholar?q=${encodeURIComponent(query)}` },
      { title: `Khan Academy search: ${query}`, url: `https://www.khanacademy.org/search?page_search_query=${encodeURIComponent(query)}` },
    ],
    query,
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ success: false, error: "Use POST" });

  const body = (req.body && typeof req.body === "object" ? req.body : {}) as any;
  const query = cleanText(body.query, 300) || "Newton's second law";

  try {
    if (!(await allowAIRequest(req))) return res.json(fallback(query));

    const result = await generate({
      prompt: `A high school student wants to check this concept/formula: "${query}".
Using Google Search, explain the verified facts in 2 short paragraphs a student can understand. If the statement is wrong or misleading, say so clearly and give the correct version. Use plain text for maths, not LaTeX.`,
      config: { tools: [{ googleSearch: {} }] },
      timeoutMs: 25_000,
    });

    if (!result) return res.json(fallback(query));

    const chunks = result.response?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const seen = new Set<string>();
    const citations = chunks
      .map((c: any) => ({ title: String(c?.web?.title || "Web source"), url: String(c?.web?.uri || "") }))
      .filter((c: { url: string }) => /^https?:\/\//.test(c.url) && !seen.has(c.url) && seen.add(c.url))
      .slice(0, 6);

    return res.json({
      success: true,
      source: "gemini-ai",
      verificationText: result.text || fallback(query).verificationText,
      citations: citations.length > 0 ? citations : fallback(query).citations,
      query,
    });
  } catch (err) {
    console.error("[verify] AI verification failed:", describeError(err));
    return res.json(fallback(query));
  }
}
