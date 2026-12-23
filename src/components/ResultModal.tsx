import {
  RotateCcw,
  Share2,
  Download,
  Brain,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Trophy,
  X,
} from 'lucide-react';
import { TypingSession } from '../types/typing';
import { ACHIEVEMENTS, LANGUAGE_META } from '../data/corpora';
import { formatDuration } from '../utils/typingEngine';
import { LiveChart } from './LiveChart';

interface ResultModalProps {
  session: TypingSession;
  previousSession: TypingSession | null;
  personalBestWpm: number;
  isNewRecord: boolean;
  newlyUnlockedIds: string[];
  onRestart: () => void;
  onNextText: () => void;
  onPracticeWeakKeys: () => void;
  onShareText: () => void;
  onDownloadCard: () => void;
  onClose: () => void;
}

export function ResultModal({
  session,
  previousSession,
  personalBestWpm,
  isNewRecord,
  newlyUnlockedIds,
  onRestart,
  onNextText,
  onPracticeWeakKeys,
  onShareText,
  onDownloadCard,
  onClose,
}: ResultModalProps) {
  const wpmDelta = previousSession ? session.wpm - previousSession.wpm : null;
  const accDelta = previousSession
    ? Number((session.accuracy - previousSession.accuracy).toFixed(1))
    : null;
  const unlockedDefs = ACHIEVEMENTS.filter((a) => newlyUnlockedIds.includes(a.id));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-modal-title"
    >
      <div className="animate-modal-pop relative w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0F172A] shadow-2xl p-6 sm:p-7 my-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Yopish"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="mb-5 pr-8">
          <p className="text-xs font-medium text-cyan-600 dark:text-cyan-400 mb-1">
            {isNewRecord ? 'Yangi shaxsiy rekord!' : 'Mashq yakunlandi'}
            <span aria-hidden="true" className="mx-1.5 text-slate-400">·</span>
            {LANGUAGE_META[session.language].name}
            <span aria-hidden="true" className="mx-1.5 text-slate-400">·</span>
            +{session.xpEarned} XP
          </p>
          <h2
            id="result-modal-title"
            className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
          >
            Natijangiz tahlili
          </h2>
        </div>

        {/* Hero metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Tezlik (WPM)</div>
            <div className="flex items-baseline gap-1.5 font-mono-typing">
              <span className="text-3xl font-bold bg-gradient-to-r from-cyan-600 to-indigo-600 dark:from-cyan-400 dark:to-indigo-400 bg-clip-text text-transparent">
                {session.wpm}
              </span>
              {wpmDelta !== null && wpmDelta !== 0 && (
                <span
                  className={`text-xs font-semibold flex items-center gap-0.5 ${
                    wpmDelta > 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {wpmDelta > 0 ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {wpmDelta > 0 ? `+${wpmDelta}` : wpmDelta}
                </span>
              )}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Aniqlik</div>
            <div className="flex items-baseline gap-1.5 font-mono-typing">
              <span className="text-3xl font-bold text-slate-900 dark:text-slate-50">
                {session.accuracy}%
              </span>
              {accDelta !== null && accDelta !== 0 && (
                <span
                  className={`text-xs font-semibold ${
                    accDelta > 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {accDelta > 0 ? `+${accDelta}` : accDelta}%
                </span>
              )}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">CPM</div>
            <div className="text-2xl font-bold font-mono-typing text-slate-900 dark:text-slate-100">
              {session.cpm}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono-typing">
              {session.correctChars} to‘g‘ri
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Xatolar / Vaqt</div>
            <div className="text-2xl font-bold font-mono-typing text-slate-900 dark:text-slate-100">
              <span className={session.errorCount > 0 ? 'text-rose-500' : 'text-emerald-500'}>
                {session.errorCount}
              </span>
              <span className="text-slate-300 dark:text-slate-700 mx-1">/</span>
              <span className="text-lg">{formatDuration(session.durationSeconds)}</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono-typing">
              Rekord: {personalBestWpm} WPM
            </div>
          </div>
        </div>

        {/* Chart */}
        {session.timeline.length >= 2 && (
          <div className="mb-5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5">
            <LiveChart points={session.timeline} height={116} />
          </div>
        )}

        {/* Newly unlocked achievements */}
        {unlockedDefs.length > 0 && (
          <div className="mb-5 rounded-xl border border-amber-400/40 bg-amber-50/70 dark:bg-amber-500/10 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-300 mb-2">
              <Trophy className="w-3.5 h-3.5" />
              Yangi yutuqlar ochildi
            </div>
            <div className="flex flex-col gap-1.5">
              {unlockedDefs.map((ach) => (
                <div
                  key={ach.id}
                  className="flex items-center justify-between text-xs text-slate-800 dark:text-slate-100"
                >
                  <span className="font-medium">{ach.title}</span>
                  <span className="font-mono-typing text-amber-700 dark:text-amber-300">
                    +{ach.xpReward} XP
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Primary actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onNextText}
            className="btn-tactile flex-1 min-w-[140px] flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 shadow-sm glow-cyan-soft dark:glow-cyan cursor-pointer"
          >
            Keyingi matn
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="btn-tactile flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Qayta boshlash
          </button>
          {session.errorCount > 0 && (
            <button
              type="button"
              onClick={onPracticeWeakKeys}
              className="btn-tactile flex items-center justify-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-4 py-2.5 text-sm font-medium text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/15 cursor-pointer"
            >
              <Brain className="w-4 h-4" />
              Xato harflar
            </button>
          )}
        </div>

        {/* Share bar */}
        <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Natijani do‘stlar bilan ulashing:</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onShareText}
              className="btn-tactile flex items-center gap-1.5 rounded-lg px-3 py-1.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              Matnni nusxalash
            </button>
            <button
              type="button"
              onClick={onDownloadCard}
              className="btn-tactile flex items-center gap-1.5 rounded-lg px-3 py-1.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Rasm yuklab olish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
