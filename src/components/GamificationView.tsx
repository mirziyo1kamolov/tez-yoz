import { useMemo, useState } from 'react';
import {
  Flame,
  Trophy,
  Award,
  Share2,
  Download,
  CheckCircle2,
  Lock,
  Edit3,
  Check,
} from 'lucide-react';
import { Language, PersistedState, TestMode, WeeklyCompetitor } from '../types/typing';
import {
  ACHIEVEMENTS,
  LANGUAGE_META,
  WEEKLY_CHALLENGE_BENCHMARKS,
} from '../data/corpora';
import {
  buildDailyQuests,
  calculateStreak,
  getDateKey,
  getLevelInfo,
} from '../utils/typingEngine';

interface GamificationViewProps {
  state: PersistedState;
  onClaimQuest: (questId: string, xpReward: number) => void;
  onUpdatePlayerName: (name: string) => void;
  onShareProfile: () => void;
  onDownloadProfileCard: () => void;
}

export function GamificationView({
  state,
  onClaimQuest,
  onUpdatePlayerName,
  onShareProfile,
  onDownloadProfileCard,
}: GamificationViewProps) {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(state.playerName);

  const levelInfo = useMemo(() => getLevelInfo(state.xp), [state.xp]);
  const streak = useMemo(() => calculateStreak(state.sessions), [state.sessions]);
  const todayKey = getDateKey();
  const claimedToday = state.claimedQuests[todayKey] || [];
  const dailyQuests = useMemo(
    () => buildDailyQuests(state.sessions, claimedToday),
    [state.sessions, claimedToday]
  );

  // Weekly XP from last 7 days
  const weeklyStats = useMemo(() => {
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = state.sessions.filter((s) => new Date(s.date).getTime() >= cutoff);
    const weeklyXp = recent.reduce((acc, s) => acc + s.xpEarned, 0);
    const bestWpm = recent.length ? Math.max(...recent.map((s) => s.wpm)) : 0;
    const avgAcc = recent.length
      ? Number((recent.reduce((acc, s) => acc + s.accuracy, 0) / recent.length).toFixed(1))
      : 0;
    return { weeklyXp, bestWpm, avgAcc, count: recent.length };
  }, [state.sessions]);

  const leaderboard: WeeklyCompetitor[] = useMemo(() => {
    const userRow: WeeklyCompetitor = {
      id: 'user',
      name: state.playerName,
      city: 'Siz',
      bestWpm: weeklyStats.bestWpm,
      accuracy: weeklyStats.avgAcc,
      weeklyXp: weeklyStats.weeklyXp,
      isUser: true,
    };
    return [...WEEKLY_CHALLENGE_BENCHMARKS, userRow].sort(
      (a, b) => b.weeklyXp - a.weeklyXp || b.bestWpm - a.bestWpm
    );
  }, [state.playerName, weeklyStats]);

  // Personal records by language & mode
  const records = useMemo(() => {
    return Object.values(Language).map((lang) => {
      const langSessions = state.sessions.filter((s) => s.language === lang);
      const bestFor = (mode: TestMode) => {
        const list = langSessions.filter((s) => s.mode === mode);
        return list.length ? Math.max(...list.map((s) => s.wpm)) : 0;
      };
      return {
        lang,
        overall: langSessions.length ? Math.max(...langSessions.map((s) => s.wpm)) : 0,
        m1: bestFor(TestMode.TIME_60),
        m3: bestFor(TestMode.TIME_180),
        m5: bestFor(TestMode.TIME_300),
      };
    });
  }, [state.sessions]);

  const saveName = () => {
    const clean = nameDraft.trim();
    if (clean) {
      onUpdatePlayerName(clean.slice(0, 28));
    } else {
      setNameDraft(state.playerName);
    }
    setEditingName(false);
  };

  return (
    <div className="animate-page-enter space-y-6">
      {/* Profile & Level Hero */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1529] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              {editingName ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && saveName()}
                    className="rounded-lg border border-cyan-500/50 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-base font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={saveName}
                    className="p-1.5 rounded-lg bg-cyan-500 text-white hover:bg-cyan-400 cursor-pointer"
                    aria-label="Saqlash"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                    {state.playerName}
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(state.playerName);
                      setEditingName(true);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    aria-label="Ismni tahrirlash"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>

            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              {levelInfo.level}-daraja · {levelInfo.title}
              <span aria-hidden="true" className="mx-1.5">·</span>
              Jami <span className="font-mono-typing font-semibold text-cyan-600 dark:text-cyan-400">{state.xp} XP</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              {state.unlockedAchievements.length} / {ACHIEVEMENTS.length} yutuq
            </p>

            {/* XP progress bar */}
            <div className="max-w-lg">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5 font-mono-typing">
                <span>Keyingi darajagacha</span>
                <span>
                  {levelInfo.currentLevelXp} / {levelInfo.xpForNextLevel} XP ({levelInfo.progressPercent}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 transition-all duration-300"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onShareProfile}
              className="btn-tactile flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              Natijani ulashish
            </button>
            <button
              type="button"
              onClick={onDownloadProfileCard}
              className="btn-tactile flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:from-cyan-400 hover:to-indigo-500 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Karta yuklash
            </button>
          </div>
        </div>
      </div>

      {/* Streak + Daily Quests */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-stretch">
        {/* Streak card */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1529] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-amber-600 dark:text-amber-400 mb-2">
              <Flame className="w-4 h-4" />
              Ketma-ket kunlar (Streak)
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-4xl font-bold font-mono-typing text-slate-900 dark:text-slate-50">
                {streak.current}
              </span>
              <span className="text-sm text-slate-500 dark:text-slate-400">kun ketma-ket</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
              Eng uzun zanjir: <strong className="font-mono-typing text-slate-800 dark:text-slate-200">{streak.longest} kun</strong>
            </p>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {streak.activeDaysLast7.map((d) => (
              <div
                key={d.dateKey}
                className="flex flex-col items-center gap-1.5"
                title={`${d.dateKey}: ${d.count} mashq`}
              >
                <div
                  className={`w-full aspect-square max-w-[38px] rounded-lg flex items-center justify-center text-xs font-mono-typing font-semibold border transition-colors ${
                    d.active
                      ? 'bg-gradient-to-br from-cyan-500 to-indigo-600 border-cyan-400 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600'
                  }`}
                >
                  {d.active ? d.count : '—'}
                </div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Daily quests */}
        <div className="lg:col-span-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1529] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Kunlik vazifalar
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-typing">
              {dailyQuests.filter((q) => q.completed).length} / {dailyQuests.length} bajarildi
            </span>
          </div>

          <div className="space-y-3">
            {dailyQuests.map((q) => {
              const pct = Math.min(100, Math.round((q.current / q.target) * 100));
              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {q.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {q.description}
                      </div>
                    </div>
                    {q.claimed ? (
                      <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Olindi
                      </span>
                    ) : q.completed ? (
                      <button
                        type="button"
                        onClick={() => onClaimQuest(q.id, q.xpReward)}
                        className="btn-tactile rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 px-3 py-1 text-xs font-semibold text-white shrink-0 cursor-pointer"
                      >
                        +{q.xpReward} XP olish
                      </button>
                    ) : (
                      <span className="font-mono-typing text-xs text-slate-500 dark:text-slate-400 shrink-0">
                        +{q.xpReward} XP
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 flex-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono-typing text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                      {q.current} / {q.target} {q.unit}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Personal records + Weekly challenge */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* Personal Records */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1529] p-5">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-4 h-4 text-amber-500" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Shaxsiy rekordlar
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-medium">Til</th>
                  <th className="py-2 px-3 font-medium text-right">1 daq</th>
                  <th className="py-2 px-3 font-medium text-right">3 daq</th>
                  <th className="py-2 px-3 font-medium text-right">5 daq</th>
                  <th className="py-2 pl-3 font-medium text-right">Eng yuqori</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono-typing">
                {records.map((r) => (
                  <tr key={r.lang}>
                    <td className="py-3 pr-3 font-sans font-medium text-slate-800 dark:text-slate-200">
                      {LANGUAGE_META[r.lang].name}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-600 dark:text-slate-300">
                      {r.m1 ? `${r.m1}` : '—'}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-600 dark:text-slate-300">
                      {r.m3 ? `${r.m3}` : '—'}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-600 dark:text-slate-300">
                      {r.m5 ? `${r.m5}` : '—'}
                    </td>
                    <td className="py-3 pl-3 text-right font-bold text-cyan-600 dark:text-cyan-400">
                      {r.overall ? `${r.overall} WPM` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Weekly Challenge Leaderboard */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1529] p-5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Haftalik musobaqa reytingi
            </h2>
            <span className="text-xs font-mono-typing text-cyan-600 dark:text-cyan-400 font-semibold">
              Siz: {weeklyStats.weeklyXp} XP
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">
            Haftalik natijangiz mahalliy jadvalda solishtirilmoqda (onlayn serverga ulashga tayyor).
          </p>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {leaderboard.map((row, idx) => (
              <div
                key={row.id}
                className={`flex items-center justify-between gap-3 py-2 px-2 rounded-lg text-xs ${
                  row.isUser
                    ? 'bg-cyan-500/10 dark:bg-cyan-400/12 font-semibold text-slate-900 dark:text-slate-50'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 font-mono-typing text-slate-400 shrink-0">
                    {idx + 1}.
                  </span>
                  <div className="truncate">
                    <span className="truncate">{row.name}</span>
                    <span className="text-slate-400 font-normal"> · {row.city}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 font-mono-typing shrink-0">
                  <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">
                    {row.bestWpm} WPM
                  </span>
                  <span
                    className={
                      row.isUser ? 'text-cyan-600 dark:text-cyan-400 font-bold' : ''
                    }
                  >
                    {row.weeklyXp} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Achievements grid */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1529] p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-indigo-500" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Yutuqlar kolleksiyasi
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-typing">
            {state.unlockedAchievements.length} / {ACHIEVEMENTS.length} ochildi
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = state.unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 transition-all ${
                  unlocked
                    ? 'border-cyan-500/40 bg-cyan-500/[0.06] dark:bg-cyan-400/[0.08]'
                    : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className={`text-sm font-semibold ${
                      unlocked
                        ? 'text-slate-900 dark:text-slate-50'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {ach.title}
                  </span>
                  {unlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-2">
                  {ach.description}
                </p>
                <div className="text-[11px] font-mono-typing font-medium text-indigo-600 dark:text-indigo-400">
                  +{ach.xpReward} XP
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
