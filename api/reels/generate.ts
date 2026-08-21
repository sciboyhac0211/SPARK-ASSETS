import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getGenAI, GEMINI_MODEL, normalizeSubject, REELS_LIBRARY, Type } from "../_lib/banks";

// Forcing a strict schema (rather than just prompting for JSON) does two
// things: (1) Gemini is guaranteed to return a bare array, not
// {"reels": [...]} or similar wrapping that was silently causing "No Reels
// Available" before, and (2) Gemini itself is responsible for producing
// syntactically valid JSON — including correctly escaping any backslashes
// in LaTeX-like text — so we're no longer at the mercy of markdown-fence
// stripping and best-effort regex parsing.
const REELS_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.STRING },
      title: { type: Type.STRING },
      subject: { type: Type.STRING },
      topic: { type: Type.STRING },
      board: { type: Type.STRING },
      duration: { type: Type.STRING },
      concept: { type: Type.STRING },
      youtubeId: { type: Type.STRING },
      source: {
        type: Type.OBJECT,
        properties: { title: { type: Type.STRING }, url: { type: Type.STRING } },
        required: ["title", "url"],
      },
      microQuiz: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          answerIndex: { type: Type.INTEGER },
          explanation: { type: Type.STRING },
        },
        required: ["question", "options", "answerIndex", "explanation"],
      },
    },
    required: ["title", "subject", "topic", "concept", "microQuiz"],
  },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ success: false });

  try {
    const { board = "CBSE", subjects = ["Physics", "Chemistry", "Mathematics"], count = 3 } = req.body || {};
    const ai = getGenAI();

    if (ai) {
      const prompt = `Generate ${count} short-form study reels for high school students following board '${board}' in subjects: ${subjects.join(", ")}.
Each reel needs: a concise catchy title, the subject, a specific syllabus topic, board, a duration string like "0:50", a 2-sentence bite-sized "concept" explanation, a real well-known educational YouTube video ID for "youtubeId", a trusted reference "source" (Khan Academy, MIT OCW, Nature, Britannica, etc.), and a "microQuiz" with exactly 4 distinct options, an answerIndex (0-3), and an explanation.
If any formula or math notation appears in "concept", write it in plain text (e.g. "F = m * a"), not LaTeX backslash commands.`;

      try {
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: { responseMimeType: "application/json", responseSchema: REELS_SCHEMA, temperature: 0.7 },
        });

        const parsed = response.text ? JSON.parse(response.text) : [];
        const cleanReels = (Array.isArray(parsed) ? parsed : []).map((r: any, idx: number) => ({
          id: r.id || `ai-reel-${idx}-${Date.now()}`,
          title: r.title || `AI Lesson: ${subjects[0] || "Physics"}`,
          subject: r.subject || subjects[0] || "Physics",
          topic: r.topic || "Core Syllabus",
          board: r.board || board || "CBSE",
          duration: r.duration || "0:50",
          concept: r.concept || "Key syllabus concepts and problem solving techniques explained.",
          youtubeId: r.youtubeId || ["bHIhgxav9LY", "0RRVV4Diomg", "WUvTyaaNkzM", "00jbG_cfguQ"][idx % 4],
          source: r.source?.url ? r.source : { title: "Khan Academy Educational Repository", url: "https://www.khanacademy.org" },
          microQuiz: r.microQuiz?.options?.length === 4 ? r.microQuiz : {
            question: `What is the primary focus of this lesson on ${r.topic || "this topic"}?`,
            options: [
              `Understanding the core principles of ${r.topic || "the topic"}`,
              "Ignoring mathematical formulas",
              "Relying solely on rote memorization",
              "None of the above",
            ],
            answerIndex: 0,
            explanation: `A conceptual grasp of ${r.topic || "the topic"} is critical for high school board exams.`,
          },
        }));

        // Only trust the AI result if it actually produced reels — an empty
        // or malformed array falls through to the curated library below
        // instead of silently returning "success" with nothing to show.
        if (cleanReels.length > 0) {
          return res.json({ success: true, reels: cleanReels, source: "gemini-ai" });
        }
        console.log("Gemini returned 0 usable reels — falling back to curated library.");
      } catch (err) {
        console.log("Gemini AI Reels Generation failed — using curated library fallback.", err);
      }
    }

    // Fallback if no API key present, or the AI call failed/returned nothing
    const compiled: any[] = [];
    subjects.forEach((subj: string) => {
      const pool = REELS_LIBRARY[normalizeSubject(subj)] || REELS_LIBRARY["Physics"];
      compiled.push(...pool);
    });

    res.json({ success: true, reels: compiled.slice(0, count * 2), source: "curated-verified-library" });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to generate reels" });
  }
}
