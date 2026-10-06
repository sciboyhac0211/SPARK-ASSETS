// Shared Gemini helpers used by every /api/* route that talks to the AI.
//
// Three things here keep the app working even when the AI side misbehaves:
//  1. Model fallback  - Google retires / restricts model names over time
//     (gemini-2.5-flash is now "access limited" for new keys). We try a list
//     of models in order and remember the first one that works.
//  2. Timeouts        - a slow AI call must never run into Vercel's function
//     time limit, otherwise the whole request fails and the app shows nothing.
//     Every call is capped, and each route falls back to curated content.
//  3. Safe parsing    - AI JSON is parsed defensively and validated by the
//     route before it is sent to the browser.

import { GoogleGenAI } from "@google/genai";

export { Type } from "@google/genai";

// To pin a model, set GEMINI_MODEL in Vercel (comma-separated list allowed).
// Defaults: newest stable Flash first, then older ones as backups.
const DEFAULT_MODELS = ["gemini-3.8-flash", "gemini-3.5-flash", "gemini-2.5-flash"];

let lastWorkingModel: string | null = null;

export function getGenAI(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

export function getModelCandidates(): string[] {
  const fromEnv = (process.env.GEMINI_MODEL || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const ordered = [...fromEnv, ...DEFAULT_MODELS];
  if (lastWorkingModel) ordered.unshift(lastWorkingModel);
  return Array.from(new Set(ordered));
}

// Errors that mean "this model name won't work for this key" - worth trying
// the next model. Anything else (quota, bad request, network) is not retried
// with another model, so we don't triple the cost/latency of a failing call.
function isModelUnavailable(err: unknown): boolean {
  const e = err as any;
  const status = Number(e?.status ?? e?.code ?? e?.error?.code);
  const msg = String(e?.message ?? e ?? "").toLowerCase();
  if (status === 404) return true;
  return (
    msg.includes("is not found") ||
    msg.includes("not found for api version") ||
    msg.includes("is not supported") ||
    msg.includes("no longer available") ||
    msg.includes("has been deprecated") ||
    (msg.includes("model") && (msg.includes("access") || msg.includes("permission")))
  );
}

export class AITimeoutError extends Error {
  constructor(ms: number) {
    super(`AI call timed out after ${ms}ms`);
    this.name = "AITimeoutError";
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new AITimeoutError(ms)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

export interface GenerateOptions {
  prompt: string | any[];
  systemInstruction?: string;
  config?: Record<string, unknown>;
  // Total time budget across all model attempts.
  timeoutMs?: number;
}

export interface GenerateResult {
  text: string;
  model: string;
  response: any;
}

/**
 * Calls Gemini with automatic model fallback and a hard time limit.
 * Returns null when no API key is configured. Throws on failure.
 */
export async function generate(opts: GenerateOptions): Promise<GenerateResult | null> {
  const ai = getGenAI();
  if (!ai) return null;

  const deadline = Date.now() + (opts.timeoutMs ?? 25_000);
  let lastErr: unknown = null;

  for (const model of getModelCandidates()) {
    const remaining = deadline - Date.now();
    if (remaining < 1500) break;
    try {
      const config: Record<string, unknown> = { ...(opts.config || {}) };
      if (opts.systemInstruction) config.systemInstruction = opts.systemInstruction;

      const response: any = await withTimeout(
        ai.models.generateContent({ model, contents: opts.prompt as any, config: config as any }),
        remaining
      );
      const text = typeof response?.text === "string" ? response.text : "";
      lastWorkingModel = model;
      return { text, model, response };
    } catch (err) {
      lastErr = err;
      if (!isModelUnavailable(err)) break;
      console.warn(`[ai] model "${model}" unavailable, trying next:`, String((err as any)?.message || err));
    }
  }
  throw lastErr ?? new Error("No Gemini model could be reached");
}

/** Same as generate(), but asks for JSON matching `schema` and parses it. */
export async function generateJSON<T = any>(
  prompt: string,
  schema: unknown,
  timeoutMs = 25_000
): Promise<{ data: T; model: string } | null> {
  const result = await generate({
    prompt,
    timeoutMs,
    config: { responseMimeType: "application/json", responseSchema: schema },
  });
  if (!result) return null;
  if (!result.text) throw new Error("AI returned an empty response");
  return { data: cleanAndParseJSON(result.text) as T, model: result.model };
}

export function cleanAndParseJSON(rawText: string): any {
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  }
  cleaned = cleaned.trim();
  try {
    return JSON.parse(cleaned);
  } catch (firstErr) {
    const jsonMatch = cleaned.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch {
        /* fall through */
      }
    }
    throw firstErr;
  }
}

export function describeError(err: unknown): string {
  const e = err as any;
  return String(e?.message || e || "unknown error").slice(0, 300);
}
