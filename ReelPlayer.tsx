import React, { useState, useEffect, useRef, useCallback } from "react";
import { StudyReel, UserProfile, SubjectType } from "../types";
import {
  Film,
  CheckCircle,
  ThumbsUp,
  ExternalLink,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  HelpCircle,
  Zap,
  Calculator,
  Check,
  MessageCircleQuestion,
  Loader2,
} from "lucide-react";
import { triggerCorrectAnswerSparkles } from "../utils/confetti";
import { postJSON, isValidLink } from "../utils/api";
import { pointsFor } from "../utils/scoring";
import { getLibraryReels } from "../../api/_lib/reelsLibrary";
import { FormulaSpot } from "./FormulaSpot";
import { useDeviceLayout } from "../hooks/useDeviceLayout";

interface ReelPlayerProps {
  profile: UserProfile;
  onUpdatePointsAndStreak: (pointsToAdd: number, correctIncrement?: boolean) => void;
  onReelWatched: () => void;
  onFormulaSolved: () => void;
  onVideoPlayStateChange?: (isPlaying: boolean) => void;
  onAskAboutReel?: (question: string) => void;
}

const YT_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const DEFAULT_SOURCE = { title: "Khan Academy", url: "https://www.khanacademy.org" };

// Makes sure a reel from the server has everything the UI needs, so one bad
// AI reel can never crash the page.
function sanitizeReel(r: any): StudyReel | null {
  if (!r || typeof r.title !== "string" || typeof r.concept !== "string") return null;
  const q = r.microQuiz;
  const quizOk =
    q && typeof q.question === "string" && Array.isArray(q.options) && q.options.length === 4 &&
    Number.isInteger(q.answerIndex) && q.answerIndex >= 0 && q.answerIndex < 4;
  return {
    id: String(r.id || `reel-${Math.random().toString(36).slice(2)}`),
    title: r.title,
    subject: r.subject,
    topic: String(r.topic || ""),
    board: String(r.board || ""),
    duration: String(r.duration || ""),
    concept: r.concept,
    youtubeId: YT_ID_RE.test(String(r.youtubeId)) ? r.youtubeId : "",
    source: isValidLink(r.source) ? r.source : DEFAULT_SOURCE,
    microQuiz: quizOk
      ? { question: q.question, options: q.options.map(String), answerIndex: q.answerIndex, explanation: String(q.explanation || "") }
      : {
          question: `What is the key idea of "${r.title}"?`,
          options: [String(r.concept).slice(0, 90), "It has no use in exams", "It only applies to memorisation", "None of the above"],
          answerIndex: 0,
          explanation: r.concept,
        },
  };
}

function libraryReels(subjects: string[]): StudyReel[] {
  return getLibraryReels(subjects).map(sanitizeReel).filter(Boolean) as StudyReel[];
}

