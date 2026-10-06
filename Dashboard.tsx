import React from "react";
import { UserProfile } from "../types";
import { Flame, Zap, Award, Sparkles, PlayCircle, Trophy } from "lucide-react";
import { localDateKey, daysBetween } from "../utils/streak";
import { getEffectiveMultiplier } from "../utils/scoring";

interface DashboardProps {
  profile: UserProfile;
  onReopenSetup?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ profile, onReopenSetup }) => {
  const accuracy = profile.totalAnswered > 0 ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100) : 0;

  const today = localDateKey();
  const studiedToday = profile.lastStudyDate === today;
  const studiedYesterday = !!profile.lastStudyDate && daysBetween(profile.lastStudyDate, today) === 1;
  const streakMessage = studiedToday
    ? "✅ You've studied today - streak safe! Come back tomorrow."
    : studiedYesterday && profile.streakDays > 0
    ? "⏳ Study today (watch a reel or answer a question) to keep your streak!"
    : "Watch a reel or answer a question to start a new streak today.";

  return (
    <div className="max-w-4xl mx-auto py-2 sm:py-4 space-y-4 sm:space-y-6">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-cyan-950/60 to-fuchsia-950/60 border-2 border-cyan-500/40 rounded-3xl p-5 sm:p-8 shadow-2xl text-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400 text-xs font-bold font-mono">
              {profile.board} • {profile.grade}
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400 text-xs font-bold font-mono">
              TAG: {profile.userTag}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-fuchsia-300 to-emerald-300">
            Welcome back, {profile.username}!
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-lg">
            Your progress is saved on this device. Earn points by watching reels, answering quizzes and solving formula problems!
          </p>

          {onReopenSetup && (
            <button
              onClick={onReopenSetup}
              className="mt-3 px-4 py-1.5 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-bold flex items-center gap-1.5 transition-all shadow-md"
            >
              <Sparkles className="w-3.5 h-3.5" /> Re-customize AI Syllabus Plan
            </button>
          )}
        </div>

        {/* Daily streak */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-amber-500/50 flex flex-col items-center text-center md:max-w-[240px]">
          <Flame className={`w-8 h-8 text-amber-400 mb-1 ${profile.streakDays > 0 ? "fill-amber-400" : ""}`} />
          <p className="font-extrabold text-amber-300 font-mono text-lg">{profile.streakDays}-Day Streak</p>
          <p className="text-[11px] text-slate-400 font-mono">Best: {profile.longestStreak} day{profile.longestStreak === 1 ? "" : "s"}</p>
          <p className="text-[11px] text-slate-300 mt-2 leading-snug">{streakMessage}</p>
        </div>
      </div>

      {/* Key Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Points */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-cyan-500/30 text-slate-100">
          <div className="flex items-center justify-between text-xs text-cyan-400 mb-1">
            <span>Total Points</span>
            <Zap className="w-4 h-4 text-yellow-400 fill-yellow-400" />
          </div>
          <p className="text-2xl font-extrabold font-mono text-cyan-300">{profile.points.toLocaleString()}</p>
          <p className="text-[10px] text-slate-400 mt-1">Multiplier: {getEffectiveMultiplier(profile).toFixed(1)}x</p>
        </div>

        {/* Accuracy */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-fuchsia-500/30 text-slate-100">
          <div className="flex items-center justify-between text-xs text-fuchsia-400 mb-1">
            <span>Accuracy</span>
            <Award className="w-4 h-4 text-fuchsia-400" />
          </div>
          <p className="text-2xl font-extrabold font-mono text-fuchsia-300">{profile.totalAnswered > 0 ? `${accuracy}%` : "-"}</p>
          <p className="text-[10px] text-slate-400 mt-1">{profile.totalCorrect}/{profile.totalAnswered} Correct</p>
        </div>

        {/* Formulas Solved */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-yellow-500/30 text-slate-100">
          <div className="flex items-center justify-between text-xs text-yellow-400 mb-1">
            <span>Formulas Solved</span>
            <Zap className="w-4 h-4 text-yellow-400" />
          </div>
          <p className="text-2xl font-extrabold font-mono text-yellow-300">{profile.formulasSolved}</p>
          <p className="text-[10px] text-slate-400 mt-1">Across syllabus</p>
        </div>

        {/* Reels Watched */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-emerald-500/30 text-slate-100">
          <div className="flex items-center justify-between text-xs text-emerald-400 mb-1">
            <span>Reels Watched</span>
            <PlayCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-extrabold font-mono text-emerald-300">{profile.reelsWatched}</p>
          <p className="text-[10px] text-slate-400 mt-1">{profile.activeStudyMinutes} active mins</p>
        </div>
      </div>

      {/* Daily Achievement Badges Grid */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-cyan-500/30 text-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-400" />
            <h3 className="font-bold text-base text-cyan-300">Achievement Badges</h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {profile.badges.filter((b) => b.unlocked).length} / {profile.badges.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {profile.badges.map((badge) => (
            <div
              key={badge.id}
              className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                badge.unlocked
                  ? "bg-slate-950 border-cyan-500/50 shadow-md shadow-cyan-500/10"
                  : "bg-slate-950/40 border-slate-800/80 opacity-50 grayscale"
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  badge.unlocked ? "bg-cyan-500/20 text-cyan-400 border border-cyan-400/50" : "bg-slate-800 text-slate-500"
                }`}
              >
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-xs text-slate-100 flex items-center gap-1">
                  {badge.name}
                  {badge.unlocked && <span className="text-[10px] text-emerald-400">✓</span>}
                </p>
                <p className="text-[11px] text-slate-400 leading-tight mt-0.5">{badge.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
