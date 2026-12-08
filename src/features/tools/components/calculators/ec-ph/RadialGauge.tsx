"use client"

import React from 'react';
import { cn } from '@/features/tools/lib/utils';

interface RadialGaugeProps {
  value: number;
  min: number;
  max: number;
  targetMin: number;
  targetMax: number;
  label: string;
  unit: string;
  isPh?: boolean;
}

export const RadialGauge: React.FC<RadialGaugeProps> = ({
  value,
  min,
  max,
  targetMin,
  targetMax,
  label,
  unit,
  isPh = false,
}) => {
  const isPpm = !isPh && unit !== 'mS/cm';
  const decimals = isPh ? 1 : isPpm ? 0 : 2;
  const displayUnit = unit === 'ppm500' ? 'PPM (500)' : unit === 'ppm700' ? 'PPM (700)' : unit;

  const range = Math.max(0.01, max - min);
  const clampedValue = Math.max(min, Math.min(max, value));
  const percentage = (clampedValue - min) / range;

  const warningMargin = isPh ? 0.3 : isPpm ? 150 : 0.3;
  const isOptimal = value >= targetMin && value <= targetMax;
  const isWarning =
    (value >= targetMin - warningMargin && value < targetMin) ||
    (value > targetMax && value <= targetMax + warningMargin);

  let statusColor = 'text-[#8DDC0B]';
  let statusGlow = 'rgba(132, 204, 22, 0.4)';
  let statusBg = 'bg-[#8DDC0B]';
  let statusLabel = 'En rango óptimo';

  if (isWarning) {
    statusColor = 'text-pink-400';
    statusGlow = 'rgba(235, 81, 131, 0.4)';
    statusBg = 'bg-pink-400';
    statusLabel = value < targetMin ? 'Ligeramente bajo' : 'Ligeramente alto';
  } else if (!isOptimal) {
    statusColor = 'text-red-400';
    statusGlow = 'rgba(239, 68, 68, 0.5)';
    statusBg = 'bg-red-500';
    statusLabel = value < targetMin ? 'Déficit crítico' : 'Exceso crítico';
  }

  return (
    <div className="flex flex-col items-center bg-[#020B05] p-3.5 sm:p-4 rounded-xl border border-lime-950 text-center relative overflow-hidden">
      <span className="text-xs font-sans font-bold text-zinc-300 mb-1">
        {label}
      </span>

      {/* Semicircular Gauge SVG */}
      <div className="relative w-40 h-22 my-1.5 flex items-end justify-center">
        <svg className="w-40 h-40 -rotate-90 overflow-visible" viewBox="0 0 100 100" aria-hidden="true">
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="transparent"
            stroke="#1E293B"
            strokeWidth="8"
            strokeDasharray="125.6 125.6"
            strokeDashoffset="0"
          />
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="transparent"
            stroke={isOptimal ? '#8DDC0B' : isWarning ? '#EB5183' : '#EF4444'}
            strokeWidth="8"
            strokeDasharray="125.6 125.6"
            strokeDashoffset={125.6 - percentage * 125.6}
            className="transition-all duration-500"
            style={{ filter: `drop-shadow(0 0 6px ${statusGlow})` }}
          />
        </svg>

        <div className="absolute inset-x-0 bottom-0.5 flex flex-col items-center">
          <span className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-white">
            {value.toFixed(decimals)}
          </span>
          <span className="text-[11px] font-mono text-zinc-300 font-bold">
            {displayUnit}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 mt-2">
        <span className={cn('w-2 h-2 rounded-full', statusBg)} />
        <span className={cn('text-xs font-sans font-bold', statusColor)}>
          {statusLabel}
        </span>
      </div>

      <span className="text-xs text-zinc-400 font-mono mt-1">
        Rango: {targetMin.toFixed(decimals)}–{targetMax.toFixed(decimals)}
      </span>
    </div>
  );
};
