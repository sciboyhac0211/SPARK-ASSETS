import { UserProfile } from "../types";

export interface ScreenTimeStatus {
  ratio: number;
  bonus: number; // added to the combo multiplier
  label: "none" | "bonus" | "balanced" | "penalty";
}

// Study-vs-social screen time today. Only kicks in once the student has
// logged some social media time, so new users aren't penalised.
export function getScreenTimeStatus(profile: UserProfile): ScreenTimeStatus {
  const social = profile.screenTime.socialMediaMinutes || 0;
  const study = profile.screenTime.activeAppMinutes || 0;
  if (social <= 0) return { ratio: study, bonus: 0, label: "none" };
  const ratio = study / social;
  if (ratio >= 1.5) return { ratio, bonus: 0.5, label: "bonus" };
  if (ratio < 0.8) return { ratio, bonus: -0.3, label: "penalty" };
  return { ratio, bonus: 0, label: "balanced" };
}

/** Combo multiplier + screen-time bonus/penalty, never below 1.0x. */
export function getEffectiveMultiplier(profile: UserProfile): number {
  const m = (profile.comboMultiplier || 1) + getScreenTimeStatus(profile).bonus;
  return Math.max(1, Math.round(m * 10) / 10);
}

export function pointsFor(base: number, profile: UserProfile): number {
  return Math.round(base * getEffectiveMultiplier(profile));
}
