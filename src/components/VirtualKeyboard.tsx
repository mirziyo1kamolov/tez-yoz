import { useMemo } from 'react';
import {
  FINGER_INFO,
  findKeyForChar,
  getKeyboardLayout,
  normalizeApostrophe,
} from '../data/keyboardLayouts';
import { KeyStatsMap, Language } from '../types/typing';

interface VirtualKeyboardProps {
  language: Language;
  nextChar: string | null;
  pressedCode: string | null;
  pressedStatus: 'hit' | 'error' | null;
  showFingerGuide: boolean;
  heatmapStats?: KeyStatsMap;
  heatmapMode?: boolean;
  onVirtualKeyClick?: (label: string, code: string) => void;
  compact?: boolean;
}

function HandGuideSvg({ activeFinger, shiftSide }: { activeFinger: number | null; shiftSide: 'left' | 'right' | null }) {
  const isActive = (fingerId: number) => {
    if (activeFinger === fingerId) return true;
    if (shiftSide === 'left' && fingerId === 0) return true;
    if (shiftSide === 'right' && fingerId === 8) return true;
    return false;
  };

  const fillFor = (id: number) =>
    isActive(id)
      ? 'fill-cyan-500 dark:fill-cyan-400 stroke-cyan-600 dark:stroke-cyan-300'
      : 'fill-slate-200/80 dark:fill-slate-800/90 stroke-slate-300 dark:stroke-slate-700';

  return (
    <div className="flex items-center justify-center gap-6 sm:gap-10 py-1 select-none" aria-hidden="true">
      {/* Left hand */}
      <svg viewBox="0 0 110 72" className="w-[88px] h-[56px] sm:w-[104px] sm:h-[64px]">
        {/* Palm */}
        <rect x="26" y="34" width="56" height="32" rx="14" className="fill-slate-200/60 dark:fill-slate-800/60 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
        {/* Pinky (0) */}
        <rect x="18" y="18" width="11" height="28" rx="5.5" className={`${fillFor(0)} transition-colors duration-150`} strokeWidth="1.5" />
        {/* Ring (1) */}
        <rect x="33" y="8" width="12" height="34" rx="6" className={`${fillFor(1)} transition-colors duration-150`} strokeWidth="1.5" />
        {/* Middle (2) */}
        <rect x="49" y="4" width="12" height="36" rx="6" className={`${fillFor(2)} transition-colors duration-150`} strokeWidth="1.5" />
        {/* Index (3) */}
        <rect x="65" y="10" width="12" height="32" rx="6" className={`${fillFor(3)} transition-colors duration-150`} strokeWidth="1.5" />
        {/* Thumb (4) */}
        <rect x="81" y="34" width="20" height="12" rx="6" transform="rotate(24 81 34)" className={`${fillFor(4)} transition-colors duration-150`} strokeWidth="1.5" />
      </svg>

      {/* Right hand */}
      <svg viewBox="0 0 110 72" className="w-[88px] h-[56px] sm:w-[104px] sm:h-[64px]">
        {/* Palm */}
        <rect x="28" y="34" width="56" height="32" rx="14" className="fill-slate-200/60 dark:fill-slate-800/60 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
        {/* Thumb (4) */}
        <rect x="10" y="42" width="20" height="12" rx="6" transform="rotate(-24 10 42)" className={`${fillFor(4)} transition-colors duration-150`} strokeWidth="1.5" />
        {/* Index (5) */}
        <rect x="33" y="10" width="12" height="32" rx="6" className={`${fillFor(5)} transition-colors duration-150`} strokeWidth="1.5" />
        {/* Middle (6) */}
        <rect x="49" y="4" width="12" height="36" rx="6" className={`${fillFor(6)} transition-colors duration-150`} strokeWidth="1.5" />
        {/* Ring (7) */}
        <rect x="65" y="8" width="12" height="34" rx="6" className={`${fillFor(7)} transition-colors duration-150`} strokeWidth="1.5" />
        {/* Pinky (8) */}
        <rect x="81" y="18" width="11" height="28" rx="5.5" className={`${fillFor(8)} transition-colors duration-150`} strokeWidth="1.5" />
      </svg>
    </div>
  );
}

