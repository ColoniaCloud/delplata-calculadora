"use client"

import React, { useState, useEffect, useRef } from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/features/tools/lib/utils';

interface TouchNumberInputProps {
  value: number;
  onChange: (nextValue: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  secondaryUnit?: string;
  decimals?: number;
  label?: string;
  ariaLabel: string;
  accent?: 'emerald' | 'amber' | 'danger' | 'sky';
  className?: string;
}

/**
 * Control numérico optimizado para uso táctil en celular:
 * - Botones grandes de - y + (44x44 px) con soporte de pulsación continua.
 * - Entrada directa con fuente >= 16 px (evita zoom automático en iOS Safari) y teclado numérico/decimal.
 * - Permite borrar libremente mientras el usuario escribe, aplicando límites recién al confirmar.
 */
export const TouchNumberInput: React.FC<TouchNumberInputProps> = ({
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  secondaryUnit,
  decimals,
  ariaLabel,
  accent = 'emerald',
  className,
}) => {
  const inferredDecimals =
    decimals !== undefined
      ? decimals
      : step < 1
      ? Math.min(2, String(step).split('.')[1]?.length || 1)
      : 0;

  const formatVal = (n: number) =>
    inferredDecimals > 0 ? Number(n.toFixed(inferredDecimals)).toString() : String(Math.round(n));

  const [draft, setDraft] = useState<string>(formatVal(value));
  const [isFocused, setIsFocused] = useState(false);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const latestValueRef = useRef(value);
  latestValueRef.current = value;

  useEffect(() => {
    if (!isFocused) {
      setDraft(formatVal(value));
    }
  }, [value, isFocused, inferredDecimals]);

  const clampAndRound = (raw: number) => {
    const clamped = Math.min(max, Math.max(min, raw));
    return inferredDecimals > 0
      ? Number(clamped.toFixed(inferredDecimals))
      : Math.round(clamped);
  };

  const applyDelta = (direction: -1 | 1) => {
    const next = clampAndRound(latestValueRef.current + direction * step);
    latestValueRef.current = next;
    setDraft(formatVal(next));
    onChange(next);
  };

  const stopHold = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  };

  const startHold = (direction: -1 | 1) => {
    stopHold();
    applyDelta(direction);
    holdTimerRef.current = setTimeout(() => {
      holdIntervalRef.current = setInterval(() => {
        applyDelta(direction);
      }, 95);
    }, 380);
  };

  useEffect(() => () => stopHold(), []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawText = e.target.value.replace(',', '.');
    // Permitir borrado temporal o escritura de punto decimal
    if (rawText === '' || rawText === '.' || /^-?\d*\.?\d*$/.test(rawText)) {
      setDraft(rawText);
      const parsed = Number(rawText);
      if (rawText !== '' && rawText !== '.' && !Number.isNaN(parsed)) {
        if (parsed >= min && parsed <= max) {
          onChange(
            inferredDecimals > 0
              ? Number(parsed.toFixed(inferredDecimals))
              : Math.round(parsed)
          );
        }
      }
    }
  };

  const commitDraft = () => {
    setIsFocused(false);
    const parsed = Number(draft.replace(',', '.'));
    if (draft.trim() === '' || Number.isNaN(parsed)) {
      setDraft(formatVal(value));
      return;
    }
    const safe = clampAndRound(parsed);
    setDraft(formatVal(safe));
    onChange(safe);
  };

  const accentText =
    accent === 'danger'
      ? 'text-red-400'
      : accent === 'amber'
      ? 'text-pink-400'
      : accent === 'sky'
      ? 'text-sky-400'
      : 'text-[#8DDC0B]';

  const borderHighlight =
    accent === 'danger'
      ? 'border-red-600/70 focus-within:border-red-500'
      : accent === 'amber'
      ? 'border-pink-500/50 focus-within:border-pink-400'
      : 'border-zinc-700/80 focus-within:border-[#8DDC0B]';

  const canDecrement = value > min;
  const canIncrement = value < max;

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-1.5 rounded-xl bg-[#080C14] border p-1 transition-colors',
        borderHighlight,
        className
      )}
    >
      <button
        type="button"
        aria-label={`Disminuir ${ariaLabel}`}
        disabled={!canDecrement}
        onPointerDown={(e) => {
          if (!canDecrement) return;
          e.preventDefault();
          startHold(-1);
        }}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            applyDelta(-1);
          }
        }}
        className={cn(
          'w-11 h-11 rounded-lg flex items-center justify-center border shrink-0 transition-all select-none touch-manipulation',
          canDecrement
            ? 'bg-[#0E1522] border-zinc-700/80 text-white active:scale-95 active:bg-[#8DDC0B] active:text-black'
            : 'bg-zinc-900/40 border-zinc-800/60 text-zinc-600 cursor-not-allowed'
        )}
      >
        <Minus className="w-5 h-5 stroke-[2.5]" />
      </button>

      <div className="flex-1 min-w-0 flex items-baseline justify-center gap-1.5 px-1">
        <input
          type="text"
          inputMode={inferredDecimals > 0 ? 'decimal' : 'numeric'}
          aria-label={ariaLabel}
          value={draft}
          onFocus={(e) => {
            setIsFocused(true);
            e.currentTarget.select();
          }}
          onChange={handleInputChange}
          onBlur={commitDraft}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.currentTarget.blur();
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              applyDelta(1);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              applyDelta(-1);
            }
          }}
          className="w-20 sm:w-24 bg-transparent text-center text-lg sm:text-xl font-mono font-black text-white focus:outline-none no-spinner"
        />
        {unit && (
          <span className={cn('text-xs sm:text-sm font-mono font-bold shrink-0', accentText)}>
            {secondaryUnit || unit}
          </span>
        )}
      </div>

      <button
        type="button"
        aria-label={`Aumentar ${ariaLabel}`}
        disabled={!canIncrement}
        onPointerDown={(e) => {
          if (!canIncrement) return;
          e.preventDefault();
          startHold(1);
        }}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            applyDelta(1);
          }
        }}
        className={cn(
          'w-11 h-11 rounded-lg flex items-center justify-center border shrink-0 transition-all select-none touch-manipulation',
          canIncrement
            ? 'bg-[#0E1522] border-zinc-700/80 text-white active:scale-95 active:bg-[#8DDC0B] active:text-black'
            : 'bg-zinc-900/40 border-zinc-800/60 text-zinc-600 cursor-not-allowed'
        )}
      >
        <Plus className="w-5 h-5 stroke-[2.5]" />
      </button>
    </div>
  );
};
