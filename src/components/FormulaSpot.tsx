import React, { useState, useEffect } from "react";
import { FormulaChallenge, UserProfile, SubjectType } from "../types";
import { Zap, CheckCircle2, XCircle, RefreshCw, Sparkles, BookOpen, ExternalLink, HelpCircle, ArrowRight } from "lucide-react";
import { triggerCorrectAnswerSparkles } from "../utils/confetti";
import { MathRenderer } from "./MathRenderer";
import { generateDynamicFormulaChallenge } from "../data/formulaBank";

interface FormulaSpotProps {
  profile: UserProfile;
  onUpdatePointsAndStreak: (pointsToAdd: number, correctIncrement?: boolean) => void;
  onFormulaSolved: () => void;
}

export const FormulaSpot: React.FC<FormulaSpotProps> = ({
  profile,
  onUpdatePointsAndStreak,
  onFormulaSolved
}) => {
  const [subject, setSubject] = useState<SubjectType>(profile.selectedSubjects[0] || "Physics");
  const [challenge, setChallenge] = useState<FormulaChallenge | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showSteps, setShowSteps] = useState(false);

  const fetchFormulaChallenge = async (selectedSubj: SubjectType) => {
    setLoading(true);
    setSelectedIdx(null);
    setSubmitted(false);
    setShowSteps(false);
    try {
      const res = await fetch("/api/formula/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          board: profile.board,
          subject: selectedSubj,
          difficulty: "Medium"
        })
      });
      const data = await res.json();
      if (data.success && data.formulaChallenge) {
        setChallenge(data.formulaChallenge);
        setLoading(false);
        return;
      }
    } catch (e) {
      console.log("Formula challenge using fallback repository:", e);
    }

    // Dynamic procedural fallback generator
    const dynChallenge = generateDynamicFormulaChallenge(selectedSubj);
    setChallenge(dynChallenge);
    setLoading(false);
  };

  useEffect(() => {
    fetchFormulaChallenge(subject);
  }, [subject, profile.board]);

  const handleChoice = (index: number) => {
    if (submitted || !challenge) return;
    setSelectedIdx(index);
    setSubmitted(true);

    const isCorrect = index === challenge.correctIndex;
    if (isCorrect) {
      triggerCorrectAnswerSparkles();
      const reward = Math.round(150 * profile.comboMultiplier);
      onUpdatePointsAndStreak(reward, true);
      onFormulaSolved();
    } else {
      onUpdatePointsAndStreak(0, false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-4">
      {/* Top Banner & Subject Filter */}
      <div className="bg-slate-900 border border-cyan-500/30 rounded-3xl p-6 shadow-xl shadow-cyan-500/10 mb-6 text-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-6 h-6 text-yellow-400 fill-yellow-400" />
              <h2 className="text-xl font-extrabold text-cyan-300">Formula Testing Spot</h2>
            </div>
            <p className="text-xs text-slate-400">
              Solve real high school formulas configured specifically for <span className="text-cyan-300 font-bold">{profile.board}</span> ({profile.grade}).
            </p>
          </div>

          {/* Subject Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {(profile.selectedSubjects.length > 0
              ? profile.selectedSubjects
              : (["Physics", "Chemistry", "Mathematics", "Biology", "Computer Science", "Economics"] as SubjectType[])
            ).map((s) => (
              <button
                key={s}
                onClick={() => setSubject(s)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-all ${
                  subject === s
                    ? "bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 font-bold shadow-md shadow-yellow-500/20 scale-105"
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
            <p className="text-yellow-300 font-mono text-sm animate-pulse">Generating Formula Challenge for {subject}...</p>
          </div>
        ) : challenge ? (
          <div className="mt-6">
            {/* Challenge Title & Formula Box */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-500/40 shadow-inner mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider">
                  Formula Challenge: {challenge.formulaName}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-yellow-950 text-yellow-300 border border-yellow-500/40">
                  Target: {challenge.targetVariable}
                </span>
              </div>

              {/* Formula LaTeX Display */}
              <div className="py-3.5 px-5 my-3 rounded-2xl bg-slate-900 border border-slate-800 text-center text-xl sm:text-2xl font-mono text-fuchsia-300 tracking-wide font-bold shadow-inner">
                <MathRenderer latex={challenge.formulaLatex} />
              </div>

              {/* Problem Statement */}
              <p className="text-sm text-slate-200 mt-3 leading-relaxed font-medium">
                {challenge.problemStatement}
              </p>

              {/* Variables Given List */}
              {challenge.variablesGiven && (
                <div className="mt-3 flex flex-wrap gap-2 text-xs font-mono">
                  {Object.entries(challenge.variablesGiven).map(([k, v]) => (
                    <span key={k} className="px-2.5 py-1 rounded-lg bg-slate-800 text-cyan-300 border border-slate-700">
                      {k} = {v}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Answer Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {challenge.options.map((opt, idx) => {
                let btnStyle = "bg-slate-800/80 border-slate-700 text-slate-200 hover:border-yellow-500/50 hover:bg-slate-800";
                if (submitted) {
                  if (idx === challenge.correctIndex) {
                    btnStyle = "bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold shadow-md shadow-emerald-500/20";
                  } else if (selectedIdx === idx) {
                    btnStyle = "bg-rose-500/20 border-rose-400 text-rose-300";
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleChoice(idx)}
                    disabled={submitted}
                    className={`p-4 rounded-xl border text-sm font-semibold text-left transition-all flex items-center justify-between ${btnStyle}`}
                  >
                    <span>
                      <span className="font-mono text-slate-400 mr-2">{String.fromCharCode(65 + idx)}.</span>
                      {opt}
                    </span>
                    {submitted && idx === challenge.correctIndex && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                    {submitted && selectedIdx === idx && idx !== challenge.correctIndex && <XCircle className="w-5 h-5 text-rose-400" />}
                  </button>
                );
              })}
            </div>

            {/* Step-by-Step Solution & Sources */}
            {submitted && (
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 animate-fadeIn">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-sm text-yellow-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-yellow-400" /> Step-by-Step Solution Proof
                  </h4>
                  <button
                    onClick={() => setShowSteps(!showSteps)}
                    className="text-xs text-cyan-400 hover:underline font-mono"
                  >
                    {showSteps ? "Hide Steps ▲" : "View Steps ▼"}
                  </button>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line font-mono bg-slate-900 p-3 rounded-xl border border-slate-800">
                  {challenge.stepByStepSolution}
                </p>

                {/* Verified Source Citation */}
                <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span className="truncate">
                    Verified Reference: <a href={challenge.verifiedSource.url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">{challenge.verifiedSource.title}</a>
                  </span>
                  <a
                    href={challenge.verifiedSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-mono text-[11px] flex-shrink-0"
                  >
                    Google Source <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            )}

            {/* Next Formula Button */}
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => fetchFormulaChallenge(subject)}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-yellow-500/20 hover:brightness-110"
              >
                Next Formula Challenge <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <p className="text-center py-8 text-slate-400 text-sm">Select a subject to test formulas.</p>
        )}
      </div>
    </div>
  );
};
