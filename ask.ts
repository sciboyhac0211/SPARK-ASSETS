import type { VercelRequest, VercelResponse } from "@vercel/node";
import { generate, describeError } from "../_lib/ai.js";
import { cleanText, pickBoard, pickGrade, ALLOWED_SUBJECTS } from "../_lib/banks.js";
import { allowAIRequest } from "../_lib/rateLimit.js";

// "Ask AI" doubt solver - a study tutor chat backed by your Gemini key.

const MAX_QUESTION = 1500;
const MAX_HISTORY_TURNS = 8;

function systemPrompt(board: string, grade: string, subject: string) {
  return `You are SPARK Tutor, a friendly, patient study tutor for a ${grade} high school student following the ${board} curriculum${subject ? `, currently studying ${subject}` : ""}.
How to answer:
- Explain step by step in simple language, the way a great teacher would, and match the depth to an exam answer for this board and grade.
- For numerical problems, show the formula, substitute the values with units, and give the final answer clearly.
- Write maths in plain text with unicode symbols (x², √, π, θ, →, ≤), never LaTeX.
- Use short paragraphs, "- " bullet points and numbered steps. Bold key terms with **double asterisks** sparingly.
- End with a one-line "Exam tip:" when it helps.
- If the student asks for help cheating, or for something unrelated to studying or unsafe, kindly steer them back to learning.
- If you are not sure about something, say so rather than guessing.`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ success: false, error: "Use POST" });

  const body = (req.body && typeof req.body === "object" ? req.body : {}) as any;
  const question = cleanText(body.question, MAX_QUESTION);
  const board = pickBoard(body.board);
  const grade = pickGrade(body.grade);
  const subject = ALLOWED_SUBJECTS.includes(body.subject) ? body.subject : "";

  if (!question) return res.status(400).json({ success: false, error: "Please type your doubt first." });

  try {
    if (!(await allowAIRequest(req))) {
      return res.json({
        success: false,
        error: "Lots of questions are being asked right now. Please wait a few minutes and try again.",
      });
    }

    // Previous turns so follow-up questions ("why?", "explain step 2") work.
    // Gemini expects the conversation to start with the user and alternate
    // user/model, so drop anything that would break that pattern.
    const rawHistory: any[] = Array.isArray(body.history) ? body.history.slice(-MAX_HISTORY_TURNS) : [];
    const history: { role: "user" | "model"; text: string }[] = [];
    for (const m of rawHistory) {
      if (!m || (m.role !== "user" && m.role !== "model") || typeof m.text !== "string" || !m.text.trim()) continue;
      if (history.length === 0 && m.role !== "user") continue;
      if (history.length > 0 && history[history.length - 1].role === m.role) history.pop();
      history.push({ role: m.role, text: cleanText(m.text, 4000) });
    }
    if (history.length > 0 && history[history.length - 1].role === "user") history.pop();
    const contents = [
      ...history.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
      { role: "user", parts: [{ text: question }] },
    ];

    const result = await generate({
      prompt: contents,
      systemInstruction: systemPrompt(board, grade, subject),
      timeoutMs: 40_000,
    });

    if (!result) {
      return res.json({
        success: false,
        error: "The AI tutor isn't set up yet: the GEMINI_API_KEY environment variable is missing on the server.",
      });
    }
    if (!result.text.trim()) {
      return res.json({ success: false, error: "The AI couldn't answer that one. Try rephrasing your doubt." });
    }
    return res.json({ success: true, answer: result.text, model: result.model });
  } catch (err) {
    console.error("[doubts] AI call failed:", describeError(err));
    const timedOut = (err as any)?.name === "AITimeoutError";
    return res.json({
      success: false,
      error: timedOut
        ? "The AI took too long to answer. Please try again (shorter questions are faster)."
        : "The AI tutor couldn't be reached right now. Please try again in a moment.",
    });
  }
}
