import React, { useState } from "react";
import { UserProfile, BoardType, SubjectType } from "../types";
import { Sparkles, BookOpen, GraduationCap, Check, ArrowRight, ShieldCheck, Zap, RefreshCw } from "lucide-react";

interface ProfileSetupScreenProps {
  currentProfile: UserProfile;
  onSaveProfileAndPlan: (updatedProfile: UserProfile, aiPlan: any) => void;
  onSkipToHub?: () => void;
}

const BOARDS: BoardType[] = [
  "CBSE",
  "ICSE",
  "IB Diploma",
  "AP / US High School",
  "GCSE / A-Levels",
  "State Boards"
];

const GRADES = ["Grade 9", "Grade 10", "Grade 11", "Grade 12 / Senior"];

const ALL_SUBJECTS: SubjectType[] = [
  "Physics",
  "Chemistry",
  "Mathematics",
  "Biology",
  "Computer Science",
  "Economics"
];

export const ProfileSetupScreen: React.FC<ProfileSetupScreenProps> = ({
  currentProfile,
  onSaveProfileAndPlan,
  onSkipToHub
}) => {
  const [username, setUsername] = useState(currentProfile.username || "CyberStudent");
  const [board, setBoard] = useState<BoardType>(currentProfile.board || "CBSE");
  const [grade, setGrade] = useState<string>(currentProfile.grade || "Grade 11");
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectType[]>(
    currentProfile.selectedSubjects.length > 0
      ? currentProfile.selectedSubjects
      : ["Physics", "Chemistry", "Mathematics"]
  );

  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [aiPlan, setAiPlan] = useState<{
    headline: string;
    focusAreas: string[];
    weeklyGoalMins: number;
    targetExams: string[];
    aiTip: string;
  } | null>(null);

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
    try {
      const res = await fetch("/api/studyplan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          board,
          grade,
          subjects: selectedSubjects
        })
      });
      const data = await res.json();
      if (data.success && data.plan) {
        setAiPlan(data.plan);
      }
    } catch (err) {
      console.log("Plan generation using curated curriculum schema:", err);
    } finally {
      setGeneratingPlan(false);
    }
  };

  const handleCompleteSetup = () => {
    const updated: UserProfile = {
      ...currentProfile,
      username,
      board,
      grade,
      selectedSubjects
    };
    onSaveProfileAndPlan(updated, aiPlan);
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

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Goal: {aiPlan.weeklyGoalMins} active mins/week</span>
              <span className="text-emerald-400 font-bold">Exams: {aiPlan.targetExams.join(", ")}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
