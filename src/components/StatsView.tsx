import { useMemo, useRef, useState } from 'react';
import { Download, Upload, Trash2, ArrowRight } from 'lucide-react';
import { Language, PersistedState, TypingSession } from '../types/typing';
import { CONTENT_TYPE_META, LANGUAGE_META } from '../data/corpora';
import { formatDateShort, formatDuration, getDateKey } from '../utils/typingEngine';
import { ChartBucket, StatsCharts } from './StatsCharts';

interface StatsViewProps {
  state: PersistedState;
  onDeleteSession: (id: string) => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => void;
  onClearAll: () => void;
  onGoPractice: () => void;
}

type Period = 'daily' | 'weekly' | 'monthly';

export function StatsView({
  state,
  onDeleteSession,
  onExportJson,
  onImportJson,
  onClearAll,
  onGoPractice,
}: StatsViewProps) {
  const [period, setPeriod] = useState<Period>('daily');
  const [langFilter, setLangFilter] = useState<'all' | Language>('all');
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sessions = state.sessions;

  const summary = useMemo(() => {
    if (sessions.length === 0) {
      return {
        bestWpm: 0,
        avgWpm: 0,
        avgAcc: 0,
        totalSeconds: 0,
        totalChars: 0,
      };
    }
    const bestWpm = Math.max(...sessions.map((s) => s.wpm));
    const avgWpm = Math.round(sessions.reduce((a, s) => a + s.wpm, 0) / sessions.length);
    const avgAcc = Number(
      (sessions.reduce((a, s) => a + s.accuracy, 0) / sessions.length).toFixed(1)
    );
    const totalSeconds = sessions.reduce((a, s) => a + s.durationSeconds, 0);
    const totalChars = sessions.reduce((a, s) => a + s.correctChars, 0);
    return { bestWpm, avgWpm, avgAcc, totalSeconds, totalChars };
  }, [sessions]);

  const buckets: ChartBucket[] = useMemo(() => {
    const now = new Date();
    const aggregate = (list: TypingSession[], label: string): ChartBucket => {
      if (list.length === 0) return { label, wpm: 0, accuracy: 0, count: 0 };
      return {
        label,
        wpm: Math.round(list.reduce((a, s) => a + s.wpm, 0) / list.length),
        accuracy: Number(
          (list.reduce((a, s) => a + s.accuracy, 0) / list.length).toFixed(1)
        ),
        count: list.length,
      };
    };

    if (period === 'daily') {
      const result: ChartBucket[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const key = getDateKey(d);
        const dayStr = `${d.getDate().toString().padStart(2, '0')}.${(d.getMonth() + 1)
          .toString()
          .padStart(2, '0')}`;
        const list = sessions.filter((s) => getDateKey(new Date(s.date)) === key);
        result.push(aggregate(list, i === 0 ? 'Bugun' : dayStr));
      }
      return result;
    }

    if (period === 'weekly') {
      const result: ChartBucket[] = [];
      for (let w = 5; w >= 0; w--) {
        const end = new Date(now);
        end.setDate(now.getDate() - w * 7);
        end.setHours(23, 59, 59, 999);
        const start = new Date(end);
        start.setDate(end.getDate() - 6);
        start.setHours(0, 0, 0, 0);
        const list = sessions.filter((s) => {
          const t = new Date(s.date).getTime();
          return t >= start.getTime() && t <= end.getTime();
        });
        result.push(aggregate(list, w === 0 ? 'Shu hafta' : `${w} h. oldin`));
      }
      return result;
    }

    // Monthly (last 6 months)
    const months = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
    const result: ChartBucket[] = [];
    for (let m = 5; m >= 0; m--) {
      const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const list = sessions.filter((s) => {
        const sd = new Date(s.date);
        return sd.getFullYear() === d.getFullYear() && sd.getMonth() === d.getMonth();
      });
      result.push(aggregate(list, months[d.getMonth()]));
    }
    return result;
  }, [period, sessions]);

  const langBreakdown = useMemo(() => {
    return Object.values(Language).map((lang) => {
      const list = sessions.filter((s) => s.language === lang);
      return {
        lang,
        count: list.length,
        avgWpm: list.length ? Math.round(list.reduce((a, s) => a + s.wpm, 0) / list.length) : 0,
        bestWpm: list.length ? Math.max(...list.map((s) => s.wpm)) : 0,
        avgAcc: list.length
          ? Number((list.reduce((a, s) => a + s.accuracy, 0) / list.length).toFixed(1))
          : 0,
      };
    });
  }, [sessions]);

  const filteredSessions = useMemo(
    () =>
      langFilter === 'all'
        ? sessions
        : sessions.filter((s) => s.language === langFilter),
    [langFilter, sessions]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="animate-page-enter space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
            Mahalliy xotirada saqlanadi · Backend sinxronizatsiyaga tayyor
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Statistika va tarix
          </h1>
        </div>

        {/* Backup / Export / Import actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={onExportJson}
            className="btn-tactile flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Eksport (JSON)
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-tactile flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Import
          </button>
        </div>
      </div>

      {/* Empty state */}
      {sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-[#0E1529]/70 py-14 px-6 text-center">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
            Hali birorta ham natija yo‘q
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-6">
            Birinchi mashqni yakunlashingiz bilan kunlik, haftalik va oylik grafiklar hamda to‘liq natijalar tarixi shu yerda paydo bo‘ladi.
          </p>
          <button
            type="button"
            onClick={onGoPractice}
            className="btn-tactile inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-cyan-400 hover:to-indigo-500 cursor-pointer"
          >
            Mashqni boshlash
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <>
          {/* Summary KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: 'Eng yuqori WPM', value: `${summary.bestWpm}`, highlight: true },
              { label: 'O‘rtacha WPM', value: `${summary.avgWpm}` },
              { label: 'O‘rtacha aniqlik', value: `${summary.avgAcc}%` },
              { label: 'Mashq vaqti', value: formatDuration(summary.totalSeconds) },
              { label: 'Jami mashqlar', value: `${sessions.length}` },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1529] p-4"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                  {item.label}
                </div>
                <div
                  className={`text-2xl font-bold font-mono-typing ${
                    item.highlight
                      ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 dark:from-cyan-400 dark:to-indigo-400 bg-clip-text text-transparent'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          {/* Chart section with Daily / Weekly / Monthly switcher */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1529] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-0.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
                {([
                  { key: 'daily', label: 'Kunlik' },
                  { key: 'weekly', label: 'Haftalik' },
                  { key: 'monthly', label: 'Oylik' },
                ] as const).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setPeriod(tab.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      period === tab.key
                        ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-typing">
                Jami yozilgan: {summary.totalChars.toLocaleString()} belgi
              </span>
            </div>

            <StatsCharts
              buckets={buckets}
              title={
                period === 'daily'
                  ? 'Oxirgi 7 kunlik natijalar'
                  : period === 'weekly'
                  ? 'Oxirgi 6 haftalik rivojlanish'
                  : 'Oxirgi 6 oylik dinamika'
              }
            />
          </div>

          {/* Language breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {langBreakdown.map((item) => (
              <div
                key={item.lang}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1529] p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {LANGUAGE_META[item.lang].name}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-typing">
                    {item.count} mashq
                  </span>
                </div>
                <div className="flex items-baseline gap-4 font-mono-typing">
                  <div>
                    <div className="text-xl font-bold text-cyan-600 dark:text-cyan-400">
                      {item.bestWpm}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Rekord WPM</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                      {item.avgWpm}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">O‘rtacha</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                      {item.avgAcc}%
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Aniqlik</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* History Table */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1529] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Natijalar tarixi
              </h2>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => setLangFilter('all')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                      langFilter === 'all'
                        ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Barchasi
                  </button>
                  {Object.values(Language).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setLangFilter(l)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                        langFilter === l
                          ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {LANGUAGE_META[l].short}
                    </button>
                  ))}
                </div>

                {confirmClear ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClearAll();
                        setConfirmClear(false);
                      }}
                      className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-500 cursor-pointer"
                    >
                      Ha, o‘chirish
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
                    >
                      Bekor
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="text-xs text-slate-400 hover:text-rose-500 px-2 py-1 transition-colors cursor-pointer"
                  >
                    Tarixni tozalash
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Sana</th>
                    <th className="py-2.5 pr-4 font-medium">Til / Tur</th>
                    <th className="py-2.5 pr-4 font-medium text-right">WPM</th>
                    <th className="py-2.5 pr-4 font-medium text-right">CPM</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Aniqlik</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Xato</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Vaqt</th>
                    <th className="py-2.5 text-right font-medium">Amal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {filteredSessions.slice(0, 40).map((s) => (
                    <tr
                      key={s.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors"
                    >
                      <td className="py-2.5 pr-4 font-mono-typing text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {formatDateShort(s.date)}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {LANGUAGE_META[s.language].name}
                        <span aria-hidden="true" className="mx-1.5 text-slate-400">·</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {s.source === 'smart'
                            ? 'Aqlli'
                            : s.source === 'lesson'
                            ? 'Dars'
                            : CONTENT_TYPE_META[s.contentType]}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono-typing font-bold text-cyan-600 dark:text-cyan-400">
                        {s.wpm}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono-typing text-slate-700 dark:text-slate-300">
                        {s.cpm}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono-typing text-slate-700 dark:text-slate-300">
                        {s.accuracy}%
                      </td>
                      <td
                        className={`py-2.5 pr-4 text-right font-mono-typing ${
                          s.errorCount > 0 ? 'text-rose-500' : 'text-emerald-500'
                        }`}
                      >
                        {s.errorCount}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono-typing text-slate-600 dark:text-slate-400">
                        {formatDuration(s.durationSeconds)}
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteSession(s.id)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          aria-label="O‘chirish"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
