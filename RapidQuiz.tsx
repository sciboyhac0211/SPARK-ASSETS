import React, { useState, useEffect, useRef } from "react";
import { QuizQuestion, UserProfile, SubjectType } from "../types";
import { Award, CheckCircle2, XCircle, ArrowRight, ExternalLink, Lightbulb } from "lucide-react";
import { triggerCorrectAnswerSparkles } from "../utils/confetti";
import { postJSON, isValidLink } from "../utils/api";
import { pointsFor } from "../utils/scoring";
import { getProceduralQuizQuestion } from "../data/quizBank";

interface RapidQuizProps {
  profile: UserProfile;
  onUpdatePointsAndStreak: (pointsToAdd: number, correctIncrement?: boolean) => void;
  triggerScreenFlash: () => void;
}

function sanitizeQuestion(q: any, fallbackSubject: SubjectType): QuizQuestion | null {
  if (!q || typeof q.question !== "string" || !Array.isArray(q.options) || q.options.length !== 4) return null;
  const answerIndex = Number(q.answerIndex);
  if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex > 3) return null;
  return {
    id: String(q.id || `q-${Date.now()}`),
    subject: (q.subject || fallbackSubject) as SubjectType,
    topic: String(q.topic || q.subject || fallbackSubject),
    question: q.question,
    options: q.options.map(String),
    answerIndex,
    explanation: String(q.explanation || ""),
    hint: q.hint ? String(q.hint) : undefined,
    source: isValidLink(q.source) ? q.source : { title: "Khan Academy", url: "https://www.khanacademy.org" },
  };
}

