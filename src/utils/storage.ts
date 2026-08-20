import { UserProfile, Friend } from "../types";
import { INITIAL_BADGES, DEFAULT_FRIENDS } from "../data/boardsAndSubjects";

const STORAGE_KEY_USER = "bytelearn_user_profile_v1";
const STORAGE_KEY_FRIENDS = "bytelearn_friends_v1";

export const DEFAULT_USER_PROFILE: UserProfile = {
  username: "NeonScholar_99",
  userTag: "NEON#7742",
  board: "CBSE",
  grade: "Grade 11",
  selectedSubjects: ["Physics", "Chemistry", "Mathematics"],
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
  badges: INITIAL_BADGES.map((b) => ({ ...b, unlocked: false, unlockedAt: undefined })),
  screenTime: {
    socialMediaMinutes: 0, // Instagram / TikTok
    activeAppMinutes: 0,
    activeAppSeconds: 0,
    lastSynced: new Date().toLocaleDateString()
  },
  theme: "dark"
};

export function loadUserProfile(): UserProfile {
  try {
    const isReset = localStorage.getItem("spark_counters_reset_v4");
    if (!isReset) {
      localStorage.setItem("spark_counters_reset_v4", "true");
      saveUserProfile(DEFAULT_USER_PROFILE);
      return DEFAULT_USER_PROFILE;
    }
    const data = localStorage.getItem(STORAGE_KEY_USER);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.warn("Failed loading user profile from storage:", e);
  }
  return DEFAULT_USER_PROFILE;
}

export function saveUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(profile));
  } catch (e) {
    console.warn("Failed saving user profile:", e);
  }
}

export function loadFriendsList(): Friend[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_FRIENDS);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.warn("Failed loading friends:", e);
  }
  return DEFAULT_FRIENDS;
}

export function saveFriendsList(friends: Friend[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_FRIENDS, JSON.stringify(friends));
  } catch (e) {
    console.warn("Failed saving friends list:", e);
  }
}
