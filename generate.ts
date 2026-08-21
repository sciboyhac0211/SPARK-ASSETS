import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getGenAI, GEMINI_MODEL, Type } from "../_lib/banks.js";

const PLAN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    headline: { type: Type.STRING },
    focusAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
    weeklyGoalMins: { type: Type.INTEGER },
    targetExams: { type: Type.ARRAY, items: { type: Type.STRING } },
    aiTip: { type: Type.STRING },
  },
  required: ["headline", "focusAreas", "weeklyGoalMins", "targetExams", "aiTip"],
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ success: false });

  try {
    const { username = "Student", board = "CBSE", grade = "Grade 11", subjects = ["Physics", "Mathematics"] } = req.body || {};
    const ai = getGenAI();

    if (ai) {
      const prompt = `Generate a customized high school study plan for student ${username} studying '${board}' ${grade} in subjects: ${subjects.join(", ")}.
Include a headline, exactly 3 focusAreas, a realistic weeklyGoalMins, 2 targetExams, and a practical aiTip.`;

      try {
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: { responseMimeType: "application/json", responseSchema: PLAN_SCHEMA, temperature: 0.7 },
        });

        const parsed = response.text ? JSON.parse(response.text) : null;
        if (parsed && parsed.headline) {
          return res.json({ success: true, plan: parsed });
        }
      } catch (e) {
        console.log("Study plan AI generation failed — using curated defaults.", e);
      }
    }

    res.json({
      success: true,
      plan: {
        headline: `Tailored Study Plan for ${board} ${grade} (${subjects.join(", ")})`,
        focusAreas: [
          `Master core ${subjects[0] || "Physics"} formulas & weekly reel reviews`,
          `Daily 5-min rapid quizzes for formula retention`,
          `Track active screen time & leaderboard streak progression`,
        ],
        weeklyGoalMins: 120,
        targetExams: [`${board} Midterm Assessments`, `${grade} Final Exams`],
        aiTip: "Short 2-minute reels combined with instant formula practice yields 3x higher retention than passive reading!",
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: "Failed to generate study plan" });
  }
}
