export type BoardType = "CBSE" | "ICSE" | "IB Diploma" | "AP / US High School" | "GCSE / A-Levels" | "State Boards";

export type SubjectType = "Physics" | "Chemistry" | "Mathematics" | "Biology" | "Computer Science" | "Economics";

export interface GroundedSource {
  title: string;
  url: string;
}

export interface MicroQuiz {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface StudyReel {
  id: string;
  title: string;
  subject: SubjectType;
  topic: string;
  board: string;
  duration: string;
  concept: string;
  youtubeId: string;
  source: GroundedSource;
  microQuiz: MicroQuiz;
  likesCount?: number;
  bookmarked?: boolean;
}

export interface FormulaChallenge {
  id: string;
  formulaName: string;
  formulaLatex: string;
  problemStatement: string;
  variablesGiven: Record<string, string>;
  targetVariable: string;
  options: string[];
  correctIndex: number;
  stepByStepSolution: string;
  verifiedSource: GroundedSource;
}

export interface QuizQuestion {
  id: string;
  subject: SubjectType;
  topic: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  hint?: string;
  source: GroundedSource;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  iconName: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface ScreenTimeData {
  socialMediaMinutes: number; // Instagram / TikTok / Snapchat
  activeAppMinutes: number;   // Study time spent in SPARK
  activeAppSeconds?: number;  // Real-time tracking in seconds
  lastSynced: string;
}

export interface Friend {
  id: string;
  username: string;
  userTag: string;
  points: number;
  streak: number;
  avatarSeed: string;
  rankTitle: string;
  isSelf?: boolean;
}

export interface UserProfile {
  username: string;
  userTag: string;
  board: BoardType;
  grade: string;
  selectedSubjects: SubjectType[];
  points: number;
  streakDays: number;
  longestStreak: number;
  lastStudyDate: string | null; // "YYYY-MM-DD" (local time) of the last day with study activity
  lastCelebratedStreak: number; // last streak value we fired the confetti for
  currentDay: string;           // "YYYY-MM-DD" the daily counters (screen time) belong to
  totalStudySeconds: number;    // lifetime active study time
  has2DayExplosionTriggered: boolean;
  comboMultiplier: number;
  answerStreakCount: number;
  totalAnswered: number;
  totalCorrect: number;
  formulasSolved: number;
  reelsWatched: number;
  activeStudyMinutes: number;
  badges: Badge[];
  screenTime: ScreenTimeData;
  theme: "dark" | "light";
}
