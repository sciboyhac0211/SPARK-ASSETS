import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getGenAI, GEMINI_MODEL, normalizeSubject, FORMULA_BANK, Type, hasDuplicateOptions } from "../_lib/banks";

const FORMULA_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    formulaName: { type: Type.STRING },
    formulaLatex: { type: Type.STRING },
    problemStatement: { type: Type.STRING },
    variablesGiven: { type: Type.OBJECT, properties: {}, description: "Key-value map of given variable names to their values as strings" },
    targetVariable: { type: Type.STRING },
    options: { type: Type.ARRAY, items: { type: Type.STRING } },
    correctIndex: { type: Type.INTEGER },
    stepByStepSolution: { type: Type.STRING },
    verifiedSource: {
      type: Type.OBJECT,
      properties: { title: { type: Type.STRING }, url: { type: Type.STRING } },
      required: ["title", "url"],
    },
  },
  required: ["formulaName", "formulaLatex", "problemStatement", "options", "correctIndex", "stepByStepSolution"],
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ success: false });

  try {
    const { board = "CBSE", subject = "Physics", difficulty = "Medium" } = req.body || {};
    const ai = getGenAI();

    if (ai) {
      const prompt = `Create 1 high school formula challenge for subject '${subject}' in '${board}' curriculum at '${difficulty}' level.
Include a formula name, its LaTeX representation in "formulaLatex" (standard LaTeX like \\frac{a}{b} is fine — it will be placed in a valid JSON string, so escape backslashes correctly), a detailed scenario problem statement, the given variables, the target variable to solve for, exactly 4 distinct numerical/symbolic answer options with units (no two options may be identical), the correct option's index (0-3), a detailed step-by-step solution, and a verified reference source.`;

      try {
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: { responseMimeType: "application/json", responseSchema: FORMULA_SCHEMA, temperature: 0.6 },
        });

        const parsed = response.text ? JSON.parse(response.text) : null;

        if (parsed && Array.isArray(parsed.options) && parsed.options.length === 4 && !hasDuplicateOptions(parsed.options)) {
          return res.json({ success: true, formulaChallenge: parsed });
        }
        console.log("Gemini formula challenge was empty or had duplicate options — falling back to curated bank.");
      } catch (e) {
        console.log("Formula AI generation failed — using curated formula bank.", e);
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
