import React, { useState } from "react";
import { UserProfile } from "../types";
import { Smartphone, Clock, ShieldCheck, AlertTriangle, Zap, RefreshCw, BarChart, ArrowUpRight, ArrowDownRight, Sparkles } from "lucide-react";

interface ScreenTimeTrackerProps {
  profile: UserProfile;
  onUpdateScreenTime: (socialMins: number, activeAppMins: number) => void;
  isActiveTimerRunning?: boolean;
  onResetStats?: () => void;
}

export const ScreenTimeTracker: React.FC<ScreenTimeTrackerProps> = ({
  profile,
  onUpdateScreenTime,
  isActiveTimerRunning = false,
  onResetStats
}) => {
  const [socialInput, setSocialInput] = useState(profile.screenTime.socialMediaMinutes.toString());
  const [synced, setSynced] = useState(false);

  const socialMins = profile.screenTime.socialMediaMinutes;
  const activeMins = profile.screenTime.activeAppMinutes;

  const ratio = socialMins > 0 ? (activeMins / socialMins).toFixed(2) : activeMins > 0 ? activeMins.toFixed(2) : "0.00";
  const ratioNum = parseFloat(ratio);

  // Multiplier modifier: If active > social => bonus multiplier! If social > active => point penalty!
  let statusText = "Balanced Focus";
  let statusColor = "text-yellow-400 border-yellow-500/40 bg-yellow-950/40";
  let multiplierImpact = "1.0x (Standard Multiplier)";

  if (socialMins === 0 && activeMins === 0) {
    statusText = "⚡ Ready to Start Learning!";
    statusColor = "text-cyan-400 border-cyan-500/40 bg-cyan-950/40";
    multiplierImpact = "1.0x (Standard Multiplier - Start study timer to boost!)";
  } else if (ratioNum >= 1.5) {
    statusText = "🔥 Cyber Focus God (+0.5x Multiplier Bonus!)";
    statusColor = "text-emerald-400 border-emerald-500/50 bg-emerald-950/40";
    multiplierImpact = "+0.5x Multiplier Boost Unlocked!";
  } else if (ratioNum < 0.8) {
    statusText = "⚠️ High Social Screen Time (Point Multiplier Penalized -0.3x)";
    statusColor = "text-rose-400 border-rose-500/50 bg-rose-950/40";
    multiplierImpact = "-0.3x Multiplier Penalty! Watch more AI Reels to recover!";
  }

  const handleSync = () => {
    const parsed = parseInt(socialInput, 10) || 0;
    onUpdateScreenTime(parsed, activeMins);
    setSynced(true);
    setTimeout(() => setSynced(false), 3000);
  };

  const handleSimulateWatchLesson = (mins: number) => {
    onUpdateScreenTime(socialMins, activeMins + mins);
  };

  const totalSecs = profile.screenTime.activeAppSeconds !== undefined
    ? profile.screenTime.activeAppSeconds
    : Math.round(activeMins * 60);
  const displayMins = Math.floor(totalSecs / 60);
  const displaySecs = totalSecs % 60;
  const formattedTimer = `${displayMins.toString().padStart(2, "0")}:${displaySecs.toString().padStart(2, "0")}`;

  return (
    <div className="max-w-3xl mx-auto py-4">
      {/* Card Wrapper */}
      <div className="bg-slate-900 border-2 border-emerald-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-emerald-500/10 text-slate-100">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between pb-4 border-b border-slate-800 mb-6 gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-950 border border-emerald-500/50">
              <Smartphone className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-emerald-300">Phone Screen Time & Social Sync</h2>
              <p className="text-xs text-slate-400">
                Sync Instagram & social media time vs. Active SPARK study time
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onResetStats && (
              <button
                onClick={onResetStats}
                className="px-3 py-1 rounded-full bg-rose-950 hover:bg-rose-900 border border-rose-500/50 text-rose-300 text-[11px] font-bold flex items-center gap-1 transition-all shadow-sm"
                title="Reset multiplier, streak, ratio, and points"
              >
                <RefreshCw className="w-3 h-3 text-rose-400" /> Reset All Counters
              </button>
            )}
            <span className="text-[11px] px-3 py-1 rounded-full bg-slate-950 text-cyan-300 border border-cyan-500/40 font-mono">
              Synced: {profile.screenTime.lastSynced}
            </span>
          </div>
        </div>

        {/* LIVE 15-SECOND ACTIVE SPARK STUDY TIMER (ONLY DISPLAYED IN SCREEN TIME SYNC) */}
        <div className={`p-5 rounded-2xl border mb-6 transition-all duration-300 ${
          isActiveTimerRunning
            ? "bg-emerald-950/70 border-emerald-500 shadow-lg shadow-emerald-500/10"
            : "bg-slate-950/90 border-amber-500/50 shadow-md"
        }`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className={`p-3.5 rounded-2xl border flex-shrink-0 ${
                isActiveTimerRunning ? "bg-emerald-500/20 border-emerald-400 text-emerald-300 animate-pulse" : "bg-amber-500/20 border-amber-400 text-amber-300"
              }`}>
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-extrabold uppercase tracking-wider text-slate-100 font-mono">
                    Active SPARK Study Timer
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold font-mono uppercase tracking-wide ${
                    isActiveTimerRunning ? "bg-emerald-400 text-slate-950 shadow-sm shadow-emerald-400/50 animate-pulse" : "bg-amber-400 text-slate-950"
                  }`}>
                    {isActiveTimerRunning ? "🟢 RUNNING (ACTIVE)" : "⏸️ PAUSED (15s IDLE)"}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed max-w-md">
                  {isActiveTimerRunning
                    ? "Detecting mouse movement, clicks, touches, or video playback within 15s timer."
                    : "No activity or video detected for 15s. Move mouse or click anywhere to resume active spark time."}
                </p>
              </div>
            </div>
            <div className="text-right flex flex-col items-end sm:flex-shrink-0 bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-800">
              <span className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight text-cyan-300">
                {formattedTimer}
              </span>
              <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                ({activeMins} total mins)
              </span>
            </div>
          </div>
        </div>

        {/* Status Indicator Banner */}
        <div className={`p-4 rounded-2xl border mb-6 flex items-center justify-between ${statusColor}`}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 flex-shrink-0" />
            <div>
              <p className="font-bold text-xs sm:text-sm uppercase tracking-wider">{statusText}</p>
              <p className="text-[11px] text-slate-300 font-mono">{multiplierImpact}</p>
            </div>
          </div>
          <span className="font-mono font-extrabold text-lg sm:text-2xl">{ratio}x</span>
        </div>

        {/* Comparison Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {/* Active App Study Usage */}
          <div className="p-5 rounded-2xl bg-slate-950 border border-cyan-500/40">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-cyan-400" /> Active SPARK Study Time
              </span>
              <span className="text-[10px] text-emerald-400 font-mono font-bold">+BOOSTS PTS</span>
            </div>
            <p className="text-3xl font-extrabold font-mono text-cyan-300">{activeMins} <span className="text-sm font-normal text-slate-400">mins</span></p>
            <p className="text-[11px] text-slate-400 mt-2">Accumulated watching AI reels, solving formulas, & completing quizzes.</p>

            <button
              onClick={() => handleSimulateWatchLesson(15)}
              className="mt-4 w-full py-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
            >
              <Zap className="w-3.5 h-3.5 text-cyan-400" /> +15 Mins Lesson Boost
            </button>
          </div>

          {/* Social Media Screen Time */}
          <div className="p-5 rounded-2xl bg-slate-950 border border-rose-500/40">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-rose-400" /> Instagram / Social Media
              </span>
              <span className="text-[10px] text-rose-400 font-mono font-bold">-PENALIZES</span>
            </div>
            <p className="text-3xl font-extrabold font-mono text-rose-300">{socialMins} <span className="text-sm font-normal text-slate-400">mins</span></p>
            <p className="text-[11px] text-slate-400 mt-2">Social media usage decreases your point multiplier ratio.</p>

            <div className="mt-4 flex gap-2">
              <input
                type="number"
                value={socialInput}
                onChange={(e) => setSocialInput(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-400 font-mono"
                placeholder="Mins"
              />
              <button
                onClick={handleSync}
                className="px-4 py-1.5 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center gap-1 transition-all flex-shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5 text-rose-400" /> Sync
              </button>
            </div>
          </div>
        </div>

        {/* Visual Progress Ratio Bar */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800">
          <h4 className="text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider flex items-center gap-2">
            <BarChart className="w-4 h-4 text-cyan-400" /> Active Study vs Social Screen Time Distribution
          </h4>
          
          <div className="w-full h-4 bg-slate-900 rounded-full overflow-hidden flex border border-slate-800 my-3">
            <div
              style={{ width: `${Math.min(100, (activeMins / Math.max(1, activeMins + socialMins)) * 100)}%` }}
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500"
              title="Active ByteLearn Study %"
            />
            <div
              style={{ width: `${Math.min(100, (socialMins / Math.max(1, activeMins + socialMins)) * 100)}%` }}
              className="h-full bg-gradient-to-r from-rose-500 to-fuchsia-600 transition-all duration-500"
              title="Social Media %"
            />
          </div>

          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span className="text-cyan-400">Active Study: {Math.round((activeMins / Math.max(1, activeMins + socialMins)) * 100)}%</span>
            <span className="text-rose-400">Social Media: {Math.round((socialMins / Math.max(1, activeMins + socialMins)) * 100)}%</span>
          </div>
        </div>

        {synced && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-xs font-mono text-center animate-fadeIn">
            ✓ Screen time metrics successfully synchronized with device log!
          </div>
        )}
      </div>
    </div>
  );
};
