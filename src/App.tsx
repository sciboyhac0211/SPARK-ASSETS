import React, { useState, useEffect } from "react";
import { UserProfile, Friend } from "./types";
import { loadUserProfile, saveUserProfile, loadFriendsList, saveFriendsList } from "./utils/storage";
import { triggerStreakExplosion } from "./utils/confetti";
import { Header } from "./components/Header";
import { ProfileSetupScreen } from "./components/ProfileSetupScreen";
import { ReelPlayer } from "./components/ReelPlayer";
import { FormulaSpot } from "./components/FormulaSpot";
import { RapidQuiz } from "./components/RapidQuiz";
import { ScreenTimeTracker } from "./components/ScreenTimeTracker";
import { Leaderboard } from "./components/Leaderboard";
import { Dashboard } from "./components/Dashboard";
import { VerifiedSourcesFooter } from "./components/VerifiedSourcesFooter";
import { DevPortalModal } from "./components/DevPortalModal";
import { AppDownloadModal } from "./components/AppDownloadModal";
import { usePresenceHeartbeat } from "./hooks/usePresenceHeartbeat";

export default function App() {
  usePresenceHeartbeat();

  const [profile, setProfile] = useState<UserProfile>(loadUserProfile);
  const [friends, setFriends] = useState<Friend[]>(loadFriendsList);
  const [activeTab, setActiveTab] = useState<string>("reels");
  const [showDevPortal, setShowDevPortal] = useState<boolean>(false);
  const [showDownloadModal, setShowDownloadModal] = useState<boolean>(false);
  const [screenFlash, setScreenFlash] = useState<boolean>(false);
  
  // Active SPARK Study Timer (15-second activity / video rule)
  const [isActiveTimerRunning, setIsActiveTimerRunning] = useState<boolean>(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const lastActivityRef = React.useRef<number>(Date.now());

  // Show Profile Setup Screen if first visit or manually triggered
  const [showProfileSetup, setShowProfileSetup] = useState<boolean>(
    !localStorage.getItem("spark_profile_v1")
  );

  // Sync profile state to localStorage
  useEffect(() => {
    saveUserProfile(profile);
    localStorage.setItem("spark_profile_v1", "true");
  }, [profile]);

  // Sync friends state to localStorage
  useEffect(() => {
    saveFriendsList(friends);
  }, [friends]);

  // Track global user activity (mouse movement, clicks, touches, keydown)
  useEffect(() => {
    const handleActivity = () => {
      lastActivityRef.current = Date.now();
    };

    window.addEventListener("mousemove", handleActivity);
    window.addEventListener("mousedown", handleActivity);
    window.addEventListener("click", handleActivity);
    window.addEventListener("keydown", handleActivity);
    window.addEventListener("touchstart", handleActivity);
    window.addEventListener("touchmove", handleActivity);
    window.addEventListener("scroll", handleActivity);

    return () => {
      window.removeEventListener("mousemove", handleActivity);
      window.removeEventListener("mousedown", handleActivity);
      window.removeEventListener("click", handleActivity);
      window.removeEventListener("keydown", handleActivity);
      window.removeEventListener("touchstart", handleActivity);
      window.removeEventListener("touchmove", handleActivity);
      window.removeEventListener("scroll", handleActivity);
    };
  }, []);

  // 15-second timer check & active study time increment loop
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const timeSinceActivity = now - lastActivityRef.current;
      const isWithin15Seconds = timeSinceActivity < 15000;
      const shouldRun = isWithin15Seconds || (activeTab === "reels" && isVideoPlaying);

      setIsActiveTimerRunning(shouldRun);

      if (shouldRun) {
        setProfile((prev) => {
          const curSecs = prev.screenTime.activeAppSeconds !== undefined
            ? prev.screenTime.activeAppSeconds
            : Math.round(prev.screenTime.activeAppMinutes * 60);
          const nextSecs = curSecs + 1;
          const nextMins = parseFloat((nextSecs / 60).toFixed(2));
          return {
            ...prev,
            activeStudyMinutes: Math.floor(nextMins),
            screenTime: {
              ...prev.screenTime,
              activeAppSeconds: nextSecs,
              activeAppMinutes: nextMins,
              lastSynced: new Date().toLocaleDateString()
            }
          };
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activeTab, isVideoPlaying]);

  // Check 2-day streak explosion trigger on mount or update
  useEffect(() => {
    if (profile.streakDays >= 2 && !profile.has2DayExplosionTriggered) {
      triggerStreakExplosion();
      setProfile((prev) => ({ ...prev, has2DayExplosionTriggered: true }));
    }
  }, [profile.streakDays, profile.has2DayExplosionTriggered]);

  const handleUpdateProfile = (updated: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updated }));
  };

  const handleSaveProfileAndPlan = (updatedProfile: UserProfile) => {
    setProfile(updatedProfile);
    saveUserProfile(updatedProfile);
    setShowProfileSetup(false);
  };

  // Gamification Point & Streak Increment Logic
  const handleUpdatePointsAndStreak = (pointsToAdd: number, correctIncrement?: boolean) => {
    setProfile((prev) => {
      let newAnswerStreak = prev.answerStreakCount;
      let newCombo = prev.comboMultiplier;
      let newCorrect = prev.totalCorrect;
      let newTotal = prev.totalAnswered;

      if (correctIncrement !== undefined) {
        newTotal += 1;
        if (correctIncrement) {
          newCorrect += 1;
          newAnswerStreak += 1;
          // Multiplier scales as correct answers accumulate!
          newCombo = Math.min(5.0, 1.0 + newAnswerStreak * 0.3);
        } else {
          newAnswerStreak = 0;
          newCombo = 1.0;
        }
      }

      const totalNewPoints = prev.points + Math.round(pointsToAdd);

      return {
        ...prev,
        points: totalNewPoints,
        answerStreakCount: newAnswerStreak,
        comboMultiplier: newCombo,
        totalAnswered: newTotal,
        totalCorrect: newCorrect
      };
    });
  };

  const triggerScreenFlash = () => {
    setScreenFlash(true);
    setTimeout(() => setScreenFlash(false), 800);
  };

  const handleReelWatched = () => {
    setProfile((prev) => {
      const curSecs = prev.screenTime.activeAppSeconds !== undefined
        ? prev.screenTime.activeAppSeconds
        : Math.round(prev.screenTime.activeAppMinutes * 60);
      const nextSecs = curSecs + 120;
      const nextMins = parseFloat((nextSecs / 60).toFixed(2));
      return {
        ...prev,
        reelsWatched: prev.reelsWatched + 1,
        activeStudyMinutes: Math.floor(nextMins),
        screenTime: {
          ...prev.screenTime,
          activeAppSeconds: nextSecs,
          activeAppMinutes: nextMins
        }
      };
    });
  };

  const handleFormulaSolved = () => {
    setProfile((prev) => ({
      ...prev,
      formulasSolved: prev.formulasSolved + 1
    }));
  };

  const handleUpdateScreenTime = (socialMins: number, activeAppMins: number) => {
    setProfile((prev) => ({
      ...prev,
      screenTime: {
        ...prev.screenTime,
        socialMediaMinutes: socialMins,
        activeAppMinutes: activeAppMins,
        activeAppSeconds: Math.round(activeAppMins * 60),
        lastSynced: new Date().toLocaleDateString()
      }
    }));
  };

  const handleResetAllStats = () => {
    const resetProfile: UserProfile = {
      ...profile,
      points: 0,
      streakDays: 0,
      has2DayExplosionTriggered: false,
      comboMultiplier: 1.0,
      answerStreakCount: 0,
      totalAnswered: 0,
      totalCorrect: 0,
      formulasSolved: 0,
      reelsWatched: 0,
      activeStudyMinutes: 0,
      badges: profile.badges.map((b) => ({ ...b, unlocked: false, unlockedAt: undefined })),
      screenTime: {
        socialMediaMinutes: 0,
        activeAppMinutes: 0,
        activeAppSeconds: 0,
        lastSynced: new Date().toLocaleDateString()
      }
    };
    setProfile(resetProfile);
    saveUserProfile(resetProfile);
  };

  const handleAddFriend = (friendName: string, friendTag: string) => {
    const newFriend: Friend = {
      id: "f-" + Date.now(),
      username: friendName,
      userTag: friendTag,
      points: Math.floor(1000 + Math.random() * 3000),
      streak: Math.floor(1 + Math.random() * 4),
      avatarSeed: friendName,
      rankTitle: "Study Classmate 🎓"
    };
    setFriends((prev) => [...prev, newFriend]);
  };

  const isDark = profile.theme === "dark";

  if (showProfileSetup) {
    return (
      <ProfileSetupScreen
        currentProfile={profile}
        onSaveProfileAndPlan={handleSaveProfileAndPlan}
        onSkipToHub={() => setShowProfileSetup(false)}
      />
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 relative font-sans ${
        isDark
          ? "bg-slate-950 text-slate-100 selection:bg-cyan-500 selection:text-slate-950"
          : "bg-slate-100 text-slate-900 selection:bg-cyan-400 selection:text-slate-950"
      }`}
    >
      {/* Glowing Screen Flash Animation on Correct Streak Row */}
      {screenFlash && (
        <div className="fixed inset-0 z-50 pointer-events-none ring-[16px] ring-emerald-400/80 shadow-[inset_0_0_80px_rgba(57,255,20,0.6)] animate-pulse" />
      )}

      {/* Header */}
      <Header
        profile={profile}
        onUpdateProfile={handleUpdateProfile}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenDevPortal={() => setShowDevPortal(true)}
        onOpenDownloadModal={() => setShowDownloadModal(true)}
      />

      {/* Main View Area */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === "reels" && (
          <ReelPlayer
            profile={profile}
            onUpdatePointsAndStreak={handleUpdatePointsAndStreak}
            onReelWatched={handleReelWatched}
            onFormulaSolved={handleFormulaSolved}
            onVideoPlayStateChange={(isPlaying) => setIsVideoPlaying(isPlaying)}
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

        {activeTab === "screentime" && (
          <ScreenTimeTracker
            profile={profile}
            onUpdateScreenTime={handleUpdateScreenTime}
            isActiveTimerRunning={isActiveTimerRunning}
            onResetStats={handleResetAllStats}
          />
        )}

        {activeTab === "leaderboard" && (
          <Leaderboard
            profile={profile}
            friends={friends}
            onAddFriend={handleAddFriend}
          />
        )}

        {activeTab === "dashboard" && (
          <Dashboard
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onReopenSetup={() => setShowProfileSetup(true)}
          />
        )}
      </main>

      {/* Verified Sources Footer */}
      <VerifiedSourcesFooter />

      {/* Developer API Integration Portal Modal */}
      <DevPortalModal
        isOpen={showDevPortal}
        onClose={() => setShowDevPortal(false)}
      />

      {/* App Download Modal */}
      <AppDownloadModal
        isOpen={showDownloadModal}
        onClose={() => setShowDownloadModal(false)}
      />
    </div>
  );
}
