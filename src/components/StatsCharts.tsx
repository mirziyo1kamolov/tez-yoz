import { useState } from 'react';

export interface ChartBucket {
  label: string;
  wpm: number;
  accuracy: number;
  count: number;
}

interface StatsChartsProps {
  buckets: ChartBucket[];
  title: string;
}

export function StatsCharts({ buckets, title }: StatsChartsProps) {
  const [hovered, setHovered] = useState<number | null>(null);

  const width = 760;
  const height = 240;
  const padL = 42;
  const padR = 24;
  const padT = 20;
  const padB = 38;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxWpm = Math.max(40, ...buckets.map((b) => b.wpm)) * 1.18;
  const slotW = buckets.length > 0 ? innerW / buckets.length : innerW;
  const barW = Math.min(34, Math.max(10, slotW * 0.56));

  const yWpm = (val: number) => padT + innerH - (val / maxWpm) * innerH;
  const yAcc = (val: number) => padT + innerH - (val / 100) * innerH;

  const validAccPoints = buckets
    .map((b, i) => ({ b, i }))
    .filter((x) => x.b.count > 0);
  const accLine = validAccPoints
    .map(
      ({ b, i }, idx) =>
        `${idx === 0 ? 'M' : 'L'} ${(padL + slotW * i + slotW / 2).toFixed(1)} ${yAcc(b.accuracy).toFixed(1)}`
    )
    .join(' ');

  const active = hovered !== null ? buckets[hovered] : null;

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-typing">
          {active ? (
            <span>
              {active.label} ·{' '}
              <strong className="text-cyan-600 dark:text-cyan-400">{active.wpm} WPM</strong> ·{' '}
              <strong className="text-indigo-600 dark:text-indigo-400">{active.accuracy}%</strong> ·{' '}
              {active.count} mashq
            </span>
          ) : (
            <span>Ustunlar ustiga olib borib batafsil ko‘ring</span>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[460px]"
          onMouseLeave={() => setHovered(null)}
        >
          <defs>
            <linearGradient id="statsBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#6366F1" stopOpacity="0.72" />
            </linearGradient>
          </defs>

          {/* Horizontal gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((r) => {
            const y = padT + innerH - r * innerH;
            return (
              <g key={r}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeDasharray="3 4"
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono-typing"
                >
                  {Math.round(maxWpm * r)}
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {buckets.map((b, i) => {
            const cx = padL + slotW * i + slotW / 2;
            const barH = b.count > 0 ? Math.max(4, innerH - (yWpm(b.wpm) - padT)) : 0;
            const y = padT + innerH - barH;
            const isHovered = hovered === i;
            return (
              <g
                key={`${b.label}-${i}`}
                onMouseEnter={() => setHovered(i)}
                className="cursor-pointer"
              >
                <rect
                  x={cx - slotW / 2}
                  y={padT}
                  width={slotW}
                  height={innerH + padB}
                  fill="transparent"
                />
                {b.count > 0 ? (
                  <rect
                    x={cx - barW / 2}
                    y={y}
                    width={barW}
                    height={barH}
                    rx="6"
                    fill="url(#statsBarGrad)"
                    opacity={hovered === null || isHovered ? 1 : 0.45}
                    className="transition-opacity duration-150"
                  />
                ) : (
                  <rect
                    x={cx - barW / 2}
                    y={padT + innerH - 3}
                    width={barW}
                    height={3}
                    rx="1.5"
                    className="fill-slate-200 dark:fill-slate-800"
                  />
                )}
                <text
                  x={cx}
                  y={height - 14}
                  textAnchor="middle"
                  className={`text-[10px] font-medium ${
                    isHovered
                      ? 'fill-cyan-600 dark:fill-cyan-400'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }`}
                >
                  {b.label}
                </text>
              </g>
            );
          })}

          {/* Accuracy trend line */}
          {validAccPoints.length >= 2 && (
            <path
              d={accLine}
              fill="none"
              className="stroke-indigo-500 dark:stroke-indigo-400"
              strokeWidth="2"
              strokeDasharray="4 3"
              opacity="0.85"
            />
          )}
          {validAccPoints.map(({ b, i }) => {
            const cx = padL + slotW * i + slotW / 2;
            return (
              <circle
                key={`acc-${i}`}
                cx={cx}
                cy={yAcc(b.accuracy)}
                r={hovered === i ? 4.5 : 3}
                className="fill-indigo-500 dark:fill-indigo-400 stroke-white dark:stroke-[#0E1529]"
                strokeWidth="1.5"
              />
            );
          })}
        </svg>
      </div>

      <div className="mt-2 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-2 rounded-sm bg-gradient-to-r from-cyan-400 to-indigo-500 inline-block" />
          O‘rtacha WPM
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-indigo-500 inline-block" />
          Aniqlik (%)
        </span>
      </div>
    </div>
  );
}
