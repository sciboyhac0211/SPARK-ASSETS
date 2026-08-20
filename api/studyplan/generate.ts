import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getGenAI, GEMINI_MODEL, cleanAndParseJSON } from "../_lib/banks";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ success: false });

  try {
    const { username = "Student", board = "CBSE", grade = "Grade 11", subjects = ["Physics", "Mathematics"] } = req.body || {};
    const ai = getGenAI();

    if (ai) {
      const prompt = `Generate a customized high school study plan for student ${username} studying '${board}' ${grade} in subjects: ${subjects.join(", ")}.
Return JSON object:
{
  "headline": string,
  "focusAreas": array of 3 string items,
  "weeklyGoalMins": number,
  "targetExams": array of 2 string items,
  "aiTip": string
}`;

      try {
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: { responseMimeType: "application/json", temperature: 0.7 },
        });

        if (response.text) {
          const parsed = cleanAndParseJSON(response.text);
          return res.json({ success: true, plan: parsed });
        }
      } catch (e) {
        console.log("Study plan AI fallback using curated defaults.", e);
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
