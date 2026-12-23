import { KeyCapDef, Language } from '../types/typing';

export const FINGER_INFO: Record<
  number,
  { name: string; short: string; color: string; bgSoft: string; border: string }
> = {
  0: {
    name: 'Chap jimjiloq',
    short: 'Ch. jimjiloq',
    color: 'text-rose-600 dark:text-rose-400',
    bgSoft: 'bg-rose-500/10 dark:bg-rose-500/15',
    border: 'border-rose-400/40 dark:border-rose-500/40',
  },
  1: {
    name: 'Chap nomsiz barmoq',
    short: 'Ch. nomsiz',
    color: 'text-amber-600 dark:text-amber-400',
    bgSoft: 'bg-amber-500/10 dark:bg-amber-500/15',
    border: 'border-amber-400/40 dark:border-amber-500/40',
  },
  2: {
    name: 'Chap o‘rta barmoq',
    short: 'Ch. o‘rta',
    color: 'text-emerald-600 dark:text-emerald-400',
    bgSoft: 'bg-emerald-500/10 dark:bg-emerald-500/15',
    border: 'border-emerald-400/40 dark:border-emerald-500/40',
  },
  3: {
    name: 'Chap ko‘rsatkich barmoq',
    short: 'Ch. ko‘rsatkich',
    color: 'text-cyan-600 dark:text-cyan-400',
    bgSoft: 'bg-cyan-500/10 dark:bg-cyan-500/15',
    border: 'border-cyan-400/40 dark:border-cyan-500/40',
  },
  4: {
    name: 'Bosh barmoq (Probel)',
    short: 'Bosh barmoq',
    color: 'text-slate-600 dark:text-slate-300',
    bgSoft: 'bg-slate-500/10 dark:bg-slate-400/15',
    border: 'border-slate-400/40 dark:border-slate-500/40',
  },
  5: {
    name: 'O‘ng ko‘rsatkich barmoq',
    short: 'O‘. ko‘rsatkich',
    color: 'text-sky-600 dark:text-sky-400',
    bgSoft: 'bg-sky-500/10 dark:bg-sky-500/15',
    border: 'border-sky-400/40 dark:border-sky-500/40',
  },
  6: {
    name: 'O‘ng o‘rta barmoq',
    short: 'O‘. o‘rta',
    color: 'text-indigo-600 dark:text-indigo-400',
    bgSoft: 'bg-indigo-500/10 dark:bg-indigo-500/15',
    border: 'border-indigo-400/40 dark:border-indigo-500/40',
  },
  7: {
    name: 'O‘ng nomsiz barmoq',
    short: 'O‘. nomsiz',
    color: 'text-violet-600 dark:text-violet-400',
    bgSoft: 'bg-violet-500/10 dark:bg-violet-500/15',
    border: 'border-violet-400/40 dark:border-violet-500/40',
  },
  8: {
    name: 'O‘ng jimjiloq',
    short: 'O‘. jimjiloq',
    color: 'text-fuchsia-600 dark:text-fuchsia-400',
    bgSoft: 'bg-fuchsia-500/10 dark:bg-fuchsia-500/15',
    border: 'border-fuchsia-400/40 dark:border-fuchsia-500/40',
  },
};

