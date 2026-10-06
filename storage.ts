import { UserProfile, Friend, Badge } from "../types";
import { INITIAL_BADGES, DEFAULT_FRIENDS, AVAILABLE_SUBJECTS, AVAILABLE_BOARDS, GRADES } from "../data/boardsAndSubjects";
import { localDateKey } from "./streak";

const STORAGE_KEY_USER = "bytelearn_user_profile_v1";
const STORAGE_KEY_FRIENDS = "bytelearn_friends_v1";
const STORAGE_KEY_SETUP_DONE = "spark_profile_v1";

function randomTag(): string {
  return `NEON#${Math.floor(1000 + Math.random() * 9000)}`;
}

export function createDefaultProfile(): UserProfile {
  return {
    username: "NeonScholar",
    userTag: randomTag(),
    board: "CBSE",
    grade: "Grade 11",
    selectedSubjects: ["Physics", "Chemistry", "Mathematics"],
    points: 0,
    streakDays: 0,
    longestStreak: 0,
    lastStudyDate: null,
    lastCelebratedStreak: 0,
    currentDay: localDateKey(),
    totalStudySeconds: 0,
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
      socialMediaMinutes: 0,
      activeAppMinutes: 0,
      activeAppSeconds: 0,
      lastSynced: new Date().toLocaleDateString(),
    },
    theme: "dark",
  };
}

function num(v: unknown, fallback: number): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

// Saved data can come from an older version of the app (missing fields) or
// be corrupted. Merge it field-by-field onto a valid default profile so the
// app never crashes on load.
function sanitizeProfile(raw: any): UserProfile {
  const d = createDefaultProfile();
  if (!raw || typeof raw !== "object") return d;

  const savedBadges: Badge[] = Array.isArray(raw.badges) ? raw.badges : [];
  const badges = INITIAL_BADGES.map((b) => {
    const saved = savedBadges.find((s) => s && s.id === b.id);
    return { ...b, unlocked: !!saved?.unlocked, unlockedAt: saved?.unlocked ? saved.unlockedAt : undefined };
  });

  const subjects = Array.isArray(raw.selectedSubjects)
    ? raw.selectedSubjects.filter((s: any) => AVAILABLE_SUBJECTS.includes(s))
    : [];

  const st = raw.screenTime && typeof raw.screenTime === "object" ? raw.screenTime : {};
  const activeAppSeconds = num(st.activeAppSeconds, Math.round(num(st.activeAppMinutes, 0) * 60));

  return {
    username: typeof raw.username === "string" && raw.username.trim() ? raw.username.slice(0, 30) : d.username,
    userTag: typeof raw.userTag === "string" && raw.userTag ? raw.userTag : d.userTag,
    board: AVAILABLE_BOARDS.includes(raw.board) ? raw.board : d.board,
    grade: GRADES.includes(raw.grade) ? raw.grade : raw.grade === "Grade 12 / Senior" ? "Grade 12" : d.grade,
    selectedSubjects: subjects.length > 0 ? subjects : d.selectedSubjects,
    points: num(raw.points, 0),
    streakDays: num(raw.streakDays, 0),
    longestStreak: Math.max(num(raw.longestStreak, 0), num(raw.streakDays, 0)),
    lastStudyDate: typeof raw.lastStudyDate === "string" ? raw.lastStudyDate : null,
    lastCelebratedStreak: num(raw.lastCelebratedStreak, 0),
    currentDay: typeof raw.currentDay === "string" ? raw.currentDay : d.currentDay,
    totalStudySeconds: num(raw.totalStudySeconds, num(raw.activeStudyMinutes, 0) * 60),
    has2DayExplosionTriggered: !!raw.has2DayExplosionTriggered,
    comboMultiplier: Math.min(5, Math.max(1, num(raw.comboMultiplier, 1))),
    answerStreakCount: num(raw.answerStreakCount, 0),
    totalAnswered: num(raw.totalAnswered, 0),
    totalCorrect: num(raw.totalCorrect, 0),
    formulasSolved: num(raw.formulasSolved, 0),
    reelsWatched: num(raw.reelsWatched, 0),
    activeStudyMinutes: num(raw.activeStudyMinutes, 0),
    badges,
    screenTime: {
      socialMediaMinutes: num(st.socialMediaMinutes, 0),
      activeAppSeconds,
      activeAppMinutes: parseFloat((activeAppSeconds / 60).toFixed(2)),
      lastSynced: typeof st.lastSynced === "string" ? st.lastSynced : d.screenTime.lastSynced,
    },
    theme: raw.theme === "light" ? "light" : "dark",
  };
}

export function loadUserProfile(): UserProfile {
  try {
    const data = localStorage.getItem(STORAGE_KEY_USER);
    if (data) return sanitizeProfile(JSON.parse(data));
  } catch (e) {
    console.warn("Failed loading user profile from storage:", e);
  }
  return createDefaultProfile();
}

export function saveUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(profile));
  } catch (e) {
    console.warn("Failed saving user profile:", e);
  }
}

export function hasCompletedSetup(): boolean {
  try {
    return !!localStorage.getItem(STORAGE_KEY_SETUP_DONE);
  } catch {
    return false;
  }
}

export function markSetupComplete(): void {
  try {
    localStorage.setItem(STORAGE_KEY_SETUP_DONE, "true");
  } catch {
    /* storage unavailable (private mode) - setup will just show again next time */
  }
}

export function loadFriendsList(): Friend[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_FRIENDS);
    if (data) {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        return parsed.filter((f) => f && typeof f.username === "string" && typeof f.id === "string");
      }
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
