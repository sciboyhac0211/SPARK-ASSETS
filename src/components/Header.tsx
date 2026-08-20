import React, { useState } from "react";
import { UserProfile, BoardType, SubjectType } from "../types";
import { AVAILABLE_BOARDS, AVAILABLE_SUBJECTS, GRADES } from "../data/boardsAndSubjects";
import {
  Flame,
  Zap,
  Award,
  Sun,
  Moon,
  Code2,
  BookOpen,
  ChevronDown,
  Clock,
  Sparkles,
  Smartphone,
  Trophy,
  BarChart2,
  Film
} from "lucide-react";

interface HeaderProps {
  profile: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenDevPortal: () => void;
  onOpenDownloadModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  onUpdateProfile,
  activeTab,
  setActiveTab,
  onOpenDevPortal,
  onOpenDownloadModal
}) => {
  const [showBoardModal, setShowBoardModal] = useState(false);

  const toggleTheme = () => {
    const nextTheme = profile.theme === "dark" ? "light" : "dark";
    onUpdateProfile({ theme: nextTheme });
  };

  const handleBoardChange = (board: BoardType) => {
    onUpdateProfile({ board });
    setShowBoardModal(false);
  };

  const handleSubjectToggle = (subj: SubjectType) => {
    let current = [...profile.selectedSubjects];
    if (current.includes(subj)) {
      if (current.length > 1) {
        current = current.filter((s) => s !== subj);
      }
    } else {
      current.push(subj);
    }
    onUpdateProfile({ selectedSubjects: current });
  };

  // Screen time ratio calculation
  const ratio =
    profile.screenTime.socialMediaMinutes > 0
      ? (profile.screenTime.activeAppMinutes / profile.screenTime.socialMediaMinutes).toFixed(1)
      : profile.screenTime.activeAppMinutes > 0
      ? profile.screenTime.activeAppMinutes.toFixed(1)
      : "0.0";

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-opacity-80 transition-colors border-b border-cyan-500/20 dark:bg-slate-950/85 dark:border-cyan-500/30 bg-slate-900/90 text-slate-100">
      {/* Top Status Bar */}
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Left: Brand + Board Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab("reels")}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 via-fuchsia-500 to-emerald-400 p-0.5 shadow-lg shadow-cyan-500/30 animate-pulse">
              <div className="w-full h-full bg-slate-950 rounded-[7px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-cyan-400" />
              </div>
            </div>
            <div>
              <span className="font-extrabold text-sm sm:text-base tracking-wide bg-gradient-to-r from-amber-300 via-cyan-400 to-fuchsia-400 bg-clip-text text-transparent uppercase">
                Smart Practice & AI Reel Knowledge
              </span>
            </div>
          </div>

          {/* Board Selector Pill */}
          <button
            onClick={() => setShowBoardModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 transition-all text-xs font-semibold"
          >
            <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
            <span>{profile.board}</span>
            <span className="text-slate-400">({profile.grade})</span>
            <ChevronDown className="w-3 h-3 text-cyan-400" />
          </button>
        </div>

        {/* Right: Gamification Badges (Points, Multiplier, Streak, Screen Ratio, Dev Portal, Theme) */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Points Badge */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-950/70 border border-cyan-500/50 text-cyan-300 font-mono font-bold shadow-sm shadow-cyan-500/20">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400 animate-bounce" />
            <span>{profile.points.toLocaleString()} PTS</span>
          </div>

          {/* Combo Multiplier */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-fuchsia-950/70 border border-fuchsia-500/50 text-fuchsia-300 font-mono font-bold">
            <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>{profile.comboMultiplier.toFixed(1)}x MULTI</span>
          </div>

          {/* Streak Indicator */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-950/70 border border-amber-500/50 text-amber-300 font-bold shadow-sm shadow-amber-500/20">
            <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
            <span>{profile.streakDays}-DAY STREAK</span>
          </div>

          {/* Social vs Active Ratio */}
          <div
            onClick={() => setActiveTab("screentime")}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 cursor-pointer hover:bg-emerald-900/80 font-mono"
            title="Active App Study vs Social Media Ratio"
          >
            <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ratio {ratio}x</span>
          </div>

          {/* Download App Button */}
          <button
            onClick={onOpenDownloadModal}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-fuchsia-950 to-pink-950 hover:from-fuchsia-900 hover:to-pink-900 border border-fuchsia-500/50 text-fuchsia-300 text-xs font-bold transition-all shadow-sm shadow-fuchsia-500/20"
            title="Download Standalone Mobile App (PWA / APK)"
          >
            <Smartphone className="w-3.5 h-3.5 text-fuchsia-400 animate-pulse" />
            <span>Download App 📱</span>
          </button>

          {/* Developer API Portal Button */}
          <button
            onClick={onOpenDevPortal}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-900/40 hover:bg-purple-800/60 border border-purple-500/40 text-purple-200 text-xs font-mono transition-all"
            title="Developer API & Integration Drawer"
          >
            <Code2 className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden lg:inline">DEV API</span>
          </button>

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all"
            title="Switch Neon Futuristic Theme"
          >
            {profile.theme === "dark" ? (
              <Sun className="w-4 h-4 text-yellow-300" />
            ) : (
              <Moon className="w-4 h-4 text-cyan-300" />
            )}
          </button>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="max-w-7xl mx-auto px-4 overflow-x-auto scrollbar-none border-t border-slate-800/60">
        <nav className="flex items-center gap-1 py-1.5 min-w-max">
          {[
            { id: "reels", label: "AI Study Reels", icon: Film, badge: "Shorts" },
            { id: "formula", label: "Formula Spot", icon: Zap, badge: "Solve" },
            { id: "quiz", label: "1-by-1 Rapid Quiz", icon: Award, badge: "AI" },
            { id: "screentime", label: "Screen Time Sync", icon: Smartphone, badge: "Social" },
            { id: "leaderboard", label: "Local Leaderboard", icon: Trophy, badge: "Friends" },
            { id: "dashboard", label: "Personal Dashboard", icon: BarChart2, badge: "Stats" }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all relative ${
                  isActive
                    ? "bg-gradient-to-r from-cyan-500/20 via-fuchsia-500/20 to-emerald-500/20 text-cyan-300 border border-cyan-400/50 shadow-md shadow-cyan-500/10"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-cyan-400 animate-pulse" : "text-slate-400"}`} />
                <span>{tab.label}</span>
                <span
                  className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                    isActive ? "bg-cyan-500/30 text-cyan-200" : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {tab.badge}
                </span>
                {isActive && (
                  <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-emerald-400 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Board & Subject Selection Modal */}
      {showBoardModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl shadow-cyan-500/20 text-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-cyan-400" />
                <h3 className="font-bold text-lg text-cyan-300">Choose Education Board & Subjects</h3>
              </div>
              <button
                onClick={() => setShowBoardModal(false)}
                className="text-slate-400 hover:text-slate-200 font-bold px-2"
              >
                ✕
              </button>
            </div>

            {/* Board Selection */}
            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
                Select Curriculum Board
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {AVAILABLE_BOARDS.map((b) => (
                  <button
                    key={b}
                    onClick={() => handleBoardChange(b)}
                    className={`p-2.5 rounded-xl border text-xs font-medium text-left transition-all ${
                      profile.board === b
                        ? "bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold shadow-sm shadow-cyan-500/30"
                        : "bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-cyan-500/40"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            {/* Grade Selection */}
            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
                Select Class / Grade Level
              </label>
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
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Subjects Selection */}
            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
                Active Subjects in Syllabus
              </label>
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
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/30 hover:brightness-110"
              >
                Apply Syllabus Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
