import { BoardType, SubjectType, Badge, Friend } from "../types";

export const AVAILABLE_BOARDS: BoardType[] = [
  "CBSE",
  "ICSE",
  "IB Diploma",
  "AP / US High School",
  "GCSE / A-Levels",
  "State Boards"
];

export const AVAILABLE_SUBJECTS: SubjectType[] = [
  "Physics",
  "Chemistry",
  "Mathematics",
  "Biology",
  "Computer Science",
  "Economics"
];

export const GRADES = ["Grade 9", "Grade 10", "Grade 11", "Grade 12"];

export const INITIAL_BADGES: Badge[] = [
  {
    id: "badge-first-reel",
    name: "Reel Scholar",
    description: "Watched 5 study reels",
    iconName: "PlayCircle",
    unlocked: false
  },
  {
    id: "badge-formula-pro",
    name: "Formula Master",
    description: "Solved 3 formula challenges correctly in Formula Spot",
    iconName: "Zap",
    unlocked: false
  },
  {
    id: "badge-streak-titan",
    name: "2-Day Streak Titan",
    description: "Studied on 2 days in a row",
    iconName: "Flame",
    unlocked: false
  },
  {
    id: "badge-detox",
    name: "Digital Detox Hero",
    description: "Studied more than your social media time in a day",
    iconName: "ShieldCheck",
    unlocked: false
  },
  {
    id: "badge-multiplier",
    name: "Combo Streak x5",
    description: "Answered 5 questions correctly in a row",
    iconName: "Sparkles",
    unlocked: false
  },
  {
    id: "badge-top-3",
    name: "Leaderboard Contender",
    description: "Ranked in the top 3 on local friends leaderboard",
    iconName: "Trophy",
    unlocked: false
  }
];

export const DEFAULT_FRIENDS: Friend[] = [
  {
    id: "f-1",
    username: "Alex_Cyber",
    userTag: "ALEX#8821",
    points: 4850,
    streak: 5,
    avatarSeed: "Alex",
    rankTitle: "Cyber Cyberlord 👑"
  },
  {
    id: "f-2",
    username: "Sophia_Quantum",
    userTag: "SOPH#4102",
    points: 3920,
    streak: 3,
    avatarSeed: "Sophia",
    rankTitle: "Diamond Titan 💎"
  },
  {
    id: "f-3",
    username: "Rohan_Astro",
    userTag: "ROHN#9012",
    points: 2750,
    streak: 2,
    avatarSeed: "Rohan",
    rankTitle: "Gold Scholar 🥇"
  },
  {
    id: "f-4",
    username: "Maya_Bytes",
    userTag: "MAYA#3341",
    points: 1980,
    streak: 1,
    avatarSeed: "Maya",
    rankTitle: "Silver Hacker 🥈"
  }
];
