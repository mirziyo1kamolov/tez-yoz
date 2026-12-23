import { useMemo } from 'react';
import { Play, TrendingUp, TrendingDown, Target, ArrowRight } from 'lucide-react';
import {
  Difficulty,
  KeyStatsMap,
  Language,
  TypingSession,
} from '../types/typing';
import { DIFFICULTY_META, LANGUAGE_META } from '../data/corpora';
import {
  getRecommendedDifficulty,
  getWeakKeys,
} from '../utils/typingEngine';
import { VirtualKeyboard } from './VirtualKeyboard';

interface SmartPracticeViewProps {
  sessions: TypingSession[];
  keyStats: KeyStatsMap;
  language: Language;
  currentDifficulty: Difficulty;
  onStartWeakDrill: (weakChars: string[], lang: Language) => void;
  onApplyDifficulty: (difficulty: Difficulty) => void;
  onGoPractice: () => void;
}

export function SmartPracticeView({
  sessions,
  keyStats,
  language,
  currentDifficulty,
  onStartWeakDrill,
  onApplyDifficulty,
  onGoPractice,
}: SmartPracticeViewProps) {
  const weakKeys = useMemo(() => getWeakKeys(keyStats, 8, 2), [keyStats]);
  const recommendation = useMemo(() => getRecommendedDifficulty(sessions), [sessions]);

  // Compare recent 5 sessions vs previous 5 sessions
  const comparison = useMemo(() => {
    if (sessions.length < 2) return null;
    const recent = sessions.slice(0, Math.min(5, Math.ceil(sessions.length / 2)));
    const older = sessions.slice(recent.length, recent.length * 2);
    if (older.length === 0) return null;

    const avg = (arr: TypingSession[], fn: (s: TypingSession) => number) =>
      arr.reduce((sum, item) => sum + fn(item), 0) / arr.length;

    const recentWpm = Math.round(avg(recent, (s) => s.wpm));
    const olderWpm = Math.round(avg(older, (s) => s.wpm));
    const recentAcc = Number(avg(recent, (s) => s.accuracy).toFixed(1));
    const olderAcc = Number(avg(older, (s) => s.accuracy).toFixed(1));
    const recentCpm = Math.round(avg(recent, (s) => s.cpm));
    const olderCpm = Math.round(avg(older, (s) => s.cpm));

    return {
      recentCount: recent.length,
      olderCount: older.length,
      recentWpm,
      olderWpm,
      wpmDelta: recentWpm - olderWpm,
      recentAcc,
      olderAcc,
      accDelta: Number((recentAcc - olderAcc).toFixed(1)),
      recentCpm,
      olderCpm,
      cpmDelta: recentCpm - olderCpm,
    };
  }, [sessions]);

  const totalTrackedKeys = Object.values(keyStats).reduce(
    (sum, k) => sum + k.hits + k.misses,
    0
  );

  return (
    <div className="animate-page-enter space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
            Tahlil qilingan tugmalar: <span className="font-mono-typing font-semibold text-slate-700 dark:text-slate-200">{totalTrackedKeys}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            {LANGUAGE_META[language].name}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Aqlli mashq tizimi
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Platforma sizning haqiqiy xatolaringizni tahlil qilib, zaif harflar bo‘yicha maxsus mashq tuzadi va qiyinlik darajasini avtomatik tavsiya etadi.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            weakKeys.length > 0
              ? onStartWeakDrill(
                  weakKeys.map((k) => k.char),
                  language
                )
              : onGoPractice()
          }
          className="btn-tactile flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 shadow-sm glow-cyan-soft dark:glow-cyan whitespace-nowrap cursor-pointer self-start"
        >
          <Play className="w-4 h-4 fill-current" />
          {weakKeys.length > 0 ? 'Xato harflar mashqini boshlash' : 'Birinchi mashqni boshlash'}
        </button>
      </div>

      {/* Top row: Adaptive difficulty + Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* Adaptive difficulty */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1529] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-cyan-600 dark:text-cyan-400 font-medium mb-2">
              <Target className="w-4 h-4" />
              Moslashuvchan qiyinlik tavsiyasi
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">
              {DIFFICULTY_META[recommendation.difficulty].label} daraja
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
              {recommendation.reason}
            </p>
          </div>
          <div className="flex items-center justify-between flex-wrap gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Hozirgi tanlov:{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                {DIFFICULTY_META[currentDifficulty].label}
              </strong>
            </span>
            {currentDifficulty !== recommendation.difficulty ? (
              <button
                type="button"
                onClick={() => onApplyDifficulty(recommendation.difficulty)}
                className="btn-tactile flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/15 cursor-pointer"
              >
                Tavsiyani qo‘llash
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                Optimal daraja tanlangan
              </span>
            )}
          </div>
        </div>

        {/* Before vs After comparison */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1529] p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-2">
              Oldingi va yangi natijalar taqqoslanishi
            </div>
            {comparison ? (
              <>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  Oxirgi {comparison.recentCount} ta mashq vs avvalgi {comparison.olderCount} ta mashq
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    {
                      label: 'WPM',
                      now: comparison.recentWpm,
                      prev: comparison.olderWpm,
                      delta: comparison.wpmDelta,
                      unit: '',
                    },
                    {
                      label: 'CPM',
                      now: comparison.recentCpm,
                      prev: comparison.olderCpm,
                      delta: comparison.cpmDelta,
                      unit: '',
                    },
                    {
                      label: 'Aniqlik',
                      now: comparison.recentAcc,
                      prev: comparison.olderAcc,
                      delta: comparison.accDelta,
                      unit: '%',
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl bg-slate-50 dark:bg-slate-900/70 p-3 border border-slate-200/70 dark:border-slate-800/80"
                    >
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                        {item.label}
                      </div>
                      <div className="text-xl font-bold font-mono-typing text-slate-900 dark:text-slate-100">
                        {item.now}
                        {item.unit}
                      </div>
                      <div className="mt-1 flex items-center gap-1 text-[11px] font-mono-typing">
                        <span className="text-slate-400">
                          {item.prev}
                          {item.unit}
                        </span>
                        <span
                          className={`flex items-center font-semibold ${
                            item.delta > 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : item.delta < 0
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-500'
                          }`}
                        >
                          {item.delta > 0 ? (
                            <TrendingUp className="w-3 h-3 mr-0.5" />
                          ) : item.delta < 0 ? (
                            <TrendingDown className="w-3 h-3 mr-0.5" />
                          ) : null}
                          {item.delta > 0 ? `+${item.delta}` : item.delta}
                          {item.unit}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="py-6 text-sm text-slate-500 dark:text-slate-400">
                Natijalarni taqqoslash uchun kamida 2 ta yozish mashqini yakunlang. Hozirgi soni: {sessions.length}.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Weak Keys list */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1529] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Eng ko‘p xato qilinadigan harflar
          </h2>
          {weakKeys.length > 0 && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {weakKeys.length} ta tugma e’tibor talab qiladi
            </span>
          )}
        </div>

        {weakKeys.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 py-8 px-4 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              Hozircha zaif harflar aniqlanmadi
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Bir nechta mashq bajaring — tizim avtomatik ravishda xato ko‘p uchraydigan tugmalarni ajratib ko‘rsatadi.
            </p>
            <button
              type="button"
              onClick={onGoPractice}
              className="btn-tactile rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Mashqlarga o‘tish
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {weakKeys.map((wk) => (
              <div
                key={wk.char}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3.5"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono-typing text-xl font-bold text-slate-900 dark:text-slate-50 uppercase">
                    {wk.char === "'" ? "'" : wk.char}
                  </span>
                  <span className="text-xs font-mono-typing font-semibold text-rose-600 dark:text-rose-400">
                    {wk.errorRate}% xato
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mb-2">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-500"
                    style={{ width: `${Math.max(6, wk.errorRate)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono-typing">
                  <span>{wk.misses} xato / {wk.total}</span>
                  <span>{wk.accuracy}% aniq</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Keyboard Heatmap */}
      <VirtualKeyboard
        language={language}
        nextChar={null}
        pressedCode={null}
        pressedStatus={null}
        showFingerGuide={false}
        heatmapStats={keyStats}
        heatmapMode={true}
      />
    </div>
  );
}
