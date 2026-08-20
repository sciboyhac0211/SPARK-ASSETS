import React, { useState, useEffect } from "react";
import { QuizQuestion, UserProfile, SubjectType } from "../types";
import { Award, CheckCircle2, XCircle, ArrowRight, Sparkles, ExternalLink, Flame, Zap, Lightbulb, RefreshCw } from "lucide-react";
import { triggerCorrectAnswerSparkles } from "../utils/confetti";
import { getProceduralQuizQuestion } from "../data/quizBank";

interface RapidQuizProps {
  profile: UserProfile;
  onUpdatePointsAndStreak: (pointsToAdd: number, correctIncrement?: boolean) => void;
  triggerScreenFlash: () => void;
}

export const RapidQuiz: React.FC<RapidQuizProps> = ({
  profile,
  onUpdatePointsAndStreak,
  triggerScreenFlash
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>("All");
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [historyIds, setHistoryIds] = useState<string[]>([]);

  const availableSubjects = Array.from(new Set(["All", ...(profile.selectedSubjects.length > 0 ? profile.selectedSubjects : ["Physics", "Chemistry", "Mathematics", "Biology", "Computer Science", "Economics"])]));

  // Fetch randomized 1-by-1 quiz question
  const fetchRandomQuestion = async (subjParam?: string) => {
    setLoading(true);
    setSelectedOption(null);
    setSubmitted(false);
    setShowHint(false);
    
    const activeSubj = subjParam || selectedSubject;
    const targetSubjects = activeSubj === "All"
      ? (profile.selectedSubjects.length > 0 ? profile.selectedSubjects : ["Physics", "Chemistry", "Mathematics", "Biology"])
      : [activeSubj];

    // Pick random target subject from list
    const pickedSubj = targetSubjects[Math.floor(Math.random() * targetSubjects.length)] as SubjectType;

    try {
      const res = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          board: profile.board,
          subjects: targetSubjects,
          difficulty: "Medium"
        })
      });
      const data = await res.json();
      if (data.success && data.question && !historyIds.includes(data.question.id)) {
        setQuestion(data.question);
        setHistoryIds((prev) => [...prev.slice(-30), data.question.id]);
        setLoading(false);
        return;
      }
    } catch (e) {
      console.log("Quiz question using fallback question bank:", e);
    }

    // Fallback or duplicate prevention using procedural quiz generator
    const localQ = getProceduralQuizQuestion(pickedSubj || "Physics");
    setQuestion(localQ);
    setHistoryIds((prev) => [...prev.slice(-30), localQ.id]);
    setLoading(false);
  };

  useEffect(() => {
    fetchRandomQuestion(selectedSubject);
  }, [profile.board]);

  const handleSelect = (idx: number) => {
    if (submitted || !question) return;
    setSelectedOption(idx);
    setSubmitted(true);

    const isCorrect = idx === question.answerIndex;
    if (isCorrect) {
      triggerCorrectAnswerSparkles();
      triggerScreenFlash();
      const points = Math.round(120 * profile.comboMultiplier);
      onUpdatePointsAndStreak(points, true);
    } else {
      onUpdatePointsAndStreak(0, false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-4">
      {/* Container Card */}
      <div className="bg-slate-900 border-2 border-fuchsia-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-fuchsia-500/10 text-slate-100">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-fuchsia-950 border border-fuchsia-500/50">
              <Award className="w-5 h-5 text-fuchsia-400" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-fuchsia-300">1-by-1 AI Rapid Quiz</h2>
              <p className="text-[11px] text-slate-400">Randomized across {profile.board} topics</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold">
              Combo {profile.answerStreakCount}🔥
            </span>
          </div>
        </div>

        {/* Subject Filter Tabs Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-4 scrollbar-none border-b border-slate-800">
          <span className="text-[11px] font-mono text-slate-400 font-bold uppercase mr-1 flex-shrink-0">
            Subject:
          </span>
          {availableSubjects.map((s) => {
            const isActive = selectedSubject === s;
            return (
              <button
                key={s}
                onClick={() => {
                  setSelectedSubject(s);
                  fetchRandomQuestion(s);
                }}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex-shrink-0 ${
                  isActive
                    ? "bg-fuchsia-500 text-slate-950 shadow-md shadow-fuchsia-500/30"
                    : "bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <div className="w-12 h-12 border-4 border-fuchsia-500/30 border-t-fuchsia-400 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-fuchsia-300 font-mono text-sm animate-pulse">
              AI is crafting next random question...
            </p>
          </div>
        ) : question ? (
          <div>
            {/* Subject & Topic Badge + Hint Button */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-slate-950 text-cyan-300 border border-cyan-500/50 text-xs font-bold uppercase tracking-wider">
                  {question.subject}
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-950 text-fuchsia-300 border border-fuchsia-500/40 text-xs font-medium">
                  {question.topic}
                </span>
              </div>

              {/* Hint Toggle Button */}
              <button
                onClick={() => setShowHint(!showHint)}
                className={`px-3 py-1 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  showHint
                    ? "bg-yellow-500/30 text-yellow-300 border-yellow-400 shadow-md shadow-yellow-500/20"
                    : "bg-slate-950 text-amber-300 border-amber-500/40 hover:border-yellow-400"
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5 text-yellow-400" />
                <span>{showHint ? "Hide Hint" : "Need Hint?"}</span>
              </button>
            </div>

            {/* Hint Box Drawer */}
            {showHint && (
              <div className="mb-4 p-3.5 rounded-2xl bg-amber-950/40 border border-yellow-500/50 text-amber-200 text-xs leading-relaxed animate-fadeIn flex items-start gap-2.5 shadow-lg">
                <Lightbulb className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-yellow-300 block mb-0.5 font-mono uppercase text-[11px]">
                    💡 Study Hint
                  </span>
                  <p>
                    {question.hint || `Focus on core principles of ${question.topic} in ${question.subject}. Review standard definitions before selecting!`}
                  </p>
                </div>
              </div>
            )}

            {/* Question Text */}
            <p className="text-base sm:text-lg font-semibold text-slate-100 mb-6 leading-relaxed">
              {question.question}
            </p>

            {/* Answer Choices */}
            <div className="space-y-3 mb-6">
              {question.options.map((option, idx) => {
                let btnStyle = "bg-slate-800/80 border-slate-700 text-slate-200 hover:border-fuchsia-500/50 hover:bg-slate-800";
                if (submitted) {
                  if (idx === question.answerIndex) {
                    btnStyle = "bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold shadow-md shadow-emerald-500/20";
                  } else if (selectedOption === idx) {
                    btnStyle = "bg-rose-500/20 border-rose-400 text-rose-300";
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleSelect(idx)}
                    disabled={submitted}
                    className={`w-full text-left p-4 rounded-2xl border text-sm font-semibold transition-all flex items-center justify-between ${btnStyle}`}
                  >
                    <span>
                      <span className="font-mono text-slate-400 mr-3">{String.fromCharCode(65 + idx)}.</span>
                      {option}
                    </span>
                    {submitted && idx === question.answerIndex && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                    {submitted && selectedOption === idx && idx !== question.answerIndex && <XCircle className="w-5 h-5 text-rose-400" />}
                  </button>
                );
              })}
            </div>

            {/* Explanation & Source Box */}
            {submitted && (
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 mb-6 animate-fadeIn">
                <p className="font-bold text-sm text-fuchsia-400 mb-1">
                  {selectedOption === question.answerIndex ? "🎉 Correct Answer! Streak Multiplier Boosted!" : "💡 Answer Explanation"}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed mb-3">{question.explanation}</p>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <span className="truncate">
                    Source: <a href={question.source.url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">{question.source.title}</a>
                  </span>
                  <a
                    href={question.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-mono text-[11px] flex-shrink-0"
                  >
                    Google Source <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            )}

            {/* Next Question Control */}
            <div className="flex justify-end">
              <button
                onClick={() => fetchRandomQuestion()}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-emerald-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-fuchsia-500/20 hover:brightness-110"
              >
                Next Random Question <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
