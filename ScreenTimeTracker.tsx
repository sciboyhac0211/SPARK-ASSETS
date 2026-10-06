import React, { useState, useEffect } from "react";
import { UserProfile } from "../types";
import { Smartphone, Clock, ShieldCheck, RefreshCw, BarChart } from "lucide-react";
import { getScreenTimeStatus, getEffectiveMultiplier } from "../utils/scoring";

interface ScreenTimeTrackerProps {
  profile: UserProfile;
  onUpdateSocialMinutes: (socialMins: number) => void;
  isActiveTimerRunning?: boolean;
  onResetStats?: () => void;
}

export const ScreenTimeTracker: React.FC<ScreenTimeTrackerProps> = ({
  profile,
  onUpdateSocialMinutes,
  isActiveTimerRunning = false,
  onResetStats,
}) => {
  const [socialInput, setSocialInput] = useState(String(profile.screenTime.socialMediaMinutes || ""));
  const [synced, setSynced] = useState(false);

  // Keep the box in sync when the day rolls over (social minutes reset to 0).
  useEffect(() => {
    setSocialInput(profile.screenTime.socialMediaMinutes ? String(profile.screenTime.socialMediaMinutes) : "");
  }, [profile.currentDay]);

  const socialMins = profile.screenTime.socialMediaMinutes;
  const totalSecs = profile.screenTime.activeAppSeconds ?? Math.round(profile.screenTime.activeAppMinutes * 60);
  const activeMins = Math.floor(totalSecs / 60);
  const status = getScreenTimeStatus(profile);
  const multiplier = getEffectiveMultiplier(profile);

  let statusText = "⚡ Log your social media time to compare";
  let statusColor = "text-cyan-400 border-cyan-500/40 bg-cyan-950/40";
  let impact = "No bonus or penalty yet";
  if (status.label === "bonus") {
    statusText = "🔥 Focus mode! More study than social media";
    statusColor = "text-emerald-400 border-emerald-500/50 bg-emerald-950/40";
    impact = "+0.5x points multiplier bonus active";
  } else if (status.label === "penalty") {
    statusText = "⚠️ Lots of social media today";
    statusColor = "text-rose-400 border-rose-500/50 bg-rose-950/40";
    impact = "-0.3x multiplier penalty - study more to remove it";
  } else if (status.label === "balanced") {
    statusText = "Balanced day";
    statusColor = "text-yellow-400 border-yellow-500/40 bg-yellow-950/40";
    impact = "Study 1.5x your social time to unlock a +0.5x bonus";
  }

  const handleSync = () => {
    const parsed = Math.max(0, Math.min(1440, parseInt(socialInput, 10) || 0));
    onUpdateSocialMinutes(parsed);
    setSocialInput(parsed ? String(parsed) : "");
    setSynced(true);
    setTimeout(() => setSynced(false), 3000);
  };

  const formattedTimer = `${String(Math.floor(totalSecs / 3600)).padStart(2, "0")}:${String(Math.floor((totalSecs % 3600) / 60)).padStart(2, "0")}:${String(totalSecs % 60).padStart(2, "0")}`;
  const totalForBar = Math.max(1, activeMins + socialMins);

  return (
    <div className="max-w-3xl mx-auto py-2 sm:py-4">
      <div className="bg-slate-900 border-2 border-emerald-500/40 rounded-3xl p-4 sm:p-8 shadow-2xl shadow-emerald-500/10 text-slate-100">
        <div className="flex flex-wrap items-center justify-between pb-4 border-b border-slate-800 mb-5 gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-950 border border-emerald-500/50">
              <Smartphone className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-emerald-300">Today's Screen Time</h2>
              <p className="text-xs text-slate-400">Study time in SPARK vs. social media (resets every day)</p>
            </div>
          </div>
          {onResetStats && (
            <button
              onClick={onResetStats}
              className="px-3 py-1.5 rounded-full bg-rose-950 hover:bg-rose-900 border border-rose-500/50 text-rose-300 text-[11px] font-bold flex items-center gap-1"
              title="Reset points, streak, badges and study time"
            >
              <RefreshCw className="w-3 h-3 text-rose-400" /> Reset All Stats
            </button>
          )}
        </div>

        {/* Live study timer */}
        <div
          className={`p-4 sm:p-5 rounded-2xl border mb-5 transition-all ${
            isActiveTimerRunning ? "bg-emerald-950/70 border-emerald-500" : "bg-slate-950/90 border-amber-500/50"
          }`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`p-3 rounded-2xl border flex-shrink-0 ${
                  isActiveTimerRunning ? "bg-emerald-500/20 border-emerald-400 text-emerald-300" : "bg-amber-500/20 border-amber-400 text-amber-300"
                }`}
              >
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold font-mono uppercase ${
                    isActiveTimerRunning ? "bg-emerald-400 text-slate-950" : "bg-amber-400 text-slate-950"
                  }`}
                >
                  {isActiveTimerRunning ? "🟢 Counting" : "⏸️ Paused (15s idle)"}
                </span>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed max-w-md">
                  Study time counts while you use the app or a reel is on screen. It pauses after 15 seconds of no activity
                  or when you leave the app.
                </p>
              </div>
            </div>
            <div className="text-right bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-800 self-end sm:self-auto">
              <span className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight text-cyan-300">{formattedTimer}</span>
              <span className="block text-[10px] text-slate-400 font-mono">studied today</span>
            </div>
          </div>
        </div>

        {/* Status */}
        <div className={`p-4 rounded-2xl border mb-5 flex items-center justify-between gap-3 ${statusColor}`}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 flex-shrink-0" />
            <div>
              <p className="font-bold text-xs sm:text-sm">{statusText}</p>
              <p className="text-[11px] text-slate-300 font-mono">
                {impact} · current multiplier {multiplier.toFixed(1)}x
              </p>
            </div>
          </div>
          <span className="font-mono font-extrabold text-lg sm:text-2xl flex-shrink-0">{status.ratio.toFixed(1)}x</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <div className="p-5 rounded-2xl bg-slate-950 border border-cyan-500/40">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <Clock className="w-4 h-4" /> SPARK Study Time
            </span>
            <p className="text-3xl font-extrabold font-mono text-cyan-300">
              {activeMins} <span className="text-sm font-normal text-slate-400">mins</span>
            </p>
            <p className="text-[11px] text-slate-400 mt-2">Tracked automatically while you study today.</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-950 border border-rose-500/40">
            <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <Smartphone className="w-4 h-4" /> Social Media Today
            </span>
            <p className="text-3xl font-extrabold font-mono text-rose-300">
              {socialMins} <span className="text-sm font-normal text-slate-400">mins</span>
            </p>
            <p className="text-[11px] text-slate-400 mt-2">
              Check your phone's Screen Time / Digital Wellbeing and enter today's Instagram, TikTok, etc. minutes.
            </p>
            <div className="mt-3 flex gap-2">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={1440}
                value={socialInput}
                onChange={(e) => setSocialInput(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-rose-400 font-mono"
                placeholder="Minutes"
              />
              <button
                onClick={handleSync}
                className="px-4 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center gap-1 flex-shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Save
              </button>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800">
          <h4 className="text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider flex items-center gap-2">
            <BarChart className="w-4 h-4 text-cyan-400" /> Study vs Social Media
          </h4>
          <div className="w-full h-4 bg-slate-900 rounded-full overflow-hidden flex border border-slate-800 my-3">
            <div style={{ width: `${(activeMins / totalForBar) * 100}%` }} className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500" />
            <div style={{ width: `${(socialMins / totalForBar) * 100}%` }} className="h-full bg-gradient-to-r from-rose-500 to-fuchsia-600 transition-all duration-500" />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span className="text-cyan-400">Study: {Math.round((activeMins / totalForBar) * 100)}%</span>
            <span className="text-rose-400">Social: {Math.round((socialMins / totalForBar) * 100)}%</span>
          </div>
        </div>

        {synced && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-xs font-mono text-center animate-fadeIn">
            ✓ Saved today's social media time
          </div>
        )}
      </div>
    </div>
  );
};
