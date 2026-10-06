import { UserProfile } from "../types";

// Daily streak rules:
//  - A day "counts" as soon as the student does any study action that day
//    (watches a reel, answers a quiz/micro-quiz, attempts a formula, asks the AI).
//  - Studying on the day right after the last study day: streak + 1.
//  - Studying again on the same day: no change.
//  - Missing a whole day: streak resets (shows 0 until they study again, then 1).
// Dates use the device's LOCAL calendar day, so the streak rolls over at the
// student's midnight, not UTC midnight.

export function localDateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Whole calendar days from `fromKey` to `toKey` (DST-safe). */
export function daysBetween(fromKey: string, toKey: string): number {
  const [y1, m1, d1] = fromKey.split("-").map(Number);
  const [y2, m2, d2] = toKey.split("-").map(Number);
  if ([y1, m1, d1, y2, m2, d2].some((n) => !Number.isFinite(n))) return Infinity;
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

/**
 * Brings a profile up to date with "today": breaks the streak if a day was
 * missed and resets the per-day screen-time counters when the date changed.
 * Returns the same object if nothing needed to change.
 */
export function rollOverDay(profile: UserProfile, today = localDateKey()): UserProfile {
  let next = profile;

  if (profile.lastStudyDate && profile.streakDays > 0 && daysBetween(profile.lastStudyDate, today) > 1) {
    next = { ...next, streakDays: 0 };
  }

  if (profile.currentDay !== today) {
    next = {
      ...next,
      currentDay: today,
      screenTime: {
        ...next.screenTime,
        socialMediaMinutes: 0,
        activeAppMinutes: 0,
        activeAppSeconds: 0,
        lastSynced: new Date().toLocaleDateString(),
      },
    };
  }

  return next;
}

/** Records that the student studied today and updates the streak. */
export function registerStudyActivity(profile: UserProfile, today = localDateKey()): UserProfile {
  if (profile.lastStudyDate === today && profile.streakDays > 0) return profile;

  const gap = profile.lastStudyDate ? daysBetween(profile.lastStudyDate, today) : Infinity;
  // gap === 1 -> consecutive day. gap <= 0 can only happen if the device clock
  // went backwards; treat it like "same day" rather than punishing the student.
  const streakDays = gap === 1 ? profile.streakDays + 1 : gap <= 0 ? Math.max(1, profile.streakDays) : 1;

  return {
    ...profile,
    streakDays,
    longestStreak: Math.max(profile.longestStreak || 0, streakDays),
    lastStudyDate: today,
  };
}
