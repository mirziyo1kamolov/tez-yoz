import { useState } from 'react';
import { CheckCircle2, Play, Star } from 'lucide-react';
import { LANGUAGE_META, LESSONS } from '../data/corpora';
import { Language, LessonDef, LessonProgress } from '../types/typing';
import { VirtualKeyboard } from './VirtualKeyboard';

interface KeyboardLessonsViewProps {
  lessonProgress: Record<string, LessonProgress>;
  defaultLanguage: Language;
  onStartLesson: (lesson: LessonDef) => void;
}

export function KeyboardLessonsView({
  lessonProgress,
  defaultLanguage,
  onStartLesson,
}: KeyboardLessonsViewProps) {
  const [selectedLang, setSelectedLang] = useState<Language>(defaultLanguage);
  const [previewKey, setPreviewKey] = useState<string | null>(
    selectedLang === Language.RU ? 'а' : 'f'
  );

  const filtered = LESSONS.filter((l) => l.language === selectedLang).sort(
    (a, b) => a.order - b.order
  );
  const completedCount = filtered.filter((l) => lessonProgress[l.id]?.completed).length;

  return (
    <div className="animate-page-enter space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
            Harflarni o‘rganish · {completedCount} / {filtered.length} dars tugallandi
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Interaktiv klaviatura darslari
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Barmoqlarni to‘g‘ri joylashtiring va har bir qatorni bosqichma-bosqich egallang. Quyidagi klaviaturada istalgan tugmani bosib, qaysi barmoq bilan terilishini ko‘ring.
          </p>
        </div>

        {/* Language filter */}
        <div className="flex items-center gap-0.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shrink-0 self-start">
          {Object.values(Language).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => {
                setSelectedLang(lang);
                setPreviewKey(lang === Language.RU ? 'а' : 'f');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                selectedLang === lang
                  ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {LANGUAGE_META[lang].name}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive finger placement explorer */}
      <VirtualKeyboard
        language={selectedLang}
        nextChar={previewKey}
        pressedCode={null}
        pressedStatus={null}
        showFingerGuide={true}
        onVirtualKeyClick={(label, code) => {
          if (code === 'Space') setPreviewKey(' ');
          else if (label.length === 1) setPreviewKey(label);
        }}
      />

      {/* Lesson cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((lesson) => {
          const prog = lessonProgress[lesson.id];
          const stars = prog?.stars ?? 0;
          return (
            <div
              key={lesson.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1529] p-5 transition-all hover:border-cyan-500/45 dark:hover:border-cyan-400/40"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{lesson.order.toString().padStart(2, '0')}. Bosqich</span>
                  <div className="flex items-center gap-0.5" aria-label={`${stars} yulduz`}>
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= stars
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-1">
                  {lesson.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  {lesson.subtitle}
                </p>

                <div className="text-xs text-slate-500 dark:text-slate-400 mb-4 font-mono-typing">
                  Tugmalar:{' '}
                  <span className="text-slate-800 dark:text-slate-200 font-semibold">
                    {lesson.keys
                      .map((k) => (k === ' ' ? 'Probel' : k.toUpperCase()))
                      .join(' · ')}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-typing">
                  {prog ? (
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {prog.bestWpm} WPM · {prog.bestAccuracy}%
                    </span>
                  ) : (
                    <span>Maqsad: {lesson.targetWpm} WPM · {lesson.targetAccuracy}%</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onStartLesson(lesson)}
                  className="btn-tactile flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:from-cyan-400 hover:to-indigo-500 cursor-pointer shrink-0"
                >
                  <Play className="w-3 h-3 fill-current" />
                  Boshlash
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