const LATIN_ROWS: KeyCapDef[][] = [
  [
    { code: 'Backquote', label: '`', shiftLabel: '~', finger: 0, row: 0 },
    { code: 'Digit1', label: '1', shiftLabel: '!', finger: 0, row: 0 },
    { code: 'Digit2', label: '2', shiftLabel: '@', finger: 1, row: 0 },
    { code: 'Digit3', label: '3', shiftLabel: '#', finger: 2, row: 0 },
    { code: 'Digit4', label: '4', shiftLabel: '$', finger: 3, row: 0 },
    { code: 'Digit5', label: '5', shiftLabel: '%', finger: 3, row: 0 },
    { code: 'Digit6', label: '6', shiftLabel: '^', finger: 5, row: 0 },
    { code: 'Digit7', label: '7', shiftLabel: '&', finger: 5, row: 0 },
    { code: 'Digit8', label: '8', shiftLabel: '*', finger: 6, row: 0 },
    { code: 'Digit9', label: '9', shiftLabel: '(', finger: 7, row: 0 },
    { code: 'Digit0', label: '0', shiftLabel: ')', finger: 8, row: 0 },
    { code: 'Minus', label: '-', shiftLabel: '_', finger: 8, row: 0 },
    { code: 'Equal', label: '=', shiftLabel: '+', finger: 8, row: 0 },
    { code: 'Backspace', label: '⌫', width: 1.85, finger: 8, row: 0, isModifier: true },
  ],
  [
    { code: 'Tab', label: 'Tab', width: 1.45, finger: 0, row: 1, isModifier: true },
    { code: 'KeyQ', label: 'q', shiftLabel: 'Q', finger: 0, row: 1 },
    { code: 'KeyW', label: 'w', shiftLabel: 'W', finger: 1, row: 1 },
    { code: 'KeyE', label: 'e', shiftLabel: 'E', finger: 2, row: 1 },
    { code: 'KeyR', label: 'r', shiftLabel: 'R', finger: 3, row: 1 },
    { code: 'KeyT', label: 't', shiftLabel: 'T', finger: 3, row: 1 },
    { code: 'KeyY', label: 'y', shiftLabel: 'Y', finger: 5, row: 1 },
    { code: 'KeyU', label: 'u', shiftLabel: 'U', finger: 5, row: 1 },
    { code: 'KeyI', label: 'i', shiftLabel: 'I', finger: 6, row: 1 },
    { code: 'KeyO', label: 'o', shiftLabel: 'O', finger: 7, row: 1 },
    { code: 'KeyP', label: 'p', shiftLabel: 'P', finger: 8, row: 1 },
    { code: 'BracketLeft', label: '[', shiftLabel: '{', finger: 8, row: 1 },
    { code: 'BracketRight', label: ']', shiftLabel: '}', finger: 8, row: 1 },
    { code: 'Backslash', label: '\\', shiftLabel: '|', width: 1.4, finger: 8, row: 1 },
  ],
  [
    { code: 'CapsLock', label: 'Caps', width: 1.75, finger: 0, row: 2, isModifier: true },
    { code: 'KeyA', label: 'a', shiftLabel: 'A', finger: 0, row: 2, isHome: true },
    { code: 'KeyS', label: 's', shiftLabel: 'S', finger: 1, row: 2, isHome: true },
    { code: 'KeyD', label: 'd', shiftLabel: 'D', finger: 2, row: 2, isHome: true },
    { code: 'KeyF', label: 'f', shiftLabel: 'F', finger: 3, row: 2, isHome: true },
    { code: 'KeyG', label: 'g', shiftLabel: 'G', finger: 3, row: 2 },
    { code: 'KeyH', label: 'h', shiftLabel: 'H', finger: 5, row: 2 },
    { code: 'KeyJ', label: 'j', shiftLabel: 'J', finger: 5, row: 2, isHome: true },
    { code: 'KeyK', label: 'k', shiftLabel: 'K', finger: 6, row: 2, isHome: true },
    { code: 'KeyL', label: 'l', shiftLabel: 'L', finger: 7, row: 2, isHome: true },
    { code: 'Semicolon', label: ';', shiftLabel: ':', finger: 8, row: 2, isHome: true },
    { code: 'Quote', label: "'", shiftLabel: '"', finger: 8, row: 2 },
    { code: 'Enter', label: 'Enter', width: 2.1, finger: 8, row: 2, isModifier: true },
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', width: 2.2, finger: 0, row: 3, isModifier: true },
    { code: 'KeyZ', label: 'z', shiftLabel: 'Z', finger: 0, row: 3 },
    { code: 'KeyX', label: 'x', shiftLabel: 'X', finger: 1, row: 3 },
    { code: 'KeyC', label: 'c', shiftLabel: 'C', finger: 2, row: 3 },
    { code: 'KeyV', label: 'v', shiftLabel: 'V', finger: 3, row: 3 },
    { code: 'KeyB', label: 'b', shiftLabel: 'B', finger: 3, row: 3 },
    { code: 'KeyN', label: 'n', shiftLabel: 'N', finger: 5, row: 3 },
    { code: 'KeyM', label: 'm', shiftLabel: 'M', finger: 5, row: 3 },
    { code: 'Comma', label: ',', shiftLabel: '<', finger: 6, row: 3 },
    { code: 'Period', label: '.', shiftLabel: '>', finger: 7, row: 3 },
    { code: 'Slash', label: '/', shiftLabel: '?', finger: 8, row: 3 },
    { code: 'ShiftRight', label: 'Shift', width: 2.55, finger: 8, row: 3, isModifier: true },
  ],
  [
    { code: 'ControlLeft', label: 'Ctrl', width: 1.4, finger: 0, row: 4, isModifier: true },
    { code: 'AltLeft', label: 'Alt', width: 1.3, finger: 4, row: 4, isModifier: true },
    { code: 'Space', label: 'Probel', width: 6.8, finger: 4, row: 4 },
    { code: 'AltRight', label: 'Alt', width: 1.3, finger: 4, row: 4, isModifier: true },
    { code: 'ControlRight', label: 'Ctrl', width: 1.4, finger: 8, row: 4, isModifier: true },
  ],
];