export const RapidQuiz: React.FC<RapidQuizProps> = ({ profile, onUpdatePointsAndStreak, triggerScreenFlash }) => {
  const [selectedSubject, setSelectedSubject] = useState<string>("All");
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const historyRef = useRef<{ ids: string[]; texts: string[] }>({ ids: [], texts: [] });
  const requestIdRef = useRef(0);

  const availableSubjects = ["All", ...profile.selectedSubjects];

  const remember = (q: QuizQuestion) => {
    historyRef.current.ids = [...historyRef.current.ids.slice(-39), q.id];
    historyRef.current.texts = [...historyRef.current.texts.slice(-19), q.question];
  };

  const fetchRandomQuestion = async (subjParam?: string) => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setSelectedOption(null);
    setSubmitted(false);
    setShowHint(false);

    const activeSubj = subjParam || selectedSubject;
    const targetSubjects = (activeSubj === "All" ? profile.selectedSubjects : [activeSubj]) as SubjectType[];
    const pickedSubj = targetSubjects[Math.floor(Math.random() * targetSubjects.length)] || "Physics";

    const data = await postJSON<any>(
      "/api/quiz/generate",
      {
        board: profile.board,
        grade: profile.grade,
        subjects: targetSubjects,
        avoidIds: historyRef.current.ids,
        avoidQuestions: historyRef.current.texts.slice(-8),
      },
      30_000
    );
    if (requestId !== requestIdRef.current) return;

    let next = data?.success ? sanitizeQuestion(data.question, pickedSubj) : null;
    if (next && historyRef.current.texts.includes(next.question)) next = null; // recently seen

    if (!next) {
      // Local bank fallback - try a few times to avoid showing a recent repeat.
      for (let i = 0; i < 6; i++) {
        const local = getProceduralQuizQuestion(pickedSubj);
        next = local;
        if (!historyRef.current.texts.includes(local.question)) break;
      }
    }

    if (next) {
      remember(next);
      setQuestion(next);
    }
    setLoading(false);
  };

  useEffect(() => {
    const tab = selectedSubject === "All" || profile.selectedSubjects.includes(selectedSubject as SubjectType) ? selectedSubject : "All";
    if (tab !== selectedSubject) setSelectedSubject(tab);
    fetchRandomQuestion(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.board, profile.grade, profile.selectedSubjects.join(",")]);

  const handleSelect = (idx: number) => {
    if (submitted || !question) return;
    setSelectedOption(idx);
    setSubmitted(true);

    if (idx === question.answerIndex) {
      triggerCorrectAnswerSparkles();
      triggerScreenFlash();
      onUpdatePointsAndStreak(pointsFor(120, profile), true);
    } else {
      onUpdatePointsAndStreak(0, false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-2 sm:py-4">
      <div className="bg-slate-900 border-2 border-fuchsia-500/40 rounded-3xl p-4 sm:p-8 shadow-2xl shadow-fuchsia-500/10 text-slate-100">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-800 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-fuchsia-950 border border-fuchsia-500/50">
              <Award className="w-5 h-5 text-fuchsia-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-fuchsia-300">1-by-1 AI Rapid Quiz</h2>
              <p className="text-[11px] text-slate-400">Random {profile.board} questions</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold flex-shrink-0">
            Combo {profile.answerStreakCount}🔥
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-4 scrollbar-none border-b border-slate-800">
          <span className="text-[11px] font-mono text-slate-400 font-bold uppercase mr-1 flex-shrink-0">Subject:</span>
          {availableSubjects.map((s) => (
            <button
              key={s}
              onClick={() => {
                setSelectedSubject(s);
                fetchRandomQuestion(s);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex-shrink-0 whitespace-nowrap ${
                selectedSubject === s
                  ? "bg-fuchsia-500 text-slate-950 shadow-md shadow-fuchsia-500/30"
                  : "bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <div className="w-12 h-12 border-4 border-fuchsia-500/30 border-t-fuchsia-400 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-fuchsia-300 font-mono text-sm animate-pulse">AI is writing your next question...</p>
          </div>
        ) : question ? (
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                <span className="px-3 py-1 rounded-full bg-slate-950 text-cyan-300 border border-cyan-500/50 text-[11px] font-bold uppercase tracking-wider">
                  {question.subject}
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-950 text-fuchsia-300 border border-fuchsia-500/40 text-[11px] font-medium truncate max-w-[160px]">
                  {question.topic}
                </span>
              </div>
              <button
                onClick={() => setShowHint(!showHint)}
                className={`px-3 py-1 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-all flex-shrink-0 ${
                  showHint ? "bg-yellow-500/30 text-yellow-300 border-yellow-400" : "bg-slate-950 text-amber-300 border-amber-500/40 hover:border-yellow-400"
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5 text-yellow-400" />
                <span>{showHint ? "Hide" : "Hint?"}</span>
              </button>
            </div>

            {showHint && (
              <div className="mb-4 p-3.5 rounded-2xl bg-amber-950/40 border border-yellow-500/50 text-amber-200 text-sm leading-relaxed animate-fadeIn flex items-start gap-2.5">
                <Lightbulb className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                <p>{question.hint || `Think about the core principles of ${question.topic}.`}</p>
              </div>
            )}

            <p className="text-base sm:text-lg font-semibold text-slate-100 mb-5 leading-relaxed">{question.question}</p>

            <div className="space-y-3 mb-5">
              {question.options.map((option, idx) => {
                let btnStyle = "bg-slate-800/80 border-slate-700 text-slate-200 hover:border-fuchsia-500/50 hover:bg-slate-800";
                if (submitted) {
                  if (idx === question.answerIndex) btnStyle = "bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold";
                  else if (selectedOption === idx) btnStyle = "bg-rose-500/20 border-rose-400 text-rose-300";
                }
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelect(idx)}
                    disabled={submitted}
                    className={`w-full text-left p-4 rounded-2xl border text-sm font-semibold transition-all flex items-center justify-between gap-2 ${btnStyle}`}
                  >
                    <span>
                      <span className="font-mono text-slate-400 mr-3">{String.fromCharCode(65 + idx)}.</span>
                      {option}
                    </span>
                    {submitted && idx === question.answerIndex && <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />}
                    {submitted && selectedOption === idx && idx !== question.answerIndex && <XCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>

            {submitted && (
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-slate-800 mb-5 animate-fadeIn">
                <p className="font-bold text-sm text-fuchsia-400 mb-1">
                  {selectedOption === question.answerIndex ? `🎉 Correct! +${pointsFor(120, profile)} pts` : "💡 Explanation"}
                </p>
                <p className="text-sm text-slate-300 leading-relaxed mb-3 whitespace-pre-line">{question.explanation}</p>
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="truncate">
                    Source:{" "}
                    <a href={question.source.url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">
                      {question.source.title}
                    </a>
                  </span>
                  <a
                    href={question.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-mono text-[11px] flex-shrink-0"
                  >
                    Open <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                onClick={() => fetchRandomQuestion()}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-emerald-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-fuchsia-500/20 hover:brightness-110"
              >
                Next Question <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
