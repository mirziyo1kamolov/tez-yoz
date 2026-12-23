import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppRoute,
  Difficulty,
  Language,
  LessonDef,
  PersistedState,
  ToastMessage,
  TypingSession,
  UserPreferences,
} from './types/typing';
import { ACHIEVEMENTS, LANGUAGE_META } from './data/corpora';
import { typingStorage } from './services/storage';
import {
  calculateSessionXp,
  calculateStreak,
  generateShareCardDataUrl,
  generateWeakKeysDrill,
  getDateKey,
  getLevelInfo,
  getWeakKeys,
} from './utils/typingEngine';
import { Header } from './components/Header';
import { ActiveCustomDrill, TypingStudio } from './components/TypingStudio';
import { KeyboardLessonsView } from './components/KeyboardLessonsView';
import { SmartPracticeView } from './components/SmartPracticeView';
import { StatsView } from './components/StatsView';
import { GamificationView } from './components/GamificationView';
import { ResultModal } from './components/ResultModal';
import { ToastContainer } from './components/Toast';

export default function App() {
  const [state, setState] = useState<PersistedState>(() => typingStorage.load());
  const [route, setRoute] = useState<AppRoute>(AppRoute.PRACTICE);
  const [customDrill, setCustomDrill] = useState<ActiveCustomDrill | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [resultModalData, setResultModalData] = useState<{
    session: TypingSession;
    previousSession: TypingSession | null;
    personalBestWpm: number;
    isNewRecord: boolean;
    newlyUnlockedIds: string[];
  } | null>(null);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.preferences.theme]);

  // Persist every state change cleanly via backend-ready repository
  useEffect(() => {
    typingStorage.save(state);
  }, [state]);

  const showToast = useCallback((text: string, type: ToastMessage['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const levelInfo = useMemo(() => getLevelInfo(state.xp), [state.xp]);
  const streakInfo = useMemo(() => calculateStreak(state.sessions), [state.sessions]);
  const bestWpmOverall = useMemo(
    () => (state.sessions.length ? Math.max(...state.sessions.map((s) => s.wpm)) : 0),
    [state.sessions]
  );

  const handleUpdatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const handleCompleteSession = useCallback(
    (
      rawSession: Omit<TypingSession, 'id' | 'date' | 'xpEarned'>,
      keyEvents: Array<{ char: string; hit: boolean }>
    ) => {
      const xpEarned = calculateSessionXp(
        rawSession.wpm,
        rawSession.accuracy,
        rawSession.durationSeconds
      );
      const completedSession: TypingSession = {
        ...rawSession,
        id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date: new Date().toISOString(),
        xpEarned,
      };

      // Update key stats
      const nextKeyStats = { ...state.keyStats };
      for (const ev of keyEvents) {
        const key = ev.char;
        if (!key || key.length !== 1) continue;
        const cur = nextKeyStats[key] || { hits: 0, misses: 0 };
        nextKeyStats[key] = {
          hits: cur.hits + (ev.hit ? 1 : 0),
          misses: cur.misses + (ev.hit ? 0 : 1),
        };
      }

      const nextSessions = [completedSession, ...state.sessions];
      const prevBestForLang = state.sessions
        .filter((s) => s.language === completedSession.language)
        .reduce((m, s) => Math.max(m, s.wpm), 0);
      const isNewRecord =
        completedSession.wpm > 0 && completedSession.wpm > prevBestForLang;
      const newBestWpm = Math.max(prevBestForLang, completedSession.wpm);

      // Update lesson progress if applicable
      const nextLessonProgress = { ...state.lessonProgress };
      if (completedSession.source === 'lesson' && completedSession.lessonId) {
        const id = completedSession.lessonId;
        const prev = nextLessonProgress[id];
        const stars =
          completedSession.accuracy >= 97 && completedSession.wpm >= 32
            ? 3
            : completedSession.accuracy >= 92 && completedSession.wpm >= 20
            ? 2
            : 1;
        nextLessonProgress[id] = {
          lessonId: id,
          bestWpm: Math.max(prev?.bestWpm ?? 0, completedSession.wpm),
          bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, completedSession.accuracy),
          completed: true,
          stars: Math.max(prev?.stars ?? 0, stars),
          attempts: (prev?.attempts ?? 0) + 1,
        };
      }

      // Evaluate achievements
      const newStreak = calculateStreak(nextSessions).current;
      const usedLangs = new Set(nextSessions.map((s) => s.language));
      const maxWpmAll = Math.max(...nextSessions.map((s) => s.wpm));
      const unlockedSet = new Set(state.unlockedAchievements);
      const newlyUnlockedIds: string[] = [];
      let achievementBonusXp = 0;

      const checkAch = (id: string, condition: boolean) => {
        if (condition && !unlockedSet.has(id)) {
          unlockedSet.add(id);
          newlyUnlockedIds.push(id);
          const def = ACHIEVEMENTS.find((a) => a.id === id);
          if (def) achievementBonusXp += def.xpReward;
        }
      };

      checkAch('first_session', nextSessions.length >= 1);
      checkAch('speed_40', maxWpmAll >= 40);
      checkAch('speed_60', maxWpmAll >= 60);
      checkAch('speed_80', maxWpmAll >= 80);
      checkAch('speed_100', maxWpmAll >= 100);
      checkAch('acc_98', completedSession.accuracy >= 98 && completedSession.totalTyped >= 30);
      checkAch('acc_100', completedSession.accuracy === 100 && completedSession.totalTyped >= 25);
      checkAch('sessions_5', nextSessions.length >= 5);
      checkAch('sessions_20', nextSessions.length >= 20);
      checkAch('streak_3', newStreak >= 3);
      checkAch('streak_7', newStreak >= 7);
      checkAch('polyglot', usedLangs.size >= 3);

      const previousSession = state.sessions[0] ?? null;

      setState((prev) => ({
        ...prev,
        xp: prev.xp + xpEarned + achievementBonusXp,
        sessions: nextSessions,
        keyStats: nextKeyStats,
        lessonProgress: nextLessonProgress,
        unlockedAchievements: Array.from(unlockedSet),
      }));

      setResultModalData({
        session: completedSession,
        previousSession,
        personalBestWpm: newBestWpm,
        isNewRecord,
        newlyUnlockedIds,
      });
    },
    [state.keyStats, state.lessonProgress, state.sessions, state.unlockedAchievements]
  );

  const handleStartLesson = useCallback((lesson: LessonDef) => {
    setCustomDrill({
      title: lesson.title,
      subtitle: lesson.subtitle,
      text: lesson.text,
      source: 'lesson',
      language: lesson.language,
      lessonId: lesson.id,
    });
    setRoute(AppRoute.PRACTICE);
  }, []);

  const handleStartWeakDrill = useCallback(
    (weakChars: string[], lang: Language) => {
      const drillText = generateWeakKeysDrill(weakChars, lang, 210);
      setCustomDrill({
        title: `Xato harflar mashqi: ${weakChars.slice(0, 5).map((c) => c.toUpperCase()).join(', ')}`,
        subtitle: 'Ko‘p xato qilingan tugmalarni mustahkamlash uchun maxsus yaratilgan matn',
        text: drillText,
        source: 'smart',
        language: lang,
      });
      setRoute(AppRoute.PRACTICE);
      showToast('Maxsus xato harflar mashqi tayyorlandi', 'info');
    },
    [showToast]
  );

  const handleApplyDifficulty = useCallback(
    (difficulty: Difficulty) => {
      setState((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, difficulty },
      }));
      showToast('Qiyinlik darajasi yangilandi', 'success');
    },
    [showToast]
  );

  const handleClaimQuest = useCallback(
    (questId: string, xpReward: number) => {
      const todayKey = getDateKey();
      setState((prev) => {
        const list = prev.claimedQuests[todayKey] || [];
        if (list.includes(questId)) return prev;
        return {
          ...prev,
          xp: prev.xp + xpReward,
          claimedQuests: {
            ...prev.claimedQuests,
            [todayKey]: [...list, questId],
          },
        };
      });
      showToast(`Tabriklaymiz! +${xpReward} XP qo‘shildi`, 'success');
    },
    [showToast]
  );

  const copyShareText = useCallback(
    async (wpm: number, cpm: number, accuracy: number, langLabel: string) => {
      const text = `TypingMaster natijam:\nTezlik: ${wpm} WPM (${cpm} CPM)\nAniqlik: ${accuracy}%\nTil: ${langLabel}\nZanjir: ${streakInfo.current} kun\nDaraja: ${levelInfo.level} (${levelInfo.title})`;
      try {
        await navigator.clipboard.writeText(text);
        showToast('Natija matni nusxalandi — do‘stlarga yuborishingiz mumkin', 'success');
      } catch {
        showToast('Nusxalash imkoni bo‘lmadi', 'error');
      }
    },
    [levelInfo.level, levelInfo.title, showToast, streakInfo.current]
  );

  const downloadShareCard = useCallback(
    async (wpm: number, cpm: number, accuracy: number, langLabel: string) => {
      const url = await generateShareCardDataUrl({
        playerName: state.playerName,
        wpm,
        cpm,
        accuracy,
        languageLabel: langLabel,
        streak: streakInfo.current,
        levelTitle: `${levelInfo.level}-daraja · ${levelInfo.title}`,
      });
      if (!url) {
        showToast('Rasm yaratib bo‘lmadi', 'error');
        return;
      }
      const a = document.createElement('a');
      a.href = url;
      a.download = `typingmaster-${wpm}wpm.png`;
      a.click();
      showToast('Natija kartasi (PNG) yuklab olindi', 'success');
    },
    [levelInfo.level, levelInfo.title, showToast, state.playerName, streakInfo.current]
  );

  const handleExportJson = useCallback(() => {
    const json = typingStorage.exportJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `typingmaster-backup-${getDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Zaxira nusxa (JSON) yuklab olindi', 'success');
  }, [showToast, state]);

  const handleImportJson = useCallback(
    (raw: string) => {
      const imported = typingStorage.importJson(raw);
      if (!imported) {
        showToast('Fayl formati noto‘g‘ri', 'error');
        return;
      }
      setState(imported);
      showToast('Natijalar muvaffaqiyatli tiklandi', 'success');
    },
    [showToast]
  );

  const handleDeleteSession = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        sessions: prev.sessions.filter((s) => s.id !== id),
      }));
      showToast('Yozuv o‘chirildi', 'info');
    },
    [showToast]
  );

  const handleClearAll = useCallback(() => {
    const fresh = typingStorage.clear();
    setState({ ...fresh, preferences: state.preferences });
    showToast('Barcha natijalar tozalandi', 'info');
  }, [showToast, state.preferences]);

  const handleQuickStart = () => {
    setCustomDrill(null);
    setRoute(AppRoute.PRACTICE);
    setResetSignal((n) => n + 1);
  };

  return (
    <div className="min-h-screen studio-canvas flex flex-col bg-[#F4F6FA] dark:bg-[#090D1A] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Header
        route={route}
        onNavigate={setRoute}
        onQuickStart={handleQuickStart}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12">
        {route === AppRoute.PRACTICE && (
          <TypingStudio
            preferences={state.preferences}
            onUpdatePreferences={handleUpdatePreferences}
            onCompleteSession={handleCompleteSession}
            customDrill={customDrill}
            onClearCustomDrill={() => setCustomDrill(null)}
            resetSignal={resetSignal}
            dailyStreak={streakInfo.current}
            levelNumber={levelInfo.level}
            levelTitle={levelInfo.title}
            bestWpm={bestWpmOverall}
          />
        )}

        {route === AppRoute.LESSONS && (
          <KeyboardLessonsView
            lessonProgress={state.lessonProgress}
            defaultLanguage={state.preferences.language}
            onStartLesson={handleStartLesson}
          />
        )}

        {route === AppRoute.SMART && (
          <SmartPracticeView
            sessions={state.sessions}
            keyStats={state.keyStats}
            language={state.preferences.language}
            currentDifficulty={state.preferences.difficulty}
            onStartWeakDrill={handleStartWeakDrill}
            onApplyDifficulty={handleApplyDifficulty}
            onGoPractice={() => setRoute(AppRoute.PRACTICE)}
          />
        )}

        {route === AppRoute.STATS && (
          <StatsView
            state={state}
            onDeleteSession={handleDeleteSession}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onClearAll={handleClearAll}
            onGoPractice={() => setRoute(AppRoute.PRACTICE)}
          />
        )}

        {route === AppRoute.ACHIEVEMENTS && (
          <GamificationView
            state={state}
            onClaimQuest={handleClaimQuest}
            onUpdatePlayerName={(name) => {
              setState((prev) => ({ ...prev, playerName: name }));
              showToast('Ismingiz yangilandi', 'success');
            }}
            onShareProfile={() => {
              const avgAcc = state.sessions.length
                ? Number(
                    (
                      state.sessions.reduce((a, s) => a + s.accuracy, 0) /
                      state.sessions.length
                    ).toFixed(1)
                  )
                : 100;
              copyShareText(
                bestWpmOverall,
                Math.round(bestWpmOverall * 5),
                avgAcc,
                LANGUAGE_META[state.preferences.language].name
              );
            }}
            onDownloadProfileCard={() => {
              const avgAcc = state.sessions.length
                ? Number(
                    (
                      state.sessions.reduce((a, s) => a + s.accuracy, 0) /
                      state.sessions.length
                    ).toFixed(1)
                  )
                : 100;
              downloadShareCard(
                bestWpmOverall,
                Math.round(bestWpmOverall * 5),
                avgAcc,
                LANGUAGE_META[state.preferences.language].name
              );
            }}
          />
        )}
      </main>

      {/* Clean restrained footer */}
      <footer className="hidden md:block border-t border-slate-200/70 dark:border-slate-800/70 py-5 mt-auto">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>TypingMaster · O‘zbek, Ingliz va Rus tillarida professional tez yozish platformasi</span>
          <span>Natijalar brauzer xotirasida (LocalStorage) xavfsiz saqlanadi</span>
        </div>
      </footer>

      {/* Result Modal */}
      {resultModalData && (
        <ResultModal
          session={resultModalData.session}
          previousSession={resultModalData.previousSession}
          personalBestWpm={resultModalData.personalBestWpm}
          isNewRecord={resultModalData.isNewRecord}
          newlyUnlockedIds={resultModalData.newlyUnlockedIds}
          onClose={() => setResultModalData(null)}
          onRestart={() => {
            setResultModalData(null);
            setResetSignal((n) => n + 1);
          }}
          onNextText={() => {
            setResultModalData(null);
            setCustomDrill(null);
            setResetSignal((n) => n + 1);
          }}
          onPracticeWeakKeys={() => {
            const weak = getWeakKeys(state.keyStats, 5, 1).map((k) => k.char);
            const lang = resultModalData.session.language;
            setResultModalData(null);
            if (weak.length > 0) {
              handleStartWeakDrill(weak, lang);
            } else {
              setRoute(AppRoute.SMART);
            }
          }}
          onShareText={() =>
            copyShareText(
              resultModalData.session.wpm,
              resultModalData.session.cpm,
              resultModalData.session.accuracy,
              LANGUAGE_META[resultModalData.session.language].name
            )
          }
          onDownloadCard={() =>
            downloadShareCard(
              resultModalData.session.wpm,
              resultModalData.session.cpm,
              resultModalData.session.accuracy,
              LANGUAGE_META[resultModalData.session.language].name
            )
          }
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
