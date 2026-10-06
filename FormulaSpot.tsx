import React, { useState, useEffect, useRef } from "react";
import { FormulaChallenge, UserProfile, SubjectType } from "../types";
import { Zap, CheckCircle2, XCircle, Sparkles, ExternalLink, ArrowRight } from "lucide-react";
import { triggerCorrectAnswerSparkles } from "../utils/confetti";
import { postJSON, isValidLink } from "../utils/api";
import { pointsFor } from "../utils/scoring";
import { MathRenderer } from "./MathRenderer";
import { generateDynamicFormulaChallenge } from "../data/formulaBank";

interface FormulaSpotProps {
  profile: UserProfile;
  onUpdatePointsAndStreak: (pointsToAdd: number, correctIncrement?: boolean) => void;
  onFormulaSolved: () => void;
  initialSubject?: SubjectType;
  compact?: boolean;
}

// Fills in anything missing from a server/AI challenge so rendering can't crash.
function sanitizeChallenge(c: any): FormulaChallenge | null {
  if (!c || typeof c.problemStatement !== "string" || !Array.isArray(c.options) || c.options.length < 2) return null;
  const correctIndex = Number(c.correctIndex);
  if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= c.options.length) return null;
  const vars: Record<string, string> = {};
  if (c.variablesGiven && typeof c.variablesGiven === "object" && !Array.isArray(c.variablesGiven)) {
    for (const [k, v] of Object.entries(c.variablesGiven)) vars[k] = String(v);
  }
  return {
    id: String(c.id || `f-${Date.now()}`),
    formulaName: String(c.formulaName || "Formula Challenge"),
    formulaLatex: String(c.formulaLatex || ""),
    problemStatement: c.problemStatement,
    variablesGiven: vars,
    targetVariable: String(c.targetVariable || "Answer"),
    options: c.options.map(String),
    correctIndex,
    stepByStepSolution: String(c.stepByStepSolution || ""),
    verifiedSource: isValidLink(c.verifiedSource) ? c.verifiedSource : { title: "Khan Academy", url: "https://www.khanacademy.org" },
  };
}

