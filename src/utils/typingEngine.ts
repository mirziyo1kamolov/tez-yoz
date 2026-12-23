import {
  ContentType,
  DailyQuestProgress,
  Difficulty,
  KeyStatsMap,
  Language,
  TypingSession,
} from '../types/typing';
import {
  LEVEL_TITLES,
  PASSAGES_BANK,
  SENTENCES_BANK,
  WORDS_BANK,
} from '../data/corpora';
import { normalizeApostrophe } from '../data/keyboardLayouts';

export function charsMatch(expected: string, typed: string): boolean {
  return normalizeApostrophe(expected) === normalizeApostrophe(typed);
}

export function calculateMetrics(
  correctChars: number,
  errorCount: number,
  elapsedSeconds: number
): { wpm: number; cpm: number; accuracy: number } {
  const total = correctChars + errorCount;
  const accuracy = total === 0 ? 100 : Math.max(0, Math.min(100, (correctChars / total) * 100));
  if (elapsedSeconds < 0.5) {
    return { wpm: 0, cpm: 0, accuracy: Number(accuracy.toFixed(1)) };
  }
  const minutes = elapsedSeconds / 60;
  const cpm = Math.round(correctChars / minutes);
  const wpm = Math.round(correctChars / 5 / minutes);
  return {
    wpm: Math.max(0, wpm),
    cpm: Math.max(0, cpm),
    accuracy: Number(accuracy.toFixed(1)),
  };
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export function formatDateShort(iso: string): string {
  const d = new Date(iso);
  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const hour = d.getHours().toString().padStart(2, '0');
  const min = d.getMinutes().toString().padStart(2, '0');
  return `${day}.${month} · ${hour}:${min}`;
}

export function getDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generatePracticeText(
  language: Language,
  difficulty: Difficulty,
  contentType: ContentType,
  minLength = 220
): string {
  if (contentType === ContentType.WORDS) {
    const pool = WORDS_BANK[language][difficulty];
    const words: string[] = [];
    let length = 0;
    while (length < minLength) {
      const batch = shuffle(pool);
      for (const w of batch) {
        words.push(w);
        length += w.length + 1;
        if (length >= minLength) break;
      }
    }
    return words.join(' ');
  }

  if (contentType === ContentType.SENTENCES) {
    const pool = SENTENCES_BANK[language][difficulty];
    const picked = shuffle(pool);
    const out: string[] = [];
    let len = 0;
    let idx = 0;
    while (len < minLength) {
      const s = picked[idx % picked.length];
      out.push(s);
      len += s.length + 1;
      idx++;
    }
    return out.join(' ');
  }

  const passages = PASSAGES_BANK[language][difficulty];
  const choice = passages[Math.floor(Math.random() * passages.length)];
  if (choice.length >= minLength) return choice;
  return `${choice} ${passages[(passages.indexOf(choice) + 1) % passages.length]}`;
}

export function generateWeakKeysDrill(
  weakChars: string[],
  language: Language,
  targetLength = 200
): string {
  const pool = [
    ...WORDS_BANK[language][Difficulty.BEGINNER],
    ...WORDS_BANK[language][Difficulty.INTERMEDIATE],
  ];
  const normalizedWeak = weakChars
    .map((c) => normalizeApostrophe(c.toLowerCase()))
    .filter((c) => c.trim().length === 1);

  if (normalizedWeak.length === 0) {
    return generatePracticeText(language, Difficulty.INTERMEDIATE, ContentType.WORDS, targetLength);
  }

  // Filter words containing any weak character
  const matchingWords = pool.filter((w) => {
    const nw = normalizeApostrophe(w.toLowerCase());
    return normalizedWeak.some((ch) => nw.includes(ch));
  });

  const tokens: string[] = [];
  let len = 0;

  // Include focused rhythmic combos + matching words
  for (let i = 0; i < Math.min(normalizedWeak.length, 4); i++) {
    const ch = normalizedWeak[i];
    const neighbor = normalizedWeak[(i + 1) % normalizedWeak.length];
    tokens.push(`${ch}${neighbor}${ch}`, `${ch}${ch}${neighbor}`);
    len += 8;
  }

  const source = matchingWords.length >= 6 ? matchingWords : pool;
  while (len < targetLength) {
    const picked = shuffle(source);
    for (const w of picked) {
      tokens.push(w);
      len += w.length + 1;
      if (len >= targetLength) break;
    }
  }

  return tokens.join(' ');
}

export function getWeakKeys(
  keyStats: KeyStatsMap,
  limit = 6,
  minAttempts = 2
): Array<{ char: string; hits: number; misses: number; total: number; accuracy: number; errorRate: number }> {
  return Object.entries(keyStats)
    .filter(([char, st]) => char.trim().length === 1 && st.hits + st.misses >= minAttempts)
    .map(([char, st]) => {
      const total = st.hits + st.misses;
      const accuracy = (st.hits / total) * 100;
      return {
        char,
        hits: st.hits,
        misses: st.misses,
        total,
        accuracy: Number(accuracy.toFixed(1)),
        errorRate: Number((100 - accuracy).toFixed(1)),
      };
    })
    .filter((k) => k.misses > 0)
    .sort((a, b) => b.errorRate - a.errorRate || b.misses - a.misses)
    .slice(0, limit);
}

export function getRecommendedDifficulty(sessions: TypingSession[]): {
  difficulty: Difficulty;
  reason: string;
  avgWpm: number;
  avgAcc: number;
} {
  if (sessions.length === 0) {
    return {
      difficulty: Difficulty.BEGINNER,
      reason: "Yangi boshlaganingiz uchun asosiy qator va sodda so‘zlardan boshlash tavsiya etiladi.",
      avgWpm: 0,
      avgAcc: 0,
    };
  }
  const recent = sessions.slice(0, 5);
  const avgWpm = Math.round(recent.reduce((acc, s) => acc + s.wpm, 0) / recent.length);
  const avgAcc = Number(
    (recent.reduce((acc, s) => acc + s.accuracy, 0) / recent.length).toFixed(1)
  );

  if (avgWpm >= 62 && avgAcc >= 95) {
    return {
      difficulty: Difficulty.ADVANCED,
      reason: `Oxirgi ${recent.length} mashqda o‘rtacha ${avgWpm} WPM va ${avgAcc}% aniqlik ko‘rsatdingiz. Endi murakkab matnlarga o‘tish vaqti!`,
      avgWpm,
      avgAcc,
    };
  }
  if (avgWpm >= 35 && avgAcc >= 91) {
    return {
      difficulty: Difficulty.INTERMEDIATE,
      reason: `Natijangiz barqaror (${avgWpm} WPM, ${avgAcc}%). O‘rta darajadagi tabiiy gaplar tezlikni oshiradi.`,
      avgWpm,
      avgAcc,
    };
  }
  return {
    difficulty: Difficulty.BEGINNER,
    reason: `Aniqlikni 94%+ darajaga yetkazish uchun sodda so‘zlarda xotirjam ritm hosil qiling (${avgWpm} WPM, ${avgAcc}%).`,
    avgWpm,
    avgAcc,
  };
}

export function calculateStreak(sessions: TypingSession[]): {
  current: number;
  longest: number;
  activeDaysLast7: Array<{ dateKey: string; label: string; active: boolean; count: number }>;
} {
  const uniqueDays = new Set<string>();
  const dayCounts: Record<string, number> = {};

  for (const s of sessions) {
    const key = getDateKey(new Date(s.date));
    uniqueDays.add(key);
    dayCounts[key] = (dayCounts[key] || 0) + 1;
  }

  // Current streak
  let current = 0;
  const cursor = new Date();
  const todayKey = getDateKey(cursor);
  if (!uniqueDays.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (uniqueDays.has(getDateKey(cursor))) {
    current++;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Longest streak
  const sortedDays = Array.from(uniqueDays).sort();
  let longest = 0;
  let run = 0;
  for (let i = 0; i < sortedDays.length; i++) {
    if (i === 0) {
      run = 1;
    } else {
      const prev = new Date(sortedDays[i - 1]);
      const curr = new Date(sortedDays[i]);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      run = diffDays === 1 ? run + 1 : 1;
    }
    if (run > longest) longest = run;
  }

  const dayNames = ['Yak', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
  const activeDaysLast7: Array<{ dateKey: string; label: string; active: boolean; count: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = getDateKey(d);
    activeDaysLast7.push({
      dateKey: key,
      label: dayNames[d.getDay()],
      active: uniqueDays.has(key),
      count: dayCounts[key] || 0,
    });
  }

  return { current, longest, activeDaysLast7 };
}

export function getLevelInfo(totalXp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  xpForNextLevel: number;
  progressPercent: number;
} {
  // Progressive XP curve: level 1->2 needs 200, then +100 each level
  let level = 1;
  let remaining = Math.max(0, totalXp);
  let needed = 200;
  while (remaining >= needed) {
    remaining -= needed;
    level++;
    needed = 200 + (level - 1) * 90;
  }
  const titleObj =
    [...LEVEL_TITLES].reverse().find((t) => level >= t.minLevel) ?? LEVEL_TITLES[0];
  return {
    level,
    title: titleObj.title,
    currentLevelXp: remaining,
    xpForNextLevel: needed,
    progressPercent: Math.min(100, Math.round((remaining / needed) * 100)),
  };
}

export function calculateSessionXp(
  wpm: number,
  accuracy: number,
  durationSeconds: number
): number {
  const base = Math.max(15, Math.round(durationSeconds * 0.55));
  const speedBonus = Math.round(wpm * 0.65);
  const accBonus = accuracy >= 98 ? 35 : accuracy >= 95 ? 20 : accuracy >= 90 ? 10 : 0;
  return base + speedBonus + accBonus;
}

export function buildDailyQuests(
  sessions: TypingSession[],
  claimedIdsForToday: string[]
): DailyQuestProgress[] {
  const todayKey = getDateKey();
  const todaySessions = sessions.filter((s) => getDateKey(new Date(s.date)) === todayKey);

  const count = todaySessions.length;
  const minutes = Math.floor(
    todaySessions.reduce((acc, s) => acc + s.durationSeconds, 0) / 60
  );
  const highAccCount = todaySessions.filter((s) => s.accuracy >= 95).length;

  return [
    {
      id: 'daily_3_sessions',
      title: '3 ta mashq bajaring',
      description: 'Bugun kamida 3 ta yozish sinovini yakunlang',
      target: 3,
      current: Math.min(3, count),
      unit: 'mashq',
      xpReward: 90,
      completed: count >= 3,
      claimed: claimedIdsForToday.includes('daily_3_sessions'),
    },
    {
      id: 'daily_high_acc',
      title: 'Aniqlik ustasi',
      description: '95% yoki undan yuqori aniqlikda 1 ta mashq bajaring',
      target: 1,
      current: Math.min(1, highAccCount),
      unit: 'ta',
      xpReward: 75,
      completed: highAccCount >= 1,
      claimed: claimedIdsForToday.includes('daily_high_acc'),
    },
    {
      id: 'daily_5_minutes',
      title: '5 daqiqalik diqqat',
      description: 'Bugun jami kamida 5 daqiqa davomida yozing',
      target: 5,
      current: Math.min(5, minutes),
      unit: 'daq',
      xpReward: 110,
      completed: minutes >= 5,
      claimed: claimedIdsForToday.includes('daily_5_minutes'),
    },
  ];
}

// Procedural Web Audio mechanical key click feedback (zero external audio files needed)
let audioCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) audioCtx = new AudioCtx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playKeySound(type: 'hit' | 'error' | 'complete', enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (type === 'complete') {
      const freqs = [523.25, 659.25, 783.99];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.08);
        gain.gain.setValueAtTime(0.06, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.36);
      });
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    if (type === 'hit') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320 + Math.random() * 60, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.032);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.08);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.095);
    }
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export async function generateShareCardDataUrl(params: {
  playerName: string;
  wpm: number;
  cpm: number;
  accuracy: number;
  languageLabel: string;
  streak: number;
  levelTitle: string;
}): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 1080, 600);
  grad.addColorStop(0, '#090D1A');
  grad.addColorStop(0.55, '#0F172A');
  grad.addColorStop(1, '#111B38');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 600);

  // Accent soft glow
  const glow1 = ctx.createRadialGradient(220, 120, 20, 220, 120, 380);
  glow1.addColorStop(0, 'rgba(34, 211, 238, 0.22)');
  glow1.addColorStop(1, 'rgba(34, 211, 238, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, 1080, 600);

  const glow2 = ctx.createRadialGradient(900, 480, 20, 900, 480, 360);
  glow2.addColorStop(0, 'rgba(99, 102, 241, 0.22)');
  glow2.addColorStop(1, 'rgba(99, 102, 241, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, 1080, 600);

  // Subtle border frame
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, 996, 516);

  // Brand
  ctx.fillStyle = '#22D3EE';
  ctx.font = '700 32px system-ui, sans-serif';
  ctx.fillText('TypingMaster', 88, 118);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 22px system-ui, sans-serif';
  ctx.fillText(`${params.playerName} · ${params.levelTitle} · ${params.languageLabel}`, 88, 162);

  // Hero WPM
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 132px monospace';
  ctx.fillText(`${params.wpm}`, 88, 338);

  ctx.fillStyle = '#22D3EE';
  ctx.font = '700 34px system-ui, sans-serif';
  ctx.fillText('WPM', 88 + ctx.measureText(`${params.wpm}`).width + 18 || 320, 330);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 24px system-ui, sans-serif';
  ctx.fillText('Bir daqiqadagi so‘zlar tezligi', 88, 385);

  // Bottom stats
  const stats = [
    { label: 'Aniqlik', value: `${params.accuracy}%` },
    { label: 'CPM', value: `${params.cpm}` },
    { label: 'Zanjir', value: `${params.streak} kun` },
  ];
  stats.forEach((st, i) => {
    const x = 88 + i * 290;
    ctx.fillStyle = '#64748B';
    ctx.font = '500 20px system-ui, sans-serif';
    ctx.fillText(st.label, x, 468);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 40px monospace';
    ctx.fillText(st.value, x, 514);
  });

  return canvas.toDataURL('image/png');
}
