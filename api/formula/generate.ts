import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getGenAI, GEMINI_MODEL, cleanAndParseJSON, normalizeSubject, FORMULA_BANK } from "../_lib/banks";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ success: false });

  try {
    const { board = "CBSE", subject = "Physics", difficulty = "Medium" } = req.body || {};
    const ai = getGenAI();

    if (ai) {
      const prompt = `Create 1 high school formula challenge for subject '${subject}' in '${board}' curriculum at '${difficulty}' level.
Return JSON with:
- id: string
- formulaName: string
- formulaLatex: string representation
- problemStatement: detailed scenario calculation question
- variablesGiven: object of given values
- targetVariable: string symbol to solve for
- options: array of 4 possible numerical or symbolic answers with units
- correctIndex: integer 0-3
- stepByStepSolution: detailed explanation step-by-step
- verifiedSource: { title: string, url: string }`;

      try {
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: { responseMimeType: "application/json", temperature: 0.6 },
        });

        if (response.text) {
          const parsed = cleanAndParseJSON(response.text);
          return res.json({ success: true, formulaChallenge: parsed });
        }
      } catch (e) {
        console.log("Formula AI fallback using curated formula bank.", e);
      }
    }

    const targetSubjKey = normalizeSubject(subject);
    const subjectFormulas = FORMULA_BANK[targetSubjKey] || FORMULA_BANK.Physics;
    const pickedFormula = subjectFormulas[Math.floor(Math.random() * subjectFormulas.length)];

    res.json({ success: true, formulaChallenge: pickedFormula });
  } catch (err) {
    res.status(500).json({ success: false, error: "Failed to generate formula challenge" });
  }
}