export const ReelPlayer: React.FC<ReelPlayerProps> = ({
  profile,
  onUpdatePointsAndStreak,
  onReelWatched,
  onFormulaSolved,
  onVideoPlayStateChange,
  onAskAboutReel,
}) => {
  // Phone upright: video on top, text below. Tablet/laptop/phone sideways:
  // video on the left, text and buttons on the right.
  const layout = useDeviceLayout();
  const sideBySide = layout.wide;

  const [activeSubTab, setActiveSubTab] = useState<"reels" | "formula">("reels");
  const [selectedSubjectTab, setSelectedSubjectTab] = useState<string>("All");
  const [formulaSubject, setFormulaSubject] = useState<SubjectType | undefined>(undefined);

  const subjectTabs = ["All", ...profile.selectedSubjects];

  const subjectsFor = useCallback(
    (tab: string): string[] => (tab === "All" ? profile.selectedSubjects : [tab]),
    [profile.selectedSubjects]
  );

  // Feed state - starts with verified library reels so it is NEVER empty.
  const [reels, setReels] = useState<StudyReel[]>(() => libraryReels(profile.selectedSubjects));
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentIndexRef = useRef(0);
  currentIndexRef.current = currentIndex;

  const [aiStatus, setAiStatus] = useState<"idle" | "loading" | "added" | "unavailable">("idle");
  const requestIdRef = useRef(0);
  const seenTitlesRef = useRef<string[]>([]);

  const [showQuiz, setShowQuiz] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [likedReels, setLikedReels] = useState<Record<string, boolean>>({});
  const likeAwardedRef = useRef<Set<string>>(new Set());
  const [aiDeepDive, setAiDeepDive] = useState<{ text: string; citations: Array<{ title: string; url: string }>; query: string } | null>(null);
  const [deepDiveLoading, setDeepDiveLoading] = useState(false);

  const activeReel: StudyReel | undefined = reels[currentIndex];

  // Fetch fresh AI reels in the background and slot them in right after the
  // reel the student is currently watching.
  const fetchAiReels = useCallback(
    async (tab: string) => {
      const requestId = ++requestIdRef.current;
      setAiStatus("loading");
      const data = await postJSON<any>(
        "/api/reels/generate",
        { board: profile.board, subjects: subjectsFor(tab), count: 4, avoidTitles: seenTitlesRef.current.slice(-20) },
        45_000
      );
      if (requestId !== requestIdRef.current) return; // a newer request replaced this one

      const fresh =
        data?.success && data.source === "gemini-ai" && Array.isArray(data.reels)
          ? (data.reels.map(sanitizeReel).filter(Boolean) as StudyReel[])
          : [];

      if (fresh.length === 0) {
        setAiStatus("unavailable");
        return;
      }
      fresh.forEach((r) => seenTitlesRef.current.push(r.title));
      setReels((prev) => {
        const at = Math.min(prev.length, currentIndexRef.current + 1);
        return [...prev.slice(0, at), ...fresh, ...prev.slice(at)];
      });
      setAiStatus("added");
    },
    [profile.board, subjectsFor]
  );

  const resetReelOverlays = () => {
    setShowQuiz(false);
    setAiDeepDive(null);
    setDeepDiveLoading(false);
  };

  const loadFeed = useCallback(
    (tab: string) => {
      setReels(libraryReels(subjectsFor(tab)));
      setCurrentIndex(0);
      resetReelOverlays();
      fetchAiReels(tab);
    },
    [subjectsFor, fetchAiReels]
  );

  // (Re)load whenever board or subjects change.
  const subjectsKey = profile.selectedSubjects.join(",");
  useEffect(() => {
    const tab = selectedSubjectTab === "All" || profile.selectedSubjects.includes(selectedSubjectTab as SubjectType)
      ? selectedSubjectTab
      : "All";
    if (tab !== selectedSubjectTab) setSelectedSubjectTab(tab);
    loadFeed(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.board, subjectsKey]);

  // Tell the app a video is on screen (keeps the study timer running).
  useEffect(() => {
    onVideoPlayStateChange?.(activeSubTab === "reels" && !!activeReel?.youtubeId);
  }, [activeSubTab, activeReel?.youtubeId, onVideoPlayStateChange]);

  useEffect(() => () => onVideoPlayStateChange?.(false), [onVideoPlayStateChange]);

  const goTo = (index: number) => {
    setCurrentIndex(index);
    resetReelOverlays();
  };

  const handleNext = () => {
    onReelWatched();
    if (currentIndex >= reels.length - 1) {
      // End of feed: add another shuffled round of library reels so the
      // student is never stuck, and ask the AI for more.
      setReels((prev) => [...prev, ...libraryReels(subjectsFor(selectedSubjectTab)).map((r) => ({ ...r, id: `${r.id}-${Date.now()}` }))]);
      if (aiStatus !== "loading") fetchAiReels(selectedSubjectTab);
    } else if (currentIndex >= reels.length - 3 && aiStatus !== "loading") {
      fetchAiReels(selectedSubjectTab);
    }
    goTo(currentIndex + 1);
  };

  const handlePrev = () => {
    if (currentIndex > 0) goTo(currentIndex - 1);
  };

  // Swipe left/right on phones (horizontal, so it never fights page scrolling).
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  // Keyboard arrows on computers.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (activeSubTab !== "reels" || showQuiz || aiDeepDive || deepDiveLoading) return;
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const toggleLike = (id: string) => {
    const isLiked = !likedReels[id];
    setLikedReels((prev) => ({ ...prev, [id]: isLiked }));
    if (isLiked && !likeAwardedRef.current.has(id)) {
      likeAwardedRef.current.add(id);
      onUpdatePointsAndStreak(15); // just points - liking is not a quiz answer
    }
  };

  const selectedOption = activeReel ? answers[activeReel.id] : undefined;
  const quizSubmitted = selectedOption !== undefined;

  const handleAnswerSubmit = (optionIndex: number) => {
    if (!activeReel || quizSubmitted) return;
    setAnswers((prev) => ({ ...prev, [activeReel.id]: optionIndex }));
    const isCorrect = optionIndex === activeReel.microQuiz.answerIndex;
    if (isCorrect) {
      triggerCorrectAnswerSparkles();
      onUpdatePointsAndStreak(pointsFor(100, profile), true);
    } else {
      onUpdatePointsAndStreak(0, false);
    }
  };

  const handleGetAiDeepDive = async () => {
    if (!activeReel) return;
    const reel = activeReel;
    setShowQuiz(false);
    setAiDeepDive(null);
    setDeepDiveLoading(true);
    const data = await postJSON<any>("/api/sources/verify", { query: `${reel.subject} ${reel.topic}: ${reel.title}` }, 35_000);
    const citations = Array.isArray(data?.citations) ? data.citations.filter(isValidLink) : [];
    setAiDeepDive(
      data?.success && typeof data.verificationText === "string"
        ? { text: data.verificationText, citations: citations.length ? citations : [reel.source], query: data.query || reel.title }
        : {
            text: `${reel.concept}\n\nThe AI fact-checker couldn't be reached right now, so here is the reel's summary. Use the sources below to read more.`,
            citations: [
              reel.source,
              { title: `Google Scholar: ${reel.topic || reel.title}`, url: `https://scholar.google.com/scholar?q=${encodeURIComponent(reel.topic || reel.title)}` },
            ],
            query: reel.title,
          }
    );
    setDeepDiveLoading(false);
  };

  const askAboutReel = () => {
    if (!activeReel || !onAskAboutReel) return;
    onAskAboutReel(
      `Explain "${activeReel.title}" (${activeReel.subject}${activeReel.topic ? ` - ${activeReel.topic}` : ""}) in simple words with one worked example, like you would for my exam.`
    );
  };

  const closeOverlays = () => {
    setShowQuiz(false);
    setAiDeepDive(null);
    setDeepDiveLoading(false);
  };

  return (
    <div className={`${sideBySide && activeSubTab === "reels" ? "max-w-6xl" : "max-w-3xl"} mx-auto py-1 sm:py-2 space-y-3 sm:space-y-4`}>
      {/* Reels vs Formula switcher */}
      <div className="bg-slate-900/90 border border-cyan-500/30 p-1.5 rounded-2xl flex items-center justify-center gap-2 max-w-md mx-auto shadow-lg">
        <button
          onClick={() => setActiveSubTab("reels")}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 ${
            activeSubTab === "reels"
              ? "bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-slate-950 shadow-md shadow-cyan-500/20"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Film className="w-4 h-4" /> AI Study Reels
        </button>
        <button
          onClick={() => setActiveSubTab("formula")}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 ${
            activeSubTab === "formula"
              ? "bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 shadow-md shadow-yellow-500/20"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Calculator className="w-4 h-4" /> Formula Spot
        </button>
      </div>

      {activeSubTab === "reels" && (
        <>
          {/* Subject filter (scrolls sideways on phones) */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none max-w-2xl mx-auto px-1">
            <span className="text-[11px] font-mono uppercase text-slate-400 font-bold mr-1 flex-shrink-0">Subjects:</span>
            {subjectTabs.map((subj) => (
              <button
                key={subj}
                onClick={() => {
                  setSelectedSubjectTab(subj);
                  loadFeed(subj);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-all whitespace-nowrap flex-shrink-0 ${
                  selectedSubjectTab === subj
                    ? "bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-emerald-400 text-slate-950 shadow-md shadow-cyan-500/20"
                    : "bg-slate-900/90 text-slate-300 hover:text-slate-100 hover:bg-slate-800 border border-slate-800"
                }`}
              >
                {subj}
              </button>
            ))}
          </div>

          <div className={sideBySide ? "" : "max-w-2xl mx-auto"}>
            {!activeReel ? (
              <div className="min-h-[300px] flex flex-col items-center justify-center p-8 text-center bg-slate-900 rounded-3xl border border-slate-800">
                <Film className="w-12 h-12 text-cyan-400 mb-3" />
                <h3 className="text-slate-200 font-bold text-lg">Loading reels...</h3>
                <button
                  onClick={() => loadFeed(selectedSubjectTab)}
                  className="mt-4 px-6 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" /> Refresh Feed
                </button>
              </div>
            ) : (
              <div
                className={`rounded-3xl overflow-hidden bg-slate-950 border-2 border-cyan-500/40 shadow-2xl shadow-cyan-500/20 ${
                  sideBySide ? "grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" : ""
                }`}
              >
                {/* Video - nothing overlaps it, so YouTube's play/unmute controls stay tappable */}
                <div className={sideBySide ? "bg-black flex items-center" : "bg-black"}>
                <div className={`relative w-full aspect-video bg-black ${sideBySide ? "" : "max-h-[60dvh]"}`}>
                  {activeReel.youtubeId ? (
                    <iframe
                      key={activeReel.id}
                      src={`https://www.youtube-nocookie.com/embed/${activeReel.youtubeId}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1`}
                      title={activeReel.title}
                      className="absolute inset-0 w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-gradient-to-br from-slate-900 via-cyan-950/40 to-fuchsia-950/40">
                      <Sparkles className="w-10 h-10 text-cyan-400 mb-2" />
                      <p className="text-cyan-200 font-bold">{activeReel.title}</p>
                      <p className="text-slate-400 text-xs mt-1">Text reel - read the concept below</p>
                    </div>
                  )}
                </div>
                </div>

                <div className={sideBySide ? "flex flex-col min-w-0 border-l border-cyan-500/20" : ""}>
                {/* Info + actions (swipe left/right here on phones) */}
                <div className={`p-4 space-y-3 ${sideBySide ? "flex-1" : ""}`} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-cyan-300 border border-cyan-400/50 text-[11px] font-bold uppercase tracking-wider">
                        {activeReel.subject}
                      </span>
                      {activeReel.topic && (
                        <span className="px-2.5 py-0.5 rounded-full bg-fuchsia-950/80 text-fuchsia-300 border border-fuchsia-400/50 text-[11px] font-medium truncate max-w-[180px]">
                          {activeReel.topic}
                        </span>
                      )}
                      {activeReel.id.startsWith("ai-") && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/50 text-[10px] font-bold">
                          ✨ AI
                        </span>
                      )}
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-slate-900 text-slate-400 text-[10px] font-mono border border-slate-700 flex-shrink-0">
                      {currentIndex + 1} / {reels.length}
                    </span>
                  </div>

                  <h2 className="font-extrabold text-base sm:text-lg text-cyan-300 leading-snug">{activeReel.title}</h2>
                  <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/70 p-3 rounded-xl border border-slate-800">
                    💡 <span className="font-semibold text-cyan-200">Core Concept:</span> {activeReel.concept}
                  </p>

                  {/* Action buttons */}
                  <div className="grid grid-cols-4 gap-2">
                    <button
                      onClick={() => toggleLike(activeReel.id)}
                      className={`flex flex-col items-center gap-1 py-2 rounded-xl border text-[10px] font-bold transition-all ${
                        likedReels[activeReel.id]
                          ? "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400"
                          : "bg-slate-900 text-slate-300 border-slate-700 hover:border-fuchsia-400"
                      }`}
                    >
                      <ThumbsUp className="w-5 h-5" /> Like
                    </button>
                    <button
                      onClick={() => {
                        setAiDeepDive(null);
                        setShowQuiz(true);
                      }}
                      className={`flex flex-col items-center gap-1 py-2 rounded-xl border text-[10px] font-bold transition-all ${
                        quizSubmitted
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/60"
                          : "bg-amber-950/60 text-amber-300 border-amber-500/50 hover:bg-amber-900/60"
                      }`}
                    >
                      <HelpCircle className="w-5 h-5" /> {quizSubmitted ? "Quiz ✓" : "Quiz"}
                    </button>
                    <button
                      onClick={askAboutReel}
                      className="flex flex-col items-center gap-1 py-2 rounded-xl border text-[10px] font-bold bg-cyan-950/60 text-cyan-300 border-cyan-500/50 hover:bg-cyan-900/60 transition-all"
                    >
                      <MessageCircleQuestion className="w-5 h-5" /> Ask AI
                    </button>
                    <button
                      onClick={handleGetAiDeepDive}
                      className="flex flex-col items-center gap-1 py-2 rounded-xl border text-[10px] font-bold bg-emerald-950/60 text-emerald-300 border-emerald-500/50 hover:bg-emerald-900/60 transition-all"
                    >
                      <Sparkles className={`w-5 h-5 ${deepDiveLoading ? "animate-spin" : ""}`} /> Deep Dive
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 border-t border-slate-800/80 pt-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      <span className="truncate">
                        Source:{" "}
                        <a href={activeReel.source.url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline font-medium">
                          {activeReel.source.title}
                        </a>
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setFormulaSubject(activeReel.subject);
                        setActiveSubTab("formula");
                      }}
                      className="flex items-center gap-1 text-yellow-300 hover:text-yellow-200 font-mono text-[10px] flex-shrink-0"
                    >
                      <Calculator className="w-3 h-3" /> Practice formula
                    </button>
                  </div>
                </div>

                {/* Prev / Next */}
                <div className="bg-slate-900 px-3 py-3 border-t border-cyan-500/20 flex items-center justify-between gap-2">
                  <button
                    onClick={handlePrev}
                    disabled={currentIndex === 0}
                    className="flex items-center gap-1 px-3 sm:px-4 py-2.5 rounded-xl bg-slate-800 disabled:opacity-40 text-slate-200 text-xs font-semibold hover:bg-slate-700 transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" /> Prev
                  </button>

                  <div className="text-[10px] font-mono text-center text-slate-400 flex items-center gap-1 min-w-0">
                    {aiStatus === "loading" && (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin text-cyan-400 flex-shrink-0" />
                        <span className="truncate">AI reels coming...</span>
                      </>
                    )}
                    {aiStatus === "added" && <span className="text-emerald-400 truncate">✨ New AI reels added</span>}
                    {aiStatus === "unavailable" && (
                      <button onClick={() => fetchAiReels(selectedSubjectTab)} className="text-slate-400 hover:text-cyan-300 truncate underline">
                        Library reels · retry AI
                      </button>
                    )}
                  </div>

                  <button
                    onClick={handleNext}
                    className="flex items-center gap-1 px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-slate-950 text-xs font-bold uppercase tracking-wider hover:brightness-110 shadow-md shadow-cyan-500/20 transition-all"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                </div>
              </div>
            )}
          </div>

          {/* Micro quiz / deep dive popups */}
          {(showQuiz || deepDiveLoading || aiDeepDive) && activeReel && (
            <div
              className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md"
              onClick={(e) => {
                if (e.target === e.currentTarget) closeOverlays();
              }}
            >
              {showQuiz && (
                <div className="w-full max-w-lg p-5 sm:p-6 rounded-3xl bg-slate-900 border-2 border-yellow-500/80 shadow-2xl text-slate-100 max-h-[88dvh] overflow-y-auto overscroll-contain animate-fadeIn">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <Zap className="w-6 h-6 text-yellow-400 fill-yellow-400" />
                      <div>
                        <h4 className="font-extrabold text-base text-yellow-300">Reel Micro Quiz</h4>
                        <p className="text-[11px] text-slate-400 font-mono">+{pointsFor(100, profile)} PTS if correct</p>
                      </div>
                    </div>
                    <button onClick={() => setShowQuiz(false)} className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700">
                      Close ✕
                    </button>
                  </div>

                  <p className="text-sm sm:text-base font-bold text-slate-100 mb-4 bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
                    ❓ {activeReel.microQuiz.question}
                  </p>

                  <div className="space-y-2.5 mb-4">
                    {activeReel.microQuiz.options.map((opt, idx) => {
                      let btnStyle = "bg-slate-950 border-slate-800 text-slate-200 hover:border-yellow-500/60";
                      if (quizSubmitted) {
                        if (idx === activeReel.microQuiz.answerIndex) btnStyle = "bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold";
                        else if (selectedOption === idx) btnStyle = "bg-rose-500/20 border-rose-400 text-rose-300";
                        else btnStyle = "bg-slate-950/50 border-slate-900 text-slate-500 opacity-60";
                      }
                      return (
                        <button
                          key={idx}
                          onClick={() => handleAnswerSubmit(idx)}
                          disabled={quizSubmitted}
                          className={`w-full text-left p-3.5 rounded-2xl border text-sm font-semibold transition-all flex items-center justify-between gap-2 ${btnStyle}`}
                        >
                          <span className="flex items-center gap-3">
                            <span className="w-7 h-7 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center font-mono text-xs text-yellow-400 flex-shrink-0 font-bold">
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span>{opt}</span>
                          </span>
                          {quizSubmitted && idx === activeReel.microQuiz.answerIndex && <Check className="w-5 h-5 text-emerald-400 flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && (
                    <div
                      className={`p-4 rounded-2xl border text-sm leading-relaxed animate-fadeIn ${
                        selectedOption === activeReel.microQuiz.answerIndex
                          ? "bg-emerald-950/80 border-emerald-500/60 text-emerald-200"
                          : "bg-rose-950/60 border-rose-500/50 text-slate-200"
                      }`}
                    >
                      <p className="font-extrabold mb-2">
                        {selectedOption === activeReel.microQuiz.answerIndex ? "🎉 Correct! Combo boosted!" : "❌ Not quite - here's why:"}
                      </p>
                      <p className="text-slate-200 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                        💡 <span className="font-bold text-cyan-300">Explanation:</span> {activeReel.microQuiz.explanation}
                      </p>
                    </div>
                  )}

                  <div className="mt-5 flex justify-end">
                    <button
                      onClick={() => setShowQuiz(false)}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider"
                    >
                      Continue Watching
                    </button>
                  </div>
                </div>
              )}

              {!showQuiz && (deepDiveLoading || aiDeepDive) && (
                <div className="w-full max-w-xl p-5 sm:p-6 rounded-3xl bg-slate-900 border-2 border-emerald-500/80 shadow-2xl text-slate-100 max-h-[88dvh] overflow-y-auto overscroll-contain animate-fadeIn">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-6 h-6 text-emerald-400" />
                      <div>
                        <h4 className="font-extrabold text-base text-emerald-300">AI Deep Dive & Sources</h4>
                        <p className="text-[11px] text-slate-400 font-mono">Fact-checked with Google Search</p>
                      </div>
                    </div>
                    <button onClick={closeOverlays} className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700">
                      Close ✕
                    </button>
                  </div>

                  {deepDiveLoading ? (
                    <div className="py-12 text-center flex flex-col items-center justify-center space-y-4">
                      <div className="w-10 h-10 rounded-full border-4 border-emerald-500/30 border-t-emerald-400 animate-spin" />
                      <p className="text-emerald-300 font-mono text-sm font-bold animate-pulse">Checking trusted sources...</p>
                    </div>
                  ) : aiDeepDive ? (
                    <div className="space-y-4">
                      <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/30">
                        <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold block mb-2">Topic: {aiDeepDive.query}</span>
                        <p className="text-sm text-slate-200 whitespace-pre-line leading-relaxed">{aiDeepDive.text}</p>
                      </div>
                      <div className="border-t border-slate-800 pt-4">
                        <p className="text-xs font-bold text-cyan-400 font-mono mb-3 flex items-center gap-1.5">
                          <CheckCircle className="w-4 h-4 text-emerald-400" /> Sources:
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {aiDeepDive.citations.map((c, idx) => (
                            <a
                              key={idx}
                              href={c.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/50 text-cyan-300 text-xs flex items-center justify-between gap-2 font-mono"
                            >
                              <span className="truncate">• {c.title}</span>
                              <ExternalLink className="w-3.5 h-3.5 flex-shrink-0 text-cyan-400" />
                            </a>
                          ))}
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <button
                          onClick={closeOverlays}
                          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs uppercase tracking-wider"
                        >
                          Back to Lesson
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {activeSubTab === "formula" && (
        <FormulaSpot
          key={formulaSubject || "default"}
          profile={profile}
          onUpdatePointsAndStreak={onUpdatePointsAndStreak}
          onFormulaSolved={onFormulaSolved}
          initialSubject={formulaSubject}
          compact
        />
      )}
    </div>
  );
};
