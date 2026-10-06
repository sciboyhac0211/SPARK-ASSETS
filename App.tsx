import React, { useState, useEffect, useCallback, useRef } from "react";
import { UserProfile, Friend } from "./types";
import {
  loadUserProfile,
  saveUserProfile,
  loadFriendsList,
  saveFriendsList,
  hasCompletedSetup,
  markSetupComplete,
} from "./utils/storage";
import { rollOverDay, registerStudyActivity } from "./utils/streak";
import { getScreenTimeStatus } from "./utils/scoring";
import { triggerStreakExplosion } from "./utils/confetti";
import { Header } from "./components/Header";
import { ProfileSetupScreen } from "./components/ProfileSetupScreen";
import { ReelPlayer } from "./components/ReelPlayer";
import { FormulaSpot } from "./components/FormulaSpot";
import { RapidQuiz } from "./components/RapidQuiz";
import { DoubtSolver } from "./components/DoubtSolver";
import { ScreenTimeTracker } from "./components/ScreenTimeTracker";
import { Leaderboard } from "./components/Leaderboard";
import { Dashboard } from "./components/Dashboard";
import { VerifiedSourcesFooter } from "./components/VerifiedSourcesFooter";
import { DevPortalModal } from "./components/DevPortalModal";
import { AppDownloadModal } from "./components/AppDownloadModal";
import { usePresenceHeartbeat } from "./hooks/usePresenceHeartbeat";

const IDLE_LIMIT_MS = 15_000;

// Which badges are earned, based on the current stats.
function computeBadgeUnlocks(profile: UserProfile, friends: Friend[]): Record<string, boolean> {
  const rank = [...friends.map((f) => f.points), profile.points].sort((a, b) => b - a).indexOf(profile.points);
  const screen = getScreenTimeStatus(profile);
  return {
    "badge-first-reel": profile.reelsWatched >= 5,
    "badge-formula-pro": profile.formulasSolved >= 3,
    "badge-streak-titan": profile.longestStreak >= 2,
    "badge-detox": profile.screenTime.socialMediaMinutes > 0 && screen.ratio > 1,
    "badge-multiplier": profile.answerStreakCount >= 5,
    "badge-top-3": profile.points > 0 && rank >= 0 && rank < 3,
  };
}