const RUSSIAN_ROWS: KeyCapDef[][] = [
  [
    { code: 'Backquote', label: 'ё', shiftLabel: 'Ё', finger: 0, row: 0 },
    { code: 'Digit1', label: '1', shiftLabel: '!', finger: 0, row: 0 },
    { code: 'Digit2', label: '2', shiftLabel: '"', finger: 1, row: 0 },
    { code: 'Digit3', label: '3', shiftLabel: '№', finger: 2, row: 0 },
    { code: 'Digit4', label: '4', shiftLabel: ';', finger: 3, row: 0 },
    { code: 'Digit5', label: '5', shiftLabel: '%', finger: 3, row: 0 },
    { code: 'Digit6', label: '6', shiftLabel: ':', finger: 5, row: 0 },
    { code: 'Digit7', label: '7', shiftLabel: '?', finger: 5, row: 0 },
    { code: 'Digit8', label: '8', shiftLabel: '*', finger: 6, row: 0 },
    { code: 'Digit9', label: '9', shiftLabel: '(', finger: 7, row: 0 },
    { code: 'Digit0', label: '0', shiftLabel: ')', finger: 8, row: 0 },
    { code: 'Minus', label: '-', shiftLabel: '_', finger: 8, row: 0 },
    { code: 'Equal', label: '=', shiftLabel: '+', finger: 8, row: 0 },
    { code: 'Backspace', label: '⌫', width: 1.85, finger: 8, row: 0, isModifier: true },
  ],
  [
    { code: 'Tab', label: 'Tab', width: 1.45, finger: 0, row: 1, isModifier: true },
    { code: 'KeyQ', label: 'й', shiftLabel: 'Й', finger: 0, row: 1 },
    { code: 'KeyW', label: 'ц', shiftLabel: 'Ц', finger: 1, row: 1 },
    { code: 'KeyE', label: 'у', shiftLabel: 'У', finger: 2, row: 1 },
    { code: 'KeyR', label: 'к', shiftLabel: 'К', finger: 3, row: 1 },
    { code: 'KeyT', label: 'е', shiftLabel: 'Е', finger: 3, row: 1 },
    { code: 'KeyY', label: 'н', shiftLabel: 'Н', finger: 5, row: 1 },
    { code: 'KeyU', label: 'г', shiftLabel: 'Г', finger: 5, row: 1 },
    { code: 'KeyI', label: 'ш', shiftLabel: 'Ш', finger: 6, row: 1 },
    { code: 'KeyO', label: 'щ', shiftLabel: 'Щ', finger: 7, row: 1 },
    { code: 'KeyP', label: 'з', shiftLabel: 'З', finger: 8, row: 1 },
    { code: 'BracketLeft', label: 'х', shiftLabel: 'Х', finger: 8, row: 1 },
    { code: 'BracketRight', label: 'ъ', shiftLabel: 'Ъ', finger: 8, row: 1 },
    { code: 'Backslash', label: '\\', shiftLabel: '/', width: 1.4, finger: 8, row: 1 },
  ],
  [
    { code: 'CapsLock', label: 'Caps', width: 1.75, finger: 0, row: 2, isModifier: true },
    { code: 'KeyA', label: 'ф', shiftLabel: 'Ф', finger: 0, row: 2, isHome: true },
    { code: 'KeyS', label: 'ы', shiftLabel: 'Ы', finger: 1, row: 2, isHome: true },
    { code: 'KeyD', label: 'в', shiftLabel: 'В', finger: 2, row: 2, isHome: true },
    { code: 'KeyF', label: 'а', shiftLabel: 'А', finger: 3, row: 2, isHome: true },
    { code: 'KeyG', label: 'п', shiftLabel: 'П', finger: 3, row: 2 },
    { code: 'KeyH', label: 'р', shiftLabel: 'Р', finger: 5, row: 2 },
    { code: 'KeyJ', label: 'о', shiftLabel: 'О', finger: 5, row: 2, isHome: true },
    { code: 'KeyK', label: 'л', shiftLabel: 'Л', finger: 6, row: 2, isHome: true },
    { code: 'KeyL', label: 'д', shiftLabel: 'Д', finger: 7, row: 2, isHome: true },
    { code: 'Semicolon', label: 'ж', shiftLabel: 'Ж', finger: 8, row: 2, isHome: true },
    { code: 'Quote', label: 'э', shiftLabel: 'Э', finger: 8, row: 2 },
    { code: 'Enter', label: 'Enter', width: 2.1, finger: 8, row: 2, isModifier: true },
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', width: 2.2, finger: 0, row: 3, isModifier: true },
    { code: 'KeyZ', label: 'я', shiftLabel: 'Я', finger: 0, row: 3 },
    { code: 'KeyX', label: 'ч', shiftLabel: 'Ч', finger: 1, row: 3 },
    { code: 'KeyC', label: 'с', shiftLabel: 'С', finger: 2, row: 3 },
    { code: 'KeyV', label: 'м', shiftLabel: 'М', finger: 3, row: 3 },
    { code: 'KeyB', label: 'и', shiftLabel: 'И', finger: 3, row: 3 },
    { code: 'KeyN', label: 'т', shiftLabel: 'Т', finger: 5, row: 3 },
    { code: 'KeyM', label: 'ь', shiftLabel: 'Ь', finger: 5, row: 3 },
    { code: 'Comma', label: 'б', shiftLabel: 'Б', finger: 6, row: 3 },
    { code: 'Period', label: 'ю', shiftLabel: 'Ю', finger: 7, row: 3 },
    { code: 'Slash', label: '.', shiftLabel: ',', finger: 8, row: 3 },
    { code: 'ShiftRight', label: 'Shift', width: 2.55, finger: 8, row: 3, isModifier: true },
  ],
  [
    { code: 'ControlLeft', label: 'Ctrl', width: 1.4, finger: 0, row: 4, isModifier: true },
    { code: 'AltLeft', label: 'Alt', width: 1.3, finger: 4, row: 4, isModifier: true },
    { code: 'Space', label: 'Пробел', width: 6.8, finger: 4, row: 4 },
    { code: 'AltRight', label: 'Alt', width: 1.3, finger: 4, row: 4, isModifier: true },
    { code: 'ControlRight', label: 'Ctrl', width: 1.4, finger: 8, row: 4, isModifier: true },
  ],
];

