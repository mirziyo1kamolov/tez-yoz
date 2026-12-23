import {
  Keyboard,
  BarChart3,
  Brain,
  Trophy,
  Type,
} from 'lucide-react';
import { AppRoute } from '../types/typing';

interface HeaderProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onQuickStart: () => void;
}

const NAV_ITEMS: Array<{ route: AppRoute; label: string; shortLabel: string; icon: typeof Type }> = [
  { route: AppRoute.PRACTICE, label: 'Mashqlar', shortLabel: 'Mashq', icon: Type },
  { route: AppRoute.LESSONS, label: 'Klaviatura', shortLabel: 'Darslar', icon: Keyboard },
  { route: AppRoute.SMART, label: 'Aqlli mashq', shortLabel: 'Aqlli', icon: Brain },
  { route: AppRoute.STATS, label: 'Statistika', shortLabel: 'Statistika', icon: BarChart3 },
  { route: AppRoute.ACHIEVEMENTS, label: 'Yutuqlar', shortLabel: 'Yutuq', icon: Trophy },
];

export function Header({ route, onNavigate, onQuickStart }: HeaderProps) {
  return (
    <>
      {/* Strict 3-zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F4F6FA]/85 dark:bg-[#090D1A]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 h-14">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => onNavigate(AppRoute.PRACTICE)}
            className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-cyan-600 to-indigo-600 dark:from-cyan-400 dark:to-indigo-400 bg-clip-text text-transparent whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded"
          >
            TypingMaster
          </button>

          {/* Zone 2: 5 clean single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Asosiy navigatsiya">
            {NAV_ITEMS.map((item) => {
              const active = route === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded ${
                    active
                      ? 'text-cyan-600 dark:text-cyan-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[17px] h-0.5 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onQuickStart}
              className="btn-tactile px-4 py-1.5 text-xs font-semibold text-white rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 shadow-sm glow-cyan-soft dark:glow-cyan whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#090D1A]"
            >
              Yangi mashq
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation bar (compact ~58px, well under 15% viewport height) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D1326]/95 backdrop-blur-md"
        aria-label="Mobil navigatsiya"
      >
        <div className="grid grid-cols-5 h-[58px]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = route === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'text-cyan-600 dark:text-cyan-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.25 : 1.75} />
                <span className="truncate max-w-[68px] whitespace-nowrap">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