export function VirtualKeyboard({
  language,
  nextChar,
  pressedCode,
  pressedStatus,
  showFingerGuide,
  heatmapStats,
  heatmapMode = false,
  onVirtualKeyClick,
  compact = false,
}: VirtualKeyboardProps) {
  const layout = useMemo(() => getKeyboardLayout(language), [language]);
  const target = useMemo(() => findKeyForChar(nextChar, language), [nextChar, language]);

  const activeFingerInfo = target.key ? FINGER_INFO[target.key.finger] : null;
  const shiftInstruction = target.needsShift
    ? target.shiftSide === 'left'
      ? ' + Chap Shift'
      : ' + O‘ng Shift'
    : '';

  const getHeatStyle = (label: string): { className: string; accText: string | null } => {
    if (!heatmapMode || !heatmapStats) return { className: '', accText: null };
    const norm = normalizeApostrophe(label.toLowerCase());
    const st = heatmapStats[norm];
    if (!st || st.hits + st.misses === 0) {
      return { className: '', accText: null };
    }
    const acc = (st.hits / (st.hits + st.misses)) * 100;
    if (acc < 82) {
      return {
        className: 'bg-rose-500/25 dark:bg-rose-500/30 border-rose-500/60 text-rose-800 dark:text-rose-200',
        accText: `${Math.round(acc)}%`,
      };
    }
    if (acc < 93) {
      return {
        className: 'bg-amber-500/20 dark:bg-amber-500/25 border-amber-500/50 text-amber-800 dark:text-amber-200',
        accText: `${Math.round(acc)}%`,
      };
    }
    return {
      className: 'bg-emerald-500/18 dark:bg-emerald-500/20 border-emerald-500/45 text-emerald-800 dark:text-emerald-200',
      accText: `${Math.round(acc)}%`,
    };
  };

  return (
    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0E1529]/90 p-3 sm:p-4 shadow-sm">
      {/* Finger guidance bar */}
      {showFingerGuide && !heatmapMode && (
        <div className="mb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-200/70 dark:border-slate-800/70">
          <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2 flex-wrap">
            {activeFingerInfo && target.key ? (
              <>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {activeFingerInfo.name}
                </span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="font-mono-typing text-cyan-600 dark:text-cyan-400 font-semibold">
                  {target.key.code === 'Space'
                    ? 'Probel'
                    : target.key.code === 'Enter'
                    ? 'Enter'
                    : `${nextChar === "'" || nextChar === '‘' || nextChar === '’' ? "'" : nextChar}`}
                  {shiftInstruction}
                </span>
              </>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">
                Barmoqlarni asosiy qatorga joylashtiring: F va J (yoki А va О) tugmalarida bo‘rtiqcha bor.
              </span>
            )}
          </div>
          {!compact && (
            <HandGuideSvg
              activeFinger={target.key ? target.key.finger : null}
              shiftSide={target.shiftSide}
            />
          )}
        </div>
      )}

      {/* Heatmap legend */}
      {heatmapMode && (
        <div className="mb-3 flex items-center justify-between flex-wrap gap-2 pb-2.5 border-b border-slate-200/70 dark:border-slate-800/70 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-medium text-slate-800 dark:text-slate-200">
            Tugmalar aniqlik xaritasi
          </span>
          <div className="flex items-center gap-3">
            <span className="text-emerald-600 dark:text-emerald-400">93–100% Yaxshi</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-600 dark:text-amber-400">82–92% O‘rta</span>
            <span aria-hidden="true">·</span>
            <span className="text-rose-600 dark:text-rose-400">&lt;82% Zaif</span>
          </div>
        </div>
      )}

      {/* Keyboard Rows — scrollable gracefully on very small screens */}
      <div className="overflow-x-auto pb-1">
        <div className="flex flex-col gap-1.5 min-w-[600px] max-w-[900px] mx-auto select-none">
          {layout.map((row, rowIdx) => (
            <div key={rowIdx} className="flex gap-1.5 w-full">
              {row.map((key) => {
                const isTarget =
                  !heatmapMode &&
                  (target.key?.code === key.code ||
                    (target.needsShift &&
                      ((target.shiftSide === 'left' && key.code === 'ShiftLeft') ||
                        (target.shiftSide === 'right' && key.code === 'ShiftRight'))));
                const isPressed = pressedCode === key.code;
                const isHitFlash = isPressed && pressedStatus === 'hit';
                const isErrFlash = isPressed && pressedStatus === 'error';
                const fingerMeta = FINGER_INFO[key.finger];
                const heat = getHeatStyle(key.label);

                let keyClasses =
                  'bg-slate-100 dark:bg-slate-800/80 border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200';

                if (heatmapMode && heat.className) {
                  keyClasses = heat.className;
                } else if (showFingerGuide && !key.isModifier && !isTarget && !isPressed) {
                  keyClasses = `${fingerMeta.bgSoft} ${fingerMeta.border} text-slate-800 dark:text-slate-200`;
                }

                if (isTarget) {
                  keyClasses =
                    'bg-gradient-to-b from-cyan-500 to-indigo-600 dark:from-cyan-400 dark:to-indigo-500 border-cyan-400 dark:border-cyan-300 text-white shadow-md glow-cyan -translate-y-[1px]';
                }

                if (isHitFlash) {
                  keyClasses =
                    'bg-emerald-500 border-emerald-400 text-white translate-y-[1px] scale-[0.97]';
                } else if (isErrFlash) {
                  keyClasses =
                    'bg-rose-500 border-rose-400 text-white translate-y-[1px] scale-[0.97] animate-key-shake';
                }

                const displayMain =
                  key.isModifier || key.code === 'Space'
                    ? key.label
                    : target.needsShift && key.shiftLabel && isTarget
                    ? key.shiftLabel
                    : key.label.toUpperCase();

                return (
                  <button
                    key={key.code}
                    type="button"
                    tabIndex={-1}
                    style={{ flexGrow: key.width ?? 1, flexBasis: 0 }}
                    onClick={() => onVirtualKeyClick?.(key.label, key.code)}
                    className={`relative h-10 sm:h-11 rounded-lg border font-mono-typing flex flex-col items-center justify-center transition-all duration-100 cursor-pointer ${keyClasses}`}
                    aria-label={key.label}
                  >
                    {!key.isModifier && key.shiftLabel && !heatmapMode && (
                      <span
                        className={`absolute top-1 left-1.5 text-[9px] leading-none opacity-60 ${
                          isTarget ? 'text-white/90' : ''
                        }`}
                      >
                        {key.shiftLabel}
                      </span>
                    )}
                    <span
                      className={`leading-none font-semibold ${
                        key.isModifier || key.code === 'Space'
                          ? 'text-[10px] sm:text-[11px] font-sans'
                          : 'text-xs sm:text-sm'
                      }`}
                    >
                      {displayMain}
                    </span>
                    {heatmapMode && heat.accText && (
                      <span className="text-[9px] leading-none mt-0.5 font-semibold opacity-90">
                        {heat.accText}
                      </span>
                    )}
                    {key.isHome && !isTarget && !heatmapMode && (
                      <span className="absolute bottom-1 w-2.5 h-[2px] rounded-full bg-current opacity-40" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
