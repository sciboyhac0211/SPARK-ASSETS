import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getGenAI, GEMINI_MODEL, cleanAndParseJSON, normalizeSubject, EXPANDED_QUIZ_BANK } from "../_lib/banks";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ success: false });

  try {
    const { board = "CBSE", subjects = ["Physics", "Chemistry", "Mathematics", "Biology"] } = req.body || {};
    const rawSubjList = Array.isArray(subjects) && subjects.length > 0 ? subjects : ["Physics", "Chemistry", "Mathematics"];
    const randomSubj = rawSubjList[Math.floor(Math.random() * rawSubjList.length)] || "Physics";
    const ai = getGenAI();

    if (ai) {
      const prompt = `Generate 1 randomized 1-by-1 high school study question for subject '${randomSubj}' following curriculum '${board}'.
Return JSON with:
- id: string
- subject: '${randomSubj}'
- topic: string
- question: clear concise question statement
- options: 4 distinct choices array
- answerIndex: integer (0-3)
- hint: a subtle 1-sentence clue
- explanation: thorough step-by-step conceptual answer explanation
- source: { title: string, url: string }`;

      try {
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: { responseMimeType: "application/json", temperature: 0.8 },
        });

        if (response.text) {
          const parsed = cleanAndParseJSON(response.text);
          return res.json({ success: true, question: parsed });
        }
      } catch (e) {
        console.log("Quiz AI fallback using curated question bank.", e);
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
