import React, { useState } from "react";
import { UserProfile, BoardType, SubjectType } from "../types";
import { AVAILABLE_BOARDS, AVAILABLE_SUBJECTS, GRADES } from "../data/boardsAndSubjects";
import { getEffectiveMultiplier, getScreenTimeStatus } from "../utils/scoring";
import {
  Flame,
  Zap,
  Award,
  Sun,
  Moon,
  Code2,
  BookOpen,
  ChevronDown,
  Sparkles,
  Smartphone,
  Trophy,
  BarChart2,
  Film,
  MessageCircleQuestion,
  Download,
} from "lucide-react";

interface HeaderProps {
  profile: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenDevPortal: () => void;
  onOpenDownloadModal: () => void;
}

const TABS = [
  { id: "reels", label: "Reels", icon: Film },
  { id: "doubts", label: "Ask AI", icon: MessageCircleQuestion },
  { id: "quiz", label: "Rapid Quiz", icon: Award },
  { id: "formula", label: "Formulas", icon: Zap },
  { id: "dashboard", label: "Dashboard", icon: BarChart2 },
  { id: "leaderboard", label: "Leaderboard", icon: Trophy },
  { id: "screentime", label: "Screen Time", icon: Smartphone },
];

export const Header: React.FC<HeaderProps> = ({
  profile,
  onUpdateProfile,
  activeTab,
  setActiveTab,
  onOpenDevPortal,
  onOpenDownloadModal,
}) => {
  const [showBoardModal, setShowBoardModal] = useState(false);

  const toggleTheme = () => onUpdateProfile({ theme: profile.theme === "dark" ? "light" : "dark" });

  const handleSubjectToggle = (subj: SubjectType) => {
    let current = [...profile.selectedSubjects];
    if (current.includes(subj)) {
      if (current.length > 1) current = current.filter((s) => s !== subj);
    } else {
      current.push(subj);
    }
    onUpdateProfile({ selectedSubjects: current });
  };

  const screen = getScreenTimeStatus(profile);
  const multiplier = getEffectiveMultiplier(profile);

  return (
    <header className="sticky [@media(max-height:500px)]:static top-0 z-40 backdrop-blur-md bg-slate-950/90 border-b border-cyan-500/30 text-slate-100 pt-[env(safe-area-inset-top)]">
      {/* Top bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <button className="flex items-center gap-2 min-w-0" onClick={() => setActiveTab("reels")} aria-label="Go to reels">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 via-fuchsia-500 to-emerald-400 p-0.5 shadow-lg shadow-cyan-500/30 flex-shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[7px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-cyan-400" />
              </div>
            </div>
            <span className="font-extrabold text-sm sm:text-base tracking-wide bg-gradient-to-r from-amber-300 via-cyan-400 to-fuchsia-400 bg-clip-text text-transparent uppercase truncate">
              <span className="lg:hidden">SPARK</span>
              <span className="hidden lg:inline">Smart Practice & AI Reel Knowledge</span>
            </span>
          </button>

          <button
            onClick={() => setShowBoardModal(true)}
            className="flex items-center gap-1 px-2 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 transition-all text-[11px] font-semibold min-w-0"
          >
            <BookOpen className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
            <span className="truncate max-w-[70px] sm:max-w-none">{profile.board}</span>
            <span className="text-slate-400 hidden sm:inline">({profile.grade})</span>
            <ChevronDown className="w-3 h-3 text-cyan-400 flex-shrink-0" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-cyan-950/70 border border-cyan-500/50 text-cyan-300 font-mono font-bold" title="Points">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>{profile.points.toLocaleString()}</span>
          </div>

          <div
            className="flex items-center gap-1 px-2 py-1 rounded-full bg-amber-950/70 border border-amber-500/50 text-amber-300 font-bold"
            title={`${profile.streakDays}-day study streak`}
          >
            <Flame className={`w-3.5 h-3.5 text-amber-400 ${profile.streakDays > 0 ? "fill-amber-400" : ""}`} />
            <span>{profile.streakDays}</span>
            <span className="hidden sm:inline">-DAY</span>
          </div>

          <div
            className="hidden md:flex items-center gap-1 px-2 py-1 rounded-full bg-fuchsia-950/70 border border-fuchsia-500/50 text-fuchsia-300 font-mono font-bold"
            title="Points multiplier"
          >
            <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>{multiplier.toFixed(1)}x</span>
          </div>

          <button
            onClick={() => setActiveTab("screentime")}
            className="hidden lg:flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-900/80 font-mono"
            title="Study vs social media ratio today"
          >
            <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ratio {screen.ratio.toFixed(1)}x</span>
          </button>

          <button
            onClick={onOpenDownloadModal}
            className="p-1.5 sm:px-2.5 sm:py-1 rounded-full bg-fuchsia-950 hover:bg-fuchsia-900 border border-fuchsia-500/50 text-fuchsia-300 font-bold flex items-center gap-1"
            title="Install the app on your phone"
            aria-label="Install app"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Install</span>
          </button>

          <button
            onClick={onOpenDevPortal}
            className="hidden sm:flex p-1.5 rounded-full bg-purple-900/40 hover:bg-purple-800/60 border border-purple-500/40 text-purple-200"
            title="Developer portal"
            aria-label="Developer portal"
          >
            <Code2 className="w-3.5 h-3.5 text-purple-400" />
          </button>

          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
            title="Switch theme"
            aria-label="Switch theme"
          >
            {profile.theme === "dark" ? <Sun className="w-3.5 h-3.5 text-yellow-300" /> : <Moon className="w-3.5 h-3.5 text-cyan-300" />}
          </button>
        </div>
      </div>

      {/* Tabs - scroll sideways on phones */}
      <div className="max-w-7xl mx-auto px-2 sm:px-4 overflow-x-auto scrollbar-none border-t border-slate-800/60">
        <nav className="flex items-center gap-1 py-1.5 min-w-max">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all relative ${
                  isActive
                    ? "bg-gradient-to-r from-cyan-500/20 via-fuchsia-500/20 to-emerald-500/20 text-cyan-300 border border-cyan-400/50"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-cyan-400" : "text-slate-400"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
          <button
            onClick={onOpenDevPortal}
            className="sm:hidden flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-500 border border-transparent"
          >
            <Code2 className="w-4 h-4" />
            <span>Dev</span>
          </button>
        </nav>
      </div>

      {/* Board & subject settings */}
      {showBoardModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-end sm:items-center justify-center p-3 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowBoardModal(false);
          }}
        >
          <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl text-slate-100 max-h-[88dvh] overflow-y-auto overscroll-contain">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-cyan-400" />
                <h3 className="font-bold text-base sm:text-lg text-cyan-300">Board, Grade & Subjects</h3>
              </div>
              <button onClick={() => setShowBoardModal(false)} className="text-slate-400 hover:text-slate-200 font-bold px-2 text-lg" aria-label="Close">
                ✕
              </button>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Curriculum Board</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {AVAILABLE_BOARDS.map((b: BoardType) => (
                  <button
                    key={b}
                    onClick={() => onUpdateProfile({ board: b })}
                    className={`p-2.5 rounded-xl border text-xs font-medium text-left transition-all ${
                      profile.board === b
                        ? "bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold"
                        : "bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-cyan-500/40"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Grade</label>
              <div className="grid grid-cols-4 gap-2">
                {GRADES.map((g) => (
                  <button
                    key={g}
                    onClick={() => onUpdateProfile({ grade: g })}
                    className={`p-2 rounded-lg border text-xs text-center transition-all ${
                      profile.grade === g
                        ? "bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-300 font-bold"
                        : "bg-slate-800/60 border-slate-700 text-slate-300 hover:border-fuchsia-500/40"
                    }`}
                  >
                    {g.replace("Grade ", "Gr ")}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Subjects</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {AVAILABLE_SUBJECTS.map((s) => {
                  const isSelected = profile.selectedSubjects.includes(s);
                  return (
                    <button
                      key={s}
                      onClick={() => handleSubjectToggle(s)}
                      className={`p-2 rounded-lg border text-xs flex items-center justify-between transition-all ${
                        isSelected
                          ? "bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold"
                          : "bg-slate-800/40 border-slate-700/50 text-slate-400 hover:border-emerald-500/40"
                      }`}
                    >
                      <span>{s}</span>
                      {isSelected ? "✓" : "+"}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowBoardModal(false)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-slate-950 font-bold text-xs uppercase tracking-wider"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
