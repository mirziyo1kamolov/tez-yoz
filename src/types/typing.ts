export enum Language {
  UZ = 'uz',
  EN = 'en',
  RU = 'ru',
}

export enum Difficulty {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
}

export enum ContentType {
  WORDS = 'words',
  SENTENCES = 'sentences',
  PASSAGE = 'passage',
}

export enum TestMode {
  TIME_60 = '60',
  TIME_180 = '180',
  TIME_300 = '300',
  UNLIMITED = 'unlimited',
}

export enum AppRoute {
  PRACTICE = 'practice',
  LESSONS = 'lessons',
  SMART = 'smart',
  STATS = 'stats',
  ACHIEVEMENTS = 'achievements',
}

export interface TimelinePoint {
  second: number;
  wpm: number;
  cpm: number;
  accuracy: number;
  errors: number;
}

export interface KeyStat {
  hits: number;
  misses: number;
}

export type KeyStatsMap = Record<string, KeyStat>;

export interface TypingSession {
  id: string;
  date: string; // ISO string
  language: Language;
  difficulty: Difficulty;
  contentType: ContentType;
  mode: TestMode;
  wpm: number;
  cpm: number;
  accuracy: number;
  correctChars: number;
  errorCount: number;
  totalTyped: number;
  durationSeconds: number;
  xpEarned: number;
  timeline: TimelinePoint[];
  source: 'studio' | 'smart' | 'lesson';
  lessonId?: string;
}

export interface DailyQuestProgress {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  unit: string;
  xpReward: number;
  completed: boolean;
  claimed: boolean;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  category: 'speed' | 'accuracy' | 'consistency' | 'mastery';
}

export interface LessonDef {
  id: string;
  language: Language;
  order: number;
  title: string;
  subtitle: string;
  keys: string[];
  targetWpm: number;
  targetAccuracy: number;
  text: string;
}

export interface LessonProgress {
  lessonId: string;
  bestWpm: number;
  bestAccuracy: number;
  completed: boolean;
  stars: number; // 0-3
  attempts: number;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  soundEnabled: boolean;
  showKeyboard: boolean;
  showFingerGuide: boolean;
  language: Language;
  difficulty: Difficulty;
  contentType: ContentType;
  mode: TestMode;
}

export interface PersistedState {
  version: number;
  playerName: string;
  xp: number;
  sessions: TypingSession[];
  keyStats: KeyStatsMap;
  lessonProgress: Record<string, LessonProgress>;
  unlockedAchievements: string[];
  claimedQuests: Record<string, string[]>; // dateKey -> questId[]
  preferences: UserPreferences;
}

export interface KeyCapDef {
  code: string;
  label: string;
  shiftLabel?: string;
  width?: number; // flex units relative to 1
  finger: number; // 0=L-pinky, 1=L-ring, 2=L-mid, 3=L-index, 4=thumb, 5=R-index, 6=R-mid, 7=R-ring, 8=R-pinky
  row: number;
  isHome?: boolean;
  isModifier?: boolean;
}

export interface WeeklyCompetitor {
  id: string;
  name: string;
  city: string;
  bestWpm: number;
  accuracy: number;
  weeklyXp: number;
  isUser?: boolean;
}

export interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'error';
}
