import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  RotateCcw,
  Shuffle,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Keyboard,
  Hand,
  Square,
  ArrowLeft,
} from 'lucide-react';
import {
  ContentType,
  Difficulty,
  Language,
  TestMode,
  TimelinePoint,
  TypingSession,
  UserPreferences,
} from '../types/typing';
import {
  CONTENT_TYPE_META,
  DIFFICULTY_META,
  LANGUAGE_META,
} from '../data/corpora';
import { findKeyForChar, normalizeApostrophe } from '../data/keyboardLayouts';
import {
  calculateMetrics,
  charsMatch,
  formatDuration,
  generatePracticeText,
  playKeySound,
} from '../utils/typingEngine';
import { VirtualKeyboard } from './VirtualKeyboard';
import { LiveChart } from './LiveChart';

export interface ActiveCustomDrill {
  title: string;
  subtitle: string;
  text: string;
  source: 'smart' | 'lesson';
  language: Language;
  lessonId?: string;
}

interface TypingStudioProps {
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onCompleteSession: (
    session: Omit<TypingSession, 'id' | 'date' | 'xpEarned'>,
    keyEvents: Array<{ char: string; hit: boolean }>
  ) => void;
  customDrill: ActiveCustomDrill | null;
  onClearCustomDrill: () => void;
  resetSignal: number;
  dailyStreak: number;
  levelNumber: number;
  levelTitle: string;
  bestWpm: number;
}

const MODE_OPTIONS: Array<{ value: TestMode; label: string }> = [
  { value: TestMode.TIME_60, label: '1 daq' },
  { value: TestMode.TIME_180, label: '3 daq' },
  { value: TestMode.TIME_300, label: '5 daq' },
  { value: TestMode.UNLIMITED, label: 'Cheksiz' },
];