export function getKeyboardLayout(language: Language): KeyCapDef[][] {
  return language === Language.RU ? RUSSIAN_ROWS : LATIN_ROWS;
}

export function normalizeApostrophe(ch: string): string {
  if (ch === '‘' || ch === '’' || ch === 'ʻ' || ch === 'ʼ' || ch === '`') {
    return "'";
  }
  return ch;
}

export function findKeyForChar(
  char: string | null,
  language: Language
): { key: KeyCapDef | null; needsShift: boolean; shiftSide: 'left' | 'right' | null } {
  if (!char) return { key: null, needsShift: false, shiftSide: null };
  const layout = getKeyboardLayout(language);
  const normalized = normalizeApostrophe(char);

  if (normalized === ' ') {
    const spaceKey = layout[4].find((k) => k.code === 'Space') ?? null;
    return { key: spaceKey, needsShift: false, shiftSide: null };
  }
  if (normalized === '\n') {
    const enterKey = layout[2].find((k) => k.code === 'Enter') ?? null;
    return { key: enterKey, needsShift: false, shiftSide: null };
  }

  for (const row of layout) {
    for (const key of row) {
      if (key.isModifier) continue;
      if (key.label === normalized) {
        return { key, needsShift: false, shiftSide: null };
      }
      if (key.shiftLabel === normalized) {
        // Opposite hand presses Shift
        const shiftSide = key.finger <= 3 ? 'right' : 'left';
        return { key, needsShift: true, shiftSide };
      }
    }
  }
  return { key: null, needsShift: false, shiftSide: null };
}
