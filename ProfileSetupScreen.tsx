import React, { useState } from "react";
import { UserProfile, BoardType, SubjectType } from "../types";
import { Sparkles, Check, ArrowRight, Zap, RefreshCw } from "lucide-react";
import { AVAILABLE_BOARDS as BOARDS, AVAILABLE_SUBJECTS as ALL_SUBJECTS, GRADES } from "../data/boardsAndSubjects";
import { postJSON } from "../utils/api";

interface ProfileSetupScreenProps {
  currentProfile: UserProfile;
  onSaveProfileAndPlan: (updatedProfile: UserProfile) => void;
  onSkipToHub?: () => void;
}

interface StudyPlan {
  headline: string;
  focusAreas: string[];
  weeklyGoalMins: number;
  targetExams: string[];
  aiTip: string;
}

export const ProfileSetupScreen: React.FC<ProfileSetupScreenProps> = ({
  currentProfile,
  onSaveProfileAndPlan,
  onSkipToHub
}) => {
  const [username, setUsername] = useState(currentProfile.username || "CyberStudent");
  const [board, setBoard] = useState<BoardType>(currentProfile.board || "CBSE");
  const [grade, setGrade] = useState<string>(GRADES.includes(currentProfile.grade) ? currentProfile.grade : "Grade 11");
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectType[]>(
    currentProfile.selectedSubjects.length > 0
      ? currentProfile.selectedSubjects
      : ["Physics", "Chemistry", "Mathematics"]
  );

  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [aiPlan, setAiPlan] = useState<StudyPlan | null>(null);
  const [planError, setPlanError] = useState(false);

  const toggleSubject = (subj: SubjectType) => {
    if (selectedSubjects.includes(subj)) {
      if (selectedSubjects.length > 1) {
        setSelectedSubjects(selectedSubjects.filter((s) => s !== subj));
      }
    } else {
      setSelectedSubjects([...selectedSubjects, subj]);
    }
  };

  const handleGeneratePlan = async () => {
    setGeneratingPlan(true);
    setPlanError(false);
    const data = await postJSON<any>(
      "/api/studyplan/generate",
      { username, board, grade, subjects: selectedSubjects },
      30_000
    );
    const p = data?.success ? data.plan : null;
    if (p && typeof p.headline === "string") {
      setAiPlan({
        headline: p.headline,
        focusAreas: Array.isArray(p.focusAreas) ? p.focusAreas.map(String) : [],
        weeklyGoalMins: Number(p.weeklyGoalMins) || 120,
        targetExams: Array.isArray(p.targetExams) ? p.targetExams.map(String) : [],
        aiTip: String(p.aiTip || ""),
      });
    } else {
      setPlanError(true);
    }
    setGeneratingPlan(false);
  };

  const handleCompleteSetup = () => {
    const updated: UserProfile = {
      ...currentProfile,
      username: username.trim().slice(0, 30) || "Student",
      board,
      grade,
      selectedSubjects,
    };
    onSaveProfileAndPlan(updated);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 font-sans relative overflow-hidden">
      {/* Background Neon Glowing Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-fuchsia-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-2xl w-full bg-slate-900 border-2 border-cyan-500/40 rounded-3xl p-6 sm:p-10 shadow-2xl relative z-10 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950 border border-cyan-400/50 text-cyan-300 font-mono text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> AI Syllabus & Plan Customizer
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-fuchsia-300 to-emerald-300">
            Personalize Your AI Study Roadmap
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            Select your curriculum board, grade level, and target subjects so our Gemini AI pipeline can curate verified reels and formula sets!
          </p>
        </div>

        {/* Step 1: Username & Board */}
        <div className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1 font-mono uppercase tracking-wider">
                Student Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={30}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
                placeholder="e.g. Alex_Quantum"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1 font-mono uppercase tracking-wider">
                Grade / Level
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400 font-mono"
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Board Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-2 font-mono uppercase tracking-wider">
              Select Education Board / Curriculum
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {BOARDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBoard(b)}
                  className={`px-3 py-2.5 rounded-xl border text-xs font-mono font-bold transition-all flex items-center justify-between ${
                    board === b
                      ? "bg-cyan-950 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-500/20"
                      : "bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <span>{b}</span>
                  {board === b && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* Subjects Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-2 font-mono uppercase tracking-wider">
              Select Subjects to Study
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ALL_SUBJECTS.map((subj) => {
                const isSelected = selectedSubjects.includes(subj);
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => toggleSubject(subj)}
                    className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all flex items-center justify-between ${
                      isSelected
                        ? "bg-fuchsia-950/80 border-fuchsia-400 text-fuchsia-300 shadow-md shadow-fuchsia-500/20"
                        : "bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    <span>{subj}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-fuchsia-400" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action: Generate AI Customized Plan */}
        <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleGeneratePlan}
            disabled={generatingPlan}
            className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/50 font-bold text-xs flex items-center justify-center gap-2 transition-all font-mono"
          >
            {generatingPlan ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                <span>Crafting AI Plan...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>Generate Custom AI Study Plan</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCompleteSetup}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-emerald-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 hover:brightness-110 transition-all"
          >
            <span>Confirm & Enter Study Hub</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* AI Generated Plan Preview Card */}
        {aiPlan && (
          <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-950 via-cyan-950/50 to-slate-950 border border-cyan-500/50 text-slate-200 animate-fadeIn space-y-3">
            <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs font-mono">
              <Zap className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <span>AI Customized Syllabus Plan Ready</span>
            </div>

            <p className="text-sm font-extrabold text-cyan-200">{aiPlan.headline}</p>

            <div className="space-y-1.5 text-xs text-slate-300 font-mono">
              <p className="text-[11px] text-slate-400 uppercase font-bold">Focus Roadmap:</p>
              {aiPlan.focusAreas.map((area, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold">•</span>
                  <span>{area}</span>
                </div>
              ))}
            </div>

            {aiPlan.aiTip && <p className="text-xs text-amber-200">💡 {aiPlan.aiTip}</p>}

            <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] font-mono text-slate-400">
              <span>Goal: {aiPlan.weeklyGoalMins} mins/week</span>
              {aiPlan.targetExams.length > 0 && <span className="text-emerald-400 font-bold">Exams: {aiPlan.targetExams.join(", ")}</span>}
            </div>
          </div>
        )}

        {planError && !aiPlan && (
          <p className="text-xs text-rose-300 text-center">Couldn't create a plan right now - you can still continue and try again later from the Dashboard.</p>
        )}

        {onSkipToHub && (
          <div className="text-center">
            <button type="button" onClick={onSkipToHub} className="text-xs text-slate-500 hover:text-slate-300 underline">
              Skip for now
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
