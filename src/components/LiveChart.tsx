import { useState } from 'react';
import { TimelinePoint } from '../types/typing';

interface LiveChartProps {
  points: TimelinePoint[];
  height?: number;
}

export function LiveChart({ points, height = 112 }: LiveChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 600;
  const padX = 28;
  const padY = 16;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  if (points.length < 2) {
    return (
      <div
        className="w-full flex items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400 dark:text-slate-500"
        style={{ height }}
      >
        Yozishni boshlang — jonli tezlik grafigi bu yerda chiziladi
      </div>
    );
  }

  const maxWpm = Math.max(40, ...points.map((p) => p.wpm)) * 1.15;
  const xFor = (i: number) => padX + (i / (points.length - 1)) * innerW;
  const yFor = (val: number) => padY + innerH - (val / maxWpm) * innerH;

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(p.wpm).toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${xFor(points.length - 1).toFixed(1)} ${(padY + innerH).toFixed(1)} L ${padX} ${(padY + innerH).toFixed(1)} Z`;

  const activePoint = hoverIdx !== null ? points[hoverIdx] : points[points.length - 1];

  return (
    <div className="relative w-full">
      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1 px-0.5">
        <span>Jonli WPM grafigi</span>
        <span className="font-mono-typing">
          {activePoint.second}s ·{' '}
          <strong className="text-cyan-600 dark:text-cyan-400">{activePoint.wpm} WPM</strong> ·{' '}
          {activePoint.accuracy}% aniqlik
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        style={{ height }}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="liveWpmGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="liveStrokeGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
        </defs>

        {/* Subtle grid lines */}
        {[0, 0.5, 1].map((ratio) => {
          const y = padY + innerH - ratio * innerH;
          const label = Math.round(maxWpm * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
              <text
                x={padX - 6}
                y={y + 3}
                textAnchor="end"
                className="fill-slate-400 dark:fill-slate-500 text-[9px] font-mono-typing"
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Area & Line */}
        <path d={areaPath} fill="url(#liveWpmGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke="url(#liveStrokeGrad)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Error markers & hover hit zones */}
        {points.map((p, i) => {
          const x = xFor(i);
          const y = yFor(p.wpm);
          const hasNewErr = i > 0 ? p.errors > points[i - 1].errors : p.errors > 0;
          return (
            <g key={p.second} onMouseEnter={() => setHoverIdx(i)}>
              {hasNewErr && (
                <circle
                  cx={x}
                  cy={y}
                  r="3.2"
                  className="fill-rose-500 stroke-white dark:stroke-[#0E1529]"
                  strokeWidth="1.2"
                />
              )}
              {hoverIdx === i && (
                <circle
                  cx={x}
                  cy={y}
                  r="4.5"
                  className="fill-cyan-500 stroke-white dark:stroke-[#0E1529]"
                  strokeWidth="1.5"
                />
              )}
              <rect
                x={x - innerW / points.length / 2}
                y={0}
                width={innerW / points.length}
                height={height}
                fill="transparent"
                className="cursor-crosshair"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
