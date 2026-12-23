import {
  ContentType,
  Difficulty,
  Language,
  PersistedState,
  TestMode,
  UserPreferences,
} from '../types/typing';

const STORAGE_KEY = 'typingmaster_state_v1';
const THEME_KEY = 'typingmaster_theme';

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'dark',
  soundEnabled: true,
  showKeyboard: true,
  showFingerGuide: true,
  language: Language.UZ,
  difficulty: Difficulty.INTERMEDIATE,
  contentType: ContentType.SENTENCES,
  mode: TestMode.TIME_60,
};

export function createInitialState(): PersistedState {
  const initialTheme =
    typeof window !== 'undefined' && localStorage.getItem(THEME_KEY) === 'light'
      ? 'light'
      : 'dark';
  return {
    version: 1,
    playerName: 'O‘quvchi',
    xp: 0,
    sessions: [],
    keyStats: {},
    lessonProgress: {},
    unlockedAchievements: [],
    claimedQuests: {},
    preferences: {
      ...DEFAULT_PREFERENCES,
      theme: initialTheme,
    },
  };
}

/**
 * Backend-ready repository interface.
 * Swap `localStorageRepository` with an API client later without touching UI components.
 */
export interface TypingRepository {
  load(): PersistedState;
  save(state: PersistedState): void;
  clear(): PersistedState;
  exportJson(state: PersistedState): string;
  importJson(raw: string): PersistedState | null;
}

export const typingStorage: TypingRepository = {
  load(): PersistedState {
    if (typeof window === 'undefined') return createInitialState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const fallback = createInitialState();
      return {
        version: 1,
        playerName: typeof parsed.playerName === 'string' && parsed.playerName.trim() ? parsed.playerName : fallback.playerName,
        xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? parsed.xp : 0,
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        keyStats: parsed.keyStats && typeof parsed.keyStats === 'object' ? parsed.keyStats : {},
        lessonProgress:
          parsed.lessonProgress && typeof parsed.lessonProgress === 'object'
            ? parsed.lessonProgress
            : {},
        unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
          ? parsed.unlockedAchievements
          : [],
        claimedQuests:
          parsed.claimedQuests && typeof parsed.claimedQuests === 'object'
            ? parsed.claimedQuests
            : {},
        preferences: {
          ...DEFAULT_PREFERENCES,
          ...(parsed.preferences || {}),
        },
      };
    } catch {
      return createInitialState();
    }
  },

  save(state: PersistedState): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.setItem(THEME_KEY, state.preferences.theme);
    } catch {
      // Storage quota exceeded or disabled
    }
  },

  clear(): PersistedState {
    const fresh = createInitialState();
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
    return fresh;
  },

  exportJson(state: PersistedState): string {
    return JSON.stringify(
      {
        app: 'TypingMaster',
        exportedAt: new Date().toISOString(),
        data: state,
      },
      null,
      2
    );
  },

  importJson(raw: string): PersistedState | null {
    try {
      const parsed = JSON.parse(raw) as { app?: string; data?: Partial<PersistedState> };
      const payload = parsed.data ?? (parsed as Partial<PersistedState>);
      if (!payload || !Array.isArray(payload.sessions)) return null;
      const fallback = createInitialState();
      return {
        version: 1,
        playerName: payload.playerName || fallback.playerName,
        xp: typeof payload.xp === 'number' ? payload.xp : 0,
        sessions: payload.sessions,
        keyStats: payload.keyStats || {},
        lessonProgress: payload.lessonProgress || {},
        unlockedAchievements: payload.unlockedAchievements || [],
        claimedQuests: payload.claimedQuests || {},
        preferences: {
          ...DEFAULT_PREFERENCES,
          ...(payload.preferences || {}),
        },
      };
    } catch {
      return null;
    }
  },
};
