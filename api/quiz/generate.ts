import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getGenAI, GEMINI_MODEL, normalizeSubject, EXPANDED_QUIZ_BANK, Type, hasDuplicateOptions } from "../_lib/banks";

const QUIZ_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    subject: { type: Type.STRING },
    topic: { type: Type.STRING },
    question: { type: Type.STRING },
    options: { type: Type.ARRAY, items: { type: Type.STRING } },
    answerIndex: { type: Type.INTEGER },
    hint: { type: Type.STRING },
    explanation: { type: Type.STRING },
    source: {
      type: Type.OBJECT,
      properties: { title: { type: Type.STRING }, url: { type: Type.STRING } },
      required: ["title", "url"],
    },
  },
  required: ["subject", "topic", "question", "options", "answerIndex", "explanation"],
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ success: false });

  try {
    const { board = "CBSE", subjects = ["Physics", "Chemistry", "Mathematics", "Biology"] } = req.body || {};
    const rawSubjList = Array.isArray(subjects) && subjects.length > 0 ? subjects : ["Physics", "Chemistry", "Mathematics"];
    const randomSubj = rawSubjList[Math.floor(Math.random() * rawSubjList.length)] || "Physics";
    const ai = getGenAI();

    if (ai) {
      const prompt = `Generate 1 randomized 1-by-1 high school study question for subject '${randomSubj}' following curriculum '${board}'.
Include: a specific syllabus topic, a clear concise question, exactly 4 distinct answer choices (no two options may be identical), the correct answerIndex (0-3), a subtle 1-sentence hint, a thorough step-by-step explanation, and a reference source.`;

      try {
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: { responseMimeType: "application/json", responseSchema: QUIZ_SCHEMA, temperature: 0.9 },
        });

        const parsed = response.text ? JSON.parse(response.text) : null;

        if (parsed && Array.isArray(parsed.options) && parsed.options.length === 4 && !hasDuplicateOptions(parsed.options)) {
          return res.json({ success: true, question: parsed });
        }
        console.log("Gemini quiz question was empty or had duplicate options — falling back to curated bank.");
      } catch (e) {
        console.log("Quiz AI generation failed — using curated question bank.", e);
      }
    }

    const subKey = normalizeSubject(randomSubj);
    const pickedPool = EXPANDED_QUIZ_BANK[subKey] || EXPANDED_QUIZ_BANK.Physics;
    const pickedQuestion = pickedPool[Math.floor(Math.random() * pickedPool.length)];

    res.json({ success: true, question: pickedQuestion });
  } catch (err) {
    res.status(500).json({ success: false, error: "Failed to generate quiz question" });
  }
}
