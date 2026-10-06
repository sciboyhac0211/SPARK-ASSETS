import type { VercelRequest, VercelResponse } from "@vercel/node";
import { generateJSON, Type, describeError } from "../_lib/ai.js";
import { pickBoard, pickGrade, pickSubjects, cleanText } from "../_lib/banks.js";
import { allowAIRequest } from "../_lib/rateLimit.js";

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

function defaultPlan(board: string, grade: string, subjects: string[]) {
  return {
    headline: `Study plan for ${board} ${grade} (${subjects.join(", ")})`,
    focusAreas: [
      `Master the core ${subjects[0]} formulas with a few reels every day`,
      "Do a 5-minute rapid quiz daily to lock in what you learned",
      "Keep your daily streak alive - short sessions every day beat long cramming",
    ],
    weeklyGoalMins: 120,
    targetExams: [`${board} mid-term assessments`, `${grade} final exams`],
    aiTip: "Short videos followed straight away by practice questions help you remember far more than re-reading notes.",
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ success: false, error: "Use POST" });

  const body = (req.body && typeof req.body === "object" ? req.body : {}) as any;
  const username = cleanText(body.username, 40) || "Student";
  const board = pickBoard(body.board);
  const grade = pickGrade(body.grade);
  const subjects = pickSubjects(body.subjects, ["Physics", "Mathematics"]);

  try {
    if (await allowAIRequest(req)) {
      const prompt = `Create a short, motivating study plan for a high school student called "${username}" in ${grade} following the '${board}' curriculum, studying: ${subjects.join(", ")}.
Give: a "headline"; exactly 3 specific "focusAreas" (name real syllabus topics); a realistic "weeklyGoalMins" between 60 and 600; 2 "targetExams" relevant to this board and grade; and one practical "aiTip".`;
      try {
        const result = await generateJSON<any>(prompt, PLAN_SCHEMA, 20_000);
        const p = result?.data;
        if (p && typeof p.headline === "string" && Array.isArray(p.focusAreas) && p.focusAreas.length > 0) {
          return res.json({
            success: true,
            source: "gemini-ai",
            plan: {
              headline: String(p.headline),
              focusAreas: p.focusAreas.slice(0, 5).map(String),
              weeklyGoalMins: Number.isFinite(Number(p.weeklyGoalMins)) ? Math.round(Number(p.weeklyGoalMins)) : 120,
              targetExams: Array.isArray(p.targetExams) ? p.targetExams.slice(0, 4).map(String) : [],
              aiTip: String(p.aiTip || ""),
            },
          });
        }
      } catch (err) {
        console.error("[studyplan] AI generation failed, using default plan:", describeError(err));
      }
    }
    return res.json({ success: true, source: "curated", plan: defaultPlan(board, grade, subjects) });
  } catch (err) {
    console.error("[studyplan] unexpected error:", describeError(err));
    return res.json({ success: true, source: "curated", plan: defaultPlan(board, grade, subjects) });
  }
}