export function TypingStudio({
  preferences,
  onUpdatePreferences,
  onCompleteSession,
  customDrill,
  onClearCustomDrill,
  resetSignal,
  dailyStreak,
  levelNumber,
  levelTitle,
  bestWpm,
}: TypingStudioProps) {
  const effectiveLang = customDrill ? customDrill.language : preferences.language;
  const effectiveMode = customDrill ? TestMode.UNLIMITED : preferences.mode;
  const modeDurationSec =
    effectiveMode === TestMode.UNLIMITED ? null : Number(effectiveMode);

  const buildText = useCallback(
    (lang: Language, diff: Difficulty, type: ContentType, mode: TestMode) => {
      const targetLen =
        mode === TestMode.TIME_300
          ? 760
          : mode === TestMode.TIME_180
          ? 520
          : 260;
      return generatePracticeText(lang, diff, type, targetLen);
    },
    []
  );

  const [targetText, setTargetText] = useState<string>(() =>
    customDrill
      ? customDrill.text
      : buildText(
          preferences.language,
          preferences.difficulty,
          preferences.contentType,
          preferences.mode
        )
  );
  const [typed, setTyped] = useState<string>('');
  const [totalErrors, setTotalErrors] = useState<number>(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [isFocused, setIsFocused] = useState<boolean>(true);
  const [timeline, setTimeline] = useState<TimelinePoint[]>([]);
  const [pressedCode, setPressedCode] = useState<string | null>(null);
  const [pressedStatus, setPressedStatus] = useState<'hit' | 'error' | null>(null);
  const [showMobileHint, setShowMobileHint] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const textBoxRef = useRef<HTMLDivElement | null>(null);
  const activeCharRef = useRef<HTMLSpanElement | null>(null);
  const keyEventsRef = useRef<Array<{ char: string; hit: boolean }>>([]);
  const flashTimerRef = useRef<number | null>(null);
  const lastRecordedSecRef = useRef<number>(0);
  const finishedRef = useRef<boolean>(false);
  const typedRef = useRef<string>('');
  const errorsRef = useRef<number>(0);
  const startedAtRef = useRef<number | null>(null);
  const timelineRef = useRef<TimelinePoint[]>([]);

  // Keep refs synced for interval callbacks
  typedRef.current = typed;
  errorsRef.current = totalErrors;
  startedAtRef.current = startedAt;
  timelineRef.current = timeline;

  const focusInput = useCallback(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const resetSession = useCallback(
    (newText?: string) => {
      finishedRef.current = false;
      setTyped('');
      setTotalErrors(0);
      setStartedAt(null);
      setElapsedSeconds(0);
      setIsFinished(false);
      setTimeline([]);
      keyEventsRef.current = [];
      lastRecordedSecRef.current = 0;
      if (newText !== undefined) {
        setTargetText(newText);
      }
      setTimeout(focusInput, 10);
    },
    [focusInput]
  );

  // React to customDrill changes
  useEffect(() => {
    if (customDrill) {
      resetSession(customDrill.text);
    } else {
      resetSession(
        buildText(
          preferences.language,
          preferences.difficulty,
          preferences.contentType,
          preferences.mode
        )
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customDrill]);

  // React to external reset signal ("Yangi mashq" header button)
  useEffect(() => {
    if (resetSignal > 0) {
      if (customDrill) {
        resetSession(customDrill.text);
      } else {
        resetSession(
          buildText(
            preferences.language,
            preferences.difficulty,
            preferences.contentType,
            preferences.mode
          )
        );
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  // Compute live correct characters
  const correctCharsCount = useMemo(() => {
    let correct = 0;
    for (let i = 0; i < typed.length; i++) {
      if (i < targetText.length && charsMatch(targetText[i], typed[i])) {
        correct++;
      }
    }
    return correct;
  }, [typed, targetText]);

  const liveMetrics = useMemo(
    () => calculateMetrics(correctCharsCount, totalErrors, elapsedSeconds),
    [correctCharsCount, totalErrors, elapsedSeconds]
  );

  const finalizeSession = useCallback(
    (finalDuration: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setIsFinished(true);
      playKeySound('complete', preferences.soundEnabled);

      const curTyped = typedRef.current;
      let correct = 0;
      for (let i = 0; i < curTyped.length; i++) {
        if (i < targetText.length && charsMatch(targetText[i], curTyped[i])) {
          correct++;
        }
      }
      const errs = errorsRef.current;
      const safeDuration = Math.max(1, Number(finalDuration.toFixed(1)));
      const metrics = calculateMetrics(correct, errs, safeDuration);

      const finalTimeline = [...timelineRef.current];
      const secRound = Math.max(1, Math.round(safeDuration));
      if (
        finalTimeline.length === 0 ||
        finalTimeline[finalTimeline.length - 1].second < secRound
      ) {
        finalTimeline.push({
          second: secRound,
          wpm: metrics.wpm,
          cpm: metrics.cpm,
          accuracy: metrics.accuracy,
          errors: errs,
        });
      }

      onCompleteSession(
        {
          language: effectiveLang,
          difficulty: preferences.difficulty,
          contentType: preferences.contentType,
          mode: effectiveMode,
          wpm: metrics.wpm,
          cpm: metrics.cpm,
          accuracy: metrics.accuracy,
          correctChars: correct,
          errorCount: errs,
          totalTyped: correct + errs,
          durationSeconds: Math.round(safeDuration),
          timeline: finalTimeline,
          source: customDrill ? customDrill.source : 'studio',
          lessonId: customDrill?.lessonId,
        },
        [...keyEventsRef.current]
      );
    },
    [
      customDrill,
      effectiveLang,
      effectiveMode,
      onCompleteSession,
      preferences.contentType,
      preferences.difficulty,
      preferences.soundEnabled,
      targetText,
    ]
  );

  // Accurate high-frequency timer based on wall clock delta
  useEffect(() => {
    if (startedAt === null || isFinished) return;

    const timer = window.setInterval(() => {
      const now = Date.now();
      const elapsed = (now - startedAt) / 1000;
      setElapsedSeconds(elapsed);

      const wholeSec = Math.floor(elapsed);
      if (wholeSec >= 1 && wholeSec > lastRecordedSecRef.current) {
        lastRecordedSecRef.current = wholeSec;
        const curTyped = typedRef.current;
        let correct = 0;
        for (let i = 0; i < curTyped.length; i++) {
          if (i < targetText.length && charsMatch(targetText[i], curTyped[i])) {
            correct++;
          }
        }
        const m = calculateMetrics(correct, errorsRef.current, elapsed);
        setTimeline((prev) => [
          ...prev,
          {
            second: wholeSec,
            wpm: m.wpm,
            cpm: m.cpm,
            accuracy: m.accuracy,
            errors: errorsRef.current,
          },
        ]);
      }

      if (modeDurationSec !== null && elapsed >= modeDurationSec) {
        setElapsedSeconds(modeDurationSec);
        finalizeSession(modeDurationSec);
      }
    }, 120);

    return () => window.clearInterval(timer);
  }, [finalizeSession, isFinished, modeDurationSec, startedAt, targetText]);

  // Keep active character scrolled neatly into view inside the text stage
  useEffect(() => {
    if (activeCharRef.current && textBoxRef.current) {
      const charEl = activeCharRef.current;
      const box = textBoxRef.current;
      const charTop = charEl.offsetTop;
      const desired = Math.max(0, charTop - box.clientHeight * 0.36);
      if (Math.abs(box.scrollTop - desired) > 36) {
        box.scrollTo({ top: desired, behavior: 'smooth' });
      }
    }
  }, [typed.length]);

  // Physical key visual flash helper
  const flashKey = useCallback((code: string, status: 'hit' | 'error') => {
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    setPressedCode(code);
    setPressedStatus(status);
    flashTimerRef.current = window.setTimeout(() => {
      setPressedCode(null);
      setPressedStatus(null);
    }, 145);
  }, []);

  // Process typed input string change (works on BOTH desktop keyboard & mobile soft keyboard!)
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isFinished) return;
    const val = e.target.value;

    // Backspace
    if (val.length < typed.length) {
      setTyped(val);
      flashKey('Backspace', 'hit');
      return;
    }

    // Start timer on very first character
    let activeStart = startedAtRef.current;
    if (activeStart === null && val.length > 0) {
      activeStart = Date.now();
      setStartedAt(activeStart);
    }

    // Process newly inserted characters (usually 1)
    let addedErrors = 0;
    let lastStatus: 'hit' | 'error' = 'hit';
    let lastCode = '';

    for (let i = typed.length; i < val.length; i++) {
      if (i >= targetText.length) break;
      const expected = targetText[i];
      const ch = val[i];
      const isHit = charsMatch(expected, ch);
      keyEventsRef.current.push({
        char: normalizeApostrophe(expected.toLowerCase()),
        hit: isHit,
      });
      if (!isHit) addedErrors++;
      lastStatus = isHit ? 'hit' : 'error';
      const mapped = findKeyForChar(ch, effectiveLang);
      lastCode = mapped.key?.code || '';
    }

    if (addedErrors > 0) {
      setTotalErrors((prev) => prev + addedErrors);
    }
    playKeySound(lastStatus, preferences.soundEnabled);
    if (lastCode) flashKey(lastCode, lastStatus);

    const clamped = val.slice(0, targetText.length);
    setTyped(clamped);

    // Append more text seamlessly in timed modes when user approaches end
    if (modeDurationSec !== null && clamped.length >= targetText.length - 45) {
      const more = buildText(
        effectiveLang,
        preferences.difficulty,
        preferences.contentType,
        TestMode.TIME_60
      );
      setTargetText((prev) => `${prev} ${more}`);
    } else if (modeDurationSec === null && clamped.length >= targetText.length) {
      const elapsed = activeStart ? (Date.now() - activeStart) / 1000 : 1;
      finalizeSession(elapsed);
    }
  };

  // Virtual keyboard tap support (great for tablet/learning clicks!)
  const handleVirtualKeyTap = (label: string, code: string) => {
    focusInput();
    if (isFinished) return;
    if (code === 'Backspace') {
      if (typed.length > 0) {
        setTyped((prev) => prev.slice(0, -1));
        flashKey('Backspace', 'hit');
      }
      return;
    }
    if (
      code === 'ShiftLeft' ||
      code === 'ShiftRight' ||
      code === 'CapsLock' ||
      code === 'Tab' ||
      code === 'ControlLeft' ||
      code === 'ControlRight' ||
      code === 'AltLeft' ||
      code === 'AltRight' ||
      code === 'Enter'
    ) {
      return;
    }
    const ch = code === 'Space' ? ' ' : label;
    const expected = targetText[typed.length];
    const nextCharToInsert =
      expected && expected.toLowerCase() === ch.toLowerCase() ? expected : ch;
    const fakeEvent = {
      target: { value: typed + nextCharToInsert },
    } as React.ChangeEvent<HTMLInputElement>;
    handleInputChange(fakeEvent);
  };

  const handleOptionChange = (patch: Partial<UserPreferences>) => {
    const nextPrefs = { ...preferences, ...patch };
    onUpdatePreferences(patch);
    if (
      patch.language !== undefined ||
      patch.difficulty !== undefined ||
      patch.contentType !== undefined ||
      patch.mode !== undefined
    ) {
      if (customDrill) onClearCustomDrill();
      resetSession(
        buildText(
          nextPrefs.language,
          nextPrefs.difficulty,
          nextPrefs.contentType,
          nextPrefs.mode
        )
      );
    }
  };

  // Global keyboard shortcut: Esc or Tab+Enter to restart smoothly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        resetSession(
          customDrill
            ? customDrill.text
            : buildText(
                preferences.language,
                preferences.difficulty,
                preferences.contentType,
                preferences.mode
              )
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [buildText, customDrill, preferences, resetSession]);

  const remainingDisplay =
    modeDurationSec !== null
      ? formatDuration(Math.max(0, modeDurationSec - elapsedSeconds))
      : formatDuration(elapsedSeconds);

  const progressPercent =
    modeDurationSec !== null
      ? Math.min(100, (elapsedSeconds / modeDurationSec) * 100)
      : targetText.length > 0
      ? Math.min(100, (typed.length / targetText.length) * 100)
      : 0;

  const nextChar = typed.length < targetText.length ? targetText[typed.length] : null;

  return (
    <div className="animate-page-enter space-y-5">
      {/* Compact Workspace Summary & Controls Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          {customDrill ? (
            <div className="flex items-center gap-2 mb-1">
              <button
                type="button"
                onClick={onClearCustomDrill}
                className="flex items-center gap-1 text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Erkin mashqqa qaytish
              </button>
              <span aria-hidden="true" className="text-slate-400 text-xs">·</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {customDrill.source === 'smart' ? 'Aqlli mashq' : 'Klaviatura darsi'}
              </span>
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              {levelNumber}-daraja · {levelTitle}
              <span aria-hidden="true" className="mx-1.5">·</span>
              Rekord: <span className="font-mono-typing font-semibold text-slate-700 dark:text-slate-200">{bestWpm} WPM</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              Zanjir: <span className="font-mono-typing font-semibold text-slate-700 dark:text-slate-200">{dailyStreak} kun</span>
            </p>
          )}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {customDrill ? customDrill.title : 'Tez yozish studiyasi'}
          </h1>
          {customDrill && (
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              {customDrill.subtitle}
            </p>
          )}
        </div>

        {/* Utility switches: Sound, Keyboard, Finger Guide, Theme */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => onUpdatePreferences({ soundEnabled: !preferences.soundEnabled })}
            className={`btn-tactile flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
              preferences.soundEnabled
                ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
            }`}
            title="Ovoz effekti"
          >
            {preferences.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            Ovoz
          </button>
          <button
            type="button"
            onClick={() => onUpdatePreferences({ showKeyboard: !preferences.showKeyboard })}
            className={`btn-tactile flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
              preferences.showKeyboard
                ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            Klaviatura
          </button>
          <button
            type="button"
            onClick={() => onUpdatePreferences({ showFingerGuide: !preferences.showFingerGuide })}
            className={`btn-tactile flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
              preferences.showFingerGuide
                ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Hand className="w-3.5 h-3.5" />
            Barmoqlar
          </button>
          <button
            type="button"
            onClick={() =>
              onUpdatePreferences({
                theme: preferences.theme === 'dark' ? 'light' : 'dark',
              })
            }
            className="btn-tactile flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            title="Mavzuni almashtirish"
          >
            {preferences.theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-indigo-500" />
            )}
            {preferences.theme === 'dark' ? 'Yorug‘' : 'Tungi'}
          </button>
        </div>
      </div>

      {/* Mode / Language / Difficulty / Content Toolbar */}
      {!customDrill && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0E1529]/80 p-2">
          {/* Language */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900/90">
            {Object.values(Language).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => handleOptionChange({ language: lang })}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  preferences.language === lang
                    ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {LANGUAGE_META[lang].name}
              </button>
            ))}
          </div>

          <span aria-hidden="true" className="hidden sm:block h-5 w-px bg-slate-200 dark:bg-slate-800" />

          {/* Difficulty */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900/90">
            {Object.values(Difficulty).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => handleOptionChange({ difficulty: diff })}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  preferences.difficulty === diff
                    ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {DIFFICULTY_META[diff].label}
              </button>
            ))}
          </div>

          <span aria-hidden="true" className="hidden sm:block h-5 w-px bg-slate-200 dark:bg-slate-800" />

          {/* Content Type */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900/90">
            {Object.values(ContentType).map((ct) => (
              <button
                key={ct}
                type="button"
                onClick={() => handleOptionChange({ contentType: ct })}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  preferences.contentType === ct
                    ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {CONTENT_TYPE_META[ct]}
              </button>
            ))}
          </div>

          <span aria-hidden="true" className="hidden md:block h-5 w-px bg-slate-200 dark:bg-slate-800" />

          {/* Duration / Mode */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900/90">
            {MODE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleOptionChange({ mode: opt.value })}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  preferences.mode === opt.value
                    ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Live Metrics Strip */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {[
          { label: 'WPM', value: String(liveMetrics.wpm), accent: true },
          { label: 'CPM', value: String(liveMetrics.cpm), accent: false },
          { label: 'Aniqlik', value: `${liveMetrics.accuracy}%`, accent: false },
          { label: 'Xatolar', value: String(totalErrors), err: totalErrors > 0 },
          { label: 'To‘g‘ri', value: String(correctCharsCount), accent: false },
          {
            label: modeDurationSec !== null ? 'Qolgan vaqt' : 'Sarflangan',
            value: remainingDisplay,
            accent: startedAt !== null,
          },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#0E1529]/85 px-3 py-2.5"
          >
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-0.5 truncate">
              {metric.label}
            </div>
            <div
              className={`text-xl sm:text-2xl font-bold font-mono-typing leading-none ${
                metric.err
                  ? 'text-rose-500'
                  : metric.accent
                  ? 'text-cyan-600 dark:text-cyan-400'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {metric.value}
            </div>
          </div>
        ))}
      </div>

      {/* Main Typing Stage */}
      <div
        onClick={() => {
          focusInput();
          setShowMobileHint(false);
        }}
        className={`relative rounded-2xl border transition-all cursor-text bg-white dark:bg-[#0E1529] shadow-sm ${
          isFocused
            ? 'border-cyan-500/60 dark:border-cyan-400/50 ring-4 ring-cyan-500/10'
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        {/* Top progress bar */}
        <div className="h-1 w-full rounded-t-2xl overflow-hidden bg-slate-100 dark:bg-slate-800/80">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500 transition-all duration-150"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Hidden input optimized for both desktop and mobile keyboards */}
        <input
          ref={inputRef}
          type="text"
          value={typed}
          onChange={handleInputChange}
          onFocus={() => {
            setIsFocused(true);
            setShowMobileHint(false);
          }}
          onBlur={() => setIsFocused(false)}
          autoFocus
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          inputMode="text"
          aria-label="Matn yozish maydoni"
          className="absolute inset-0 w-full h-full opacity-0 cursor-text z-10"
        />

        {/* Character Display Area */}
        <div
          ref={textBoxRef}
          className="relative max-h-[210px] sm:max-h-[230px] overflow-y-auto px-5 sm:px-8 py-6 sm:py-8 font-mono-typing text-[19px] sm:text-[23px] leading-[1.85] tracking-[0.01em] select-none break-words"
        >
          {targetText.split('').map((char, idx) => {
            const isTyped = idx < typed.length;
            const isCurrent = idx === typed.length;
            const isCorrect = isTyped && charsMatch(char, typed[idx]);
            const isWrong = isTyped && !isCorrect;

            let cls = 'text-slate-400 dark:text-slate-500/90';
            if (isCorrect) {
              cls = 'text-emerald-600 dark:text-cyan-300';
            } else if (isWrong) {
              cls =
                char === ' '
                  ? 'bg-rose-500/35 text-rose-800 dark:text-rose-200 rounded-sm'
                  : 'text-rose-600 dark:text-rose-400 bg-rose-500/12 underline decoration-rose-500 decoration-2 underline-offset-4 rounded-sm';
            } else if (isCurrent) {
              cls =
                'text-slate-900 dark:text-white bg-cyan-500/15 dark:bg-cyan-400/20 rounded-[3px]';
            }

            return (
              <span
                key={idx}
                ref={isCurrent ? activeCharRef : undefined}
                className={`relative transition-colors duration-75 ${cls}`}
              >
                {isCurrent && (
                  <span className="animate-caret absolute left-0 top-[2px] bottom-[2px] w-[2px] rounded-full bg-cyan-500 dark:bg-cyan-400" />
                )}
                {char}
              </span>
            );
          })}
        </div>

        {/* Bottom stage bar */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            {!isFocused ? (
              <button
                type="button"
                onClick={() => {
                  focusInput();
                  setShowMobileHint(true);
                }}
                className="text-cyan-600 dark:text-cyan-400 font-medium hover:underline cursor-pointer"
              >
                Yozishni davom ettirish uchun shu yerni bosing
              </button>
            ) : startedAt === null ? (
              <span>
                {showMobileHint
                  ? 'Klaviatura tayyor — matnni terishni boshlang'
                  : 'Birinchi harfni bosganingizda taymer ishga tushadi · Esc — qayta boshlash'}
              </span>
            ) : (
              <span className="font-mono-typing">
                {typed.length} / {targetText.length} belgi
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {startedAt !== null && effectiveMode === TestMode.UNLIMITED && !isFinished && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  finalizeSession(elapsedSeconds);
                }}
                className="btn-tactile flex items-center gap-1.5 rounded-lg bg-emerald-500/12 border border-emerald-500/35 px-3 py-1.5 font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
              >
                <Square className="w-3 h-3 fill-current" />
                Tugatish va saqlash
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                resetSession(
                  customDrill
                    ? customDrill.text
                    : buildText(
                        preferences.language,
                        preferences.difficulty,
                        preferences.contentType,
                        preferences.mode
                      )
                );
              }}
              className="btn-tactile flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 px-3 py-1.5 font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Tasodifiy matn
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                resetSession(targetText);
              }}
              className="btn-tactile flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 px-3 py-1.5 font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Qayta boshlash
            </button>
          </div>
        </div>
      </div>

      {/* Live WPM Chart */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-[#0E1529]/85 p-4">
        <LiveChart points={timeline} height={106} />
      </div>

      {/* Interactive Virtual Keyboard */}
      {preferences.showKeyboard && (
        <VirtualKeyboard
          language={effectiveLang}
          nextChar={nextChar}
          pressedCode={pressedCode}
          pressedStatus={pressedStatus}
          showFingerGuide={preferences.showFingerGuide}
          onVirtualKeyClick={handleVirtualKeyTap}
        />
      )}
    </div>
  );
}