export const FormulaSpot: React.FC<FormulaSpotProps> = ({
  profile,
  onUpdatePointsAndStreak,
  onFormulaSolved,
  initialSubject,
  compact = false,
}) => {
  const startSubject =
    initialSubject && profile.selectedSubjects.includes(initialSubject) ? initialSubject : profile.selectedSubjects[0] || "Physics";
  const [subject, setSubject] = useState<SubjectType>(startSubject);
  const [challenge, setChallenge] = useState<FormulaChallenge | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const requestIdRef = useRef(0);

  // If the subject was removed in settings, fall back to the first one.
  useEffect(() => {
    if (!profile.selectedSubjects.includes(subject)) setSubject(profile.selectedSubjects[0] || "Physics");
  }, [profile.selectedSubjects, subject]);

  const fetchFormulaChallenge = async (selectedSubj: SubjectType) => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setSelectedIdx(null);
    setSubmitted(false);

    const data = await postJSON<any>(
      "/api/formula/generate",
      { board: profile.board, grade: profile.grade, subject: selectedSubj, difficulty: "Medium" },
      30_000
    );
    if (requestId !== requestIdRef.current) return;

    const fromServer = data?.success ? sanitizeChallenge(data.formulaChallenge) : null;
    setChallenge(fromServer || generateDynamicFormulaChallenge(selectedSubj));
    setLoading(false);
  };

  useEffect(() => {
    fetchFormulaChallenge(subject);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject, profile.board, profile.grade]);

  const handleChoice = (index: number) => {
    if (submitted || !challenge) return;
    setSelectedIdx(index);
    setSubmitted(true);

    if (index === challenge.correctIndex) {
      triggerCorrectAnswerSparkles();
      onUpdatePointsAndStreak(pointsFor(150, profile), true);
      onFormulaSolved();
    } else {
      onUpdatePointsAndStreak(0, false);
    }
  };

  return (
    <div className={`max-w-3xl mx-auto ${compact ? "" : "py-2 sm:py-4"}`}>
      <div className="bg-slate-900 border border-cyan-500/30 rounded-3xl p-4 sm:p-6 shadow-xl shadow-cyan-500/10 text-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-6 h-6 text-yellow-400 fill-yellow-400" />
              <h2 className="text-lg sm:text-xl font-extrabold text-cyan-300">Formula Testing Spot</h2>
            </div>
            <p className="text-xs text-slate-400">
              Formula problems for <span className="text-cyan-300 font-bold">{profile.board}</span> ({profile.grade}).
            </p>
          </div>

          <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-1">
            {profile.selectedSubjects.map((s) => (
              <button
                key={s}
                onClick={() => setSubject(s)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-all whitespace-nowrap flex-shrink-0 ${
                  subject === s
                    ? "bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 shadow-md shadow-yellow-500/20"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/50"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center">
            <div className="w-10 h-10 border-4 border-yellow-400/30 border-t-yellow-400 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-yellow-300 font-mono text-sm animate-pulse">Generating a {subject} formula problem...</p>
          </div>
        ) : challenge ? (
          <div className="mt-5">
            <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-500/40 mb-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider">{challenge.formulaName}</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-yellow-950 text-yellow-300 border border-yellow-500/40">
                  Find: {challenge.targetVariable}
                </span>
              </div>

              {challenge.formulaLatex && (
                <div className="py-3 px-3 my-3 rounded-2xl bg-slate-900 border border-slate-800 text-center text-lg sm:text-2xl overflow-x-auto">
                  <MathRenderer latex={challenge.formulaLatex} />
                </div>
              )}

              <p className="text-sm text-slate-200 mt-3 leading-relaxed font-medium">{challenge.problemStatement}</p>

              {Object.keys(challenge.variablesGiven).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2 text-xs font-mono">
                  {Object.entries(challenge.variablesGiven).map(([k, v]) => (
                    <span key={k} className="px-2.5 py-1 rounded-lg bg-slate-800 text-cyan-300 border border-slate-700">
                      {k} = {v}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              {challenge.options.map((opt, idx) => {
                let btnStyle = "bg-slate-800/80 border-slate-700 text-slate-200 hover:border-yellow-500/50 hover:bg-slate-800";
                if (submitted) {
                  if (idx === challenge.correctIndex) btnStyle = "bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold";
                  else if (selectedIdx === idx) btnStyle = "bg-rose-500/20 border-rose-400 text-rose-300";
                }
                return (
                  <button
                    key={idx}
                    onClick={() => handleChoice(idx)}
                    disabled={submitted}
                    className={`p-4 rounded-xl border text-sm font-semibold text-left transition-all flex items-center justify-between gap-2 ${btnStyle}`}
                  >
                    <span>
                      <span className="font-mono text-slate-400 mr-2">{String.fromCharCode(65 + idx)}.</span>
                      {opt}
                    </span>
                    {submitted && idx === challenge.correctIndex && <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />}
                    {submitted && selectedIdx === idx && idx !== challenge.correctIndex && <XCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>

            {submitted && (
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-slate-800 animate-fadeIn">
                <h4 className="font-bold text-sm text-yellow-300 flex items-center gap-1.5 mb-2">
                  <Sparkles className="w-4 h-4 text-yellow-400" />
                  {selectedIdx === challenge.correctIndex ? `Correct! +${pointsFor(150, profile)} pts. Full solution:` : "Step-by-step solution"}
                </h4>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line font-mono bg-slate-900 p-3 rounded-xl border border-slate-800">
                  {challenge.stepByStepSolution}
                </p>
                <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="truncate">
                    Reference:{" "}
                    <a href={challenge.verifiedSource.url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">
                      {challenge.verifiedSource.title}
                    </a>
                  </span>
                  <a
                    href={challenge.verifiedSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-mono text-[11px] flex-shrink-0"
                  >
                    Open <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => fetchFormulaChallenge(subject)}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-yellow-500/20 hover:brightness-110"
              >
                Next Formula Challenge <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