export default function App() {
  usePresenceHeartbeat();

  const [profile, setProfile] = useState<UserProfile>(() => rollOverDay(loadUserProfile()));
  const [friends, setFriends] = useState<Friend[]>(loadFriendsList);
  const [activeTab, setActiveTab] = useState<string>("reels");
  const [showDevPortal, setShowDevPortal] = useState<boolean>(false);
  const [showDownloadModal, setShowDownloadModal] = useState<boolean>(false);
  const [screenFlash, setScreenFlash] = useState<boolean>(false);
  const [pendingDoubt, setPendingDoubt] = useState<string>("");

  // Active study timer: runs while the student interacted in the last 15s,
  // or while a reel is on screen, and only while the tab is visible.
  const [isActiveTimerRunning, setIsActiveTimerRunning] = useState<boolean>(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const lastActivityRef = useRef<number>(Date.now());

  const [showProfileSetup, setShowProfileSetup] = useState<boolean>(() => !hasCompletedSetup());

  // Persist profile & friends
  useEffect(() => {
    saveUserProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveFriendsList(friends);
  }, [friends]);

  // Apply the light/dark theme to the page background too (body, overscroll).
  useEffect(() => {
    document.documentElement.dataset.theme = profile.theme;
  }, [profile.theme]);

  // Track user activity (touch, mouse, keyboard, scroll)
  useEffect(() => {
    const handleActivity = () => {
      lastActivityRef.current = Date.now();
    };
    const events = ["pointerdown", "pointermove", "keydown", "touchstart", "scroll", "wheel"];
    events.forEach((e) => window.addEventListener(e, handleActivity, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, handleActivity));
  }, []);

  // 1-second tick: day rollover (streak break / daily reset) + study timer.
  useEffect(() => {
    const interval = setInterval(() => {
      const visible = typeof document === "undefined" || document.visibilityState !== "hidden";
      const recentlyActive = Date.now() - lastActivityRef.current < IDLE_LIMIT_MS;
      const shouldRun = visible && (recentlyActive || (activeTab === "reels" && isVideoPlaying));

      setIsActiveTimerRunning(shouldRun);

      setProfile((prev) => {
        const rolled = rollOverDay(prev);
        if (!shouldRun) return rolled;

        const nextSecs = (rolled.screenTime.activeAppSeconds ?? Math.round(rolled.screenTime.activeAppMinutes * 60)) + 1;
        const totalSecs = (rolled.totalStudySeconds || 0) + 1;
        return {
          ...rolled,
          totalStudySeconds: totalSecs,
          activeStudyMinutes: Math.floor(totalSecs / 60),
          screenTime: {
            ...rolled.screenTime,
            activeAppSeconds: nextSecs,
            activeAppMinutes: parseFloat((nextSecs / 60).toFixed(2)),
          },
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeTab, isVideoPlaying]);

  // Streak celebration: confetti each time the daily streak grows to 2+ days.
  useEffect(() => {
    if (profile.streakDays >= 2 && profile.streakDays > profile.lastCelebratedStreak) {
      triggerStreakExplosion();
      setProfile((prev) => ({ ...prev, lastCelebratedStreak: prev.streakDays, has2DayExplosionTriggered: true }));
    } else if (profile.streakDays < profile.lastCelebratedStreak) {
      // Streak was broken - allow celebrating again once it climbs back up.
      setProfile((prev) => ({ ...prev, lastCelebratedStreak: prev.streakDays }));
    }
  }, [profile.streakDays, profile.lastCelebratedStreak]);

  // Unlock achievement badges as soon as their condition is met.
  useEffect(() => {
    const unlocks = computeBadgeUnlocks(profile, friends);
    const needsUpdate = profile.badges.some((b) => !b.unlocked && unlocks[b.id]);
    if (!needsUpdate) return;
    const today = new Date().toLocaleDateString();
    setProfile((prev) => ({
      ...prev,
      badges: prev.badges.map((b) => (!b.unlocked && unlocks[b.id] ? { ...b, unlocked: true, unlockedAt: today } : b)),
    }));
  }, [profile, friends]);

  const handleUpdateProfile = useCallback((updated: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updated }));
  }, []);

  const handleSaveProfileAndPlan = (updatedProfile: UserProfile) => {
    setProfile(updatedProfile);
    saveUserProfile(updatedProfile);
    markSetupComplete();
    setShowProfileSetup(false);
  };

  const handleSkipSetup = () => {
    markSetupComplete();
    setShowProfileSetup(false);
  };

  // Points + answer combo. Passing `correctIncrement` (true/false) means the
  // student answered a question; that also counts as studying today.
  const handleUpdatePointsAndStreak = useCallback((pointsToAdd: number, correctIncrement?: boolean) => {
    setProfile((prev) => {
      let next: UserProfile = { ...prev, points: prev.points + Math.max(0, Math.round(pointsToAdd)) };

      if (correctIncrement !== undefined) {
        const answerStreakCount = correctIncrement ? prev.answerStreakCount + 1 : 0;
        next = {
          ...next,
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + (correctIncrement ? 1 : 0),
          answerStreakCount,
          comboMultiplier: correctIncrement ? Math.min(5.0, Math.round((1.0 + answerStreakCount * 0.3) * 10) / 10) : 1.0,
        };
        next = registerStudyActivity(next);
      }
      return next;
    });
  }, []);

  const markStudied = useCallback(() => {
    setProfile((prev) => registerStudyActivity(prev));
  }, []);

  const triggerScreenFlash = useCallback(() => {
    setScreenFlash(true);
    setTimeout(() => setScreenFlash(false), 800);
  }, []);

  const handleReelWatched = useCallback(() => {
    setProfile((prev) => registerStudyActivity({ ...prev, reelsWatched: prev.reelsWatched + 1 }));
  }, []);

  const handleFormulaSolved = useCallback(() => {
    setProfile((prev) => ({ ...prev, formulasSolved: prev.formulasSolved + 1 }));
  }, []);

  const handleUpdateSocialMinutes = (socialMins: number) => {
    setProfile((prev) => ({
      ...prev,
      screenTime: {
        ...prev.screenTime,
        socialMediaMinutes: Math.max(0, Math.min(24 * 60, socialMins)),
        lastSynced: new Date().toLocaleDateString(),
      },
    }));
  };

  const handleResetAllStats = () => {
    if (!window.confirm("Reset all points, streaks, badges and study time? This can't be undone.")) return;
    setProfile((prev) => ({
      ...prev,
      points: 0,
      streakDays: 0,
      longestStreak: 0,
      lastStudyDate: null,
      lastCelebratedStreak: 0,
      totalStudySeconds: 0,
      has2DayExplosionTriggered: false,
      comboMultiplier: 1.0,
      answerStreakCount: 0,
      totalAnswered: 0,
      totalCorrect: 0,
      formulasSolved: 0,
      reelsWatched: 0,
      activeStudyMinutes: 0,
      badges: prev.badges.map((b) => ({ ...b, unlocked: false, unlockedAt: undefined })),
      screenTime: {
        socialMediaMinutes: 0,
        activeAppMinutes: 0,
        activeAppSeconds: 0,
        lastSynced: new Date().toLocaleDateString(),
      },
    }));
  };

  const handleAddFriend = (friendName: string, friendTag: string) => {
    const newFriend: Friend = {
      id: "f-" + Date.now(),
      username: friendName,
      userTag: friendTag,
      points: 0,
      streak: 0,
      avatarSeed: friendName,
      rankTitle: "Study Classmate 🎓",
    };
    setFriends((prev) => [...prev, newFriend]);
  };

  const handleAskAboutReel = useCallback((question: string) => {
    setPendingDoubt(question);
    setActiveTab("doubts");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const isDark = profile.theme === "dark";

  if (showProfileSetup) {
    return (
      <ProfileSetupScreen
        currentProfile={profile}
        onSaveProfileAndPlan={handleSaveProfileAndPlan}
        onSkipToHub={handleSkipSetup}
      />
    );
  }

  return (
    <div
      className={`min-h-screen min-h-[100dvh] transition-colors duration-300 relative font-sans pb-[env(safe-area-inset-bottom)] ${
        isDark
          ? "bg-slate-950 text-slate-100 selection:bg-cyan-500 selection:text-slate-950"
          : "bg-slate-200 text-slate-900 selection:bg-cyan-400 selection:text-slate-950"
      }`}
    >
      {/* Glowing screen flash on a correct answer */}
      {screenFlash && (
        <div className="fixed inset-0 z-50 pointer-events-none ring-[16px] ring-emerald-400/80 shadow-[inset_0_0_80px_rgba(57,255,20,0.6)] animate-pulse" />
      )}

      <Header
        profile={profile}
        onUpdateProfile={handleUpdateProfile}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenDevPortal={() => setShowDevPortal(true)}
        onOpenDownloadModal={() => setShowDownloadModal(true)}
      />

      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {activeTab === "reels" && (
          <ReelPlayer
            profile={profile}
            onUpdatePointsAndStreak={handleUpdatePointsAndStreak}
            onReelWatched={handleReelWatched}
            onFormulaSolved={handleFormulaSolved}
            onVideoPlayStateChange={setIsVideoPlaying}
            onAskAboutReel={handleAskAboutReel}
          />
        )}

        {activeTab === "formula" && (
          <FormulaSpot
            profile={profile}
            onUpdatePointsAndStreak={handleUpdatePointsAndStreak}
            onFormulaSolved={handleFormulaSolved}
          />
        )}

        {activeTab === "quiz" && (
          <RapidQuiz
            profile={profile}
            onUpdatePointsAndStreak={handleUpdatePointsAndStreak}
            triggerScreenFlash={triggerScreenFlash}
          />
        )}

        {activeTab === "doubts" && (
          <DoubtSolver
            profile={profile}
            initialQuestion={pendingDoubt}
            onConsumeInitialQuestion={() => setPendingDoubt("")}
            onStudied={markStudied}
          />
        )}

        {activeTab === "screentime" && (
          <ScreenTimeTracker
            profile={profile}
            onUpdateSocialMinutes={handleUpdateSocialMinutes}
            isActiveTimerRunning={isActiveTimerRunning}
            onResetStats={handleResetAllStats}
          />
        )}

        {activeTab === "leaderboard" && (
          <Leaderboard profile={profile} friends={friends} onAddFriend={handleAddFriend} />
        )}

        {activeTab === "dashboard" && (
          <Dashboard profile={profile} onReopenSetup={() => setShowProfileSetup(true)} />
        )}
      </main>

      <VerifiedSourcesFooter />

      <DevPortalModal isOpen={showDevPortal} onClose={() => setShowDevPortal(false)} />

      <AppDownloadModal isOpen={showDownloadModal} onClose={() => setShowDownloadModal(false)} />
    </div>
  );
}
