import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getGenAI, GEMINI_MODEL, cleanAndParseJSON, normalizeSubject, REELS_LIBRARY } from "../_lib/banks";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ success: false });

  try {
    const { board = "CBSE", subjects = ["Physics", "Chemistry", "Mathematics"], count = 3 } = req.body || {};
    const ai = getGenAI();

    if (ai) {
      const prompt = `Generate ${count} short-form study reels for high school students following board '${board}' in subjects: ${subjects.join(", ")}.
Return ONLY a valid JSON array of reel objects (no extra text or markdown wrappers). Each object must have:
- id: string
- title: concise catchy title
- subject: one of selected subjects
- topic: specific syllabus topic
- board: string
- duration: string (e.g. "0:50")
- concept: 2-sentence bite-sized explanation of core concept
- youtubeId: real well known educational youtube short ID
- source: { title: string, url: string } (reference trusted source like Khan Academy, MIT OCW, Nature, Britannica)
- microQuiz: { question: string, options: string[] (4 choices), answerIndex: number (0-3), explanation: string }`;

      try {
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: { responseMimeType: "application/json", temperature: 0.7 },
        });

        if (response.text) {
          const parsed = cleanAndParseJSON(response.text);
          const cleanReels = (Array.isArray(parsed) ? parsed : []).map((r: any, idx: number) => ({
            id: r.id || `ai-reel-${idx}-${Date.now()}`,
            title: r.title || `AI Lesson: ${subjects[0] || "Physics"}`,
            subject: r.subject || subjects[0] || "Physics",
            topic: r.topic || "Core Syllabus",
            board: r.board || board || "CBSE",
            duration: r.duration || "0:50",
            concept: r.concept || "Key syllabus concepts and problem solving techniques explained.",
            youtubeId: r.youtubeId || ["bHIhgxav9LY", "0RRVV4Diomg", "WUvTyaaNkzM", "00jbG_cfguQ"][idx % 4],
            source: r.source && r.source.url ? r.source : { title: "Khan Academy Educational Repository", url: "https://www.khanacademy.org" },
            microQuiz: r.microQuiz && Array.isArray(r.microQuiz.options) && r.microQuiz.options.length === 4 ? r.microQuiz : {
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
          return res.json({ success: true, reels: cleanReels, source: "gemini-ai" });
        }
      } catch (err) {
        console.log("Gemini AI Reels Generation using curated library fallback.", err);
      }
    }

    // Fallback if no API key present or the call fails — keeps the app usable either way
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
