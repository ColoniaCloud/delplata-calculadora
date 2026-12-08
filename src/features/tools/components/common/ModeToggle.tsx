"use client"

import React from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { cn } from '@/features/tools/lib/utils';

export const ModeToggle: React.FC = () => {
  const { uiMode, setUiMode } = useCultivationStore();

  return (
    <div
      role="group"
      aria-label="Modo de calculadora"
      className="flex items-center rounded-xl bg-[#0E1522] p-0.5 border border-zinc-800/90 shadow-inner"
    >
      <button
        type="button"
        aria-pressed={uiMode === 'simple'}
        onClick={() => setUiMode('simple')}
        className={cn(
          'min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-sans font-semibold transition-all duration-150 touch-manipulation',
          uiMode === 'simple'
            ? 'bg-[#8DDC0B] text-black font-bold shadow-sm'
            : 'text-zinc-300 hover:text-white'
        )}
      >
        Simple
      </button>
      <button
        type="button"
        aria-pressed={uiMode === 'advanced'}
        onClick={() => setUiMode('advanced')}
        className={cn(
          'min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-sans font-semibold transition-all duration-150 touch-manipulation',
          uiMode === 'advanced'
            ? 'bg-[#8DDC0B] text-black font-bold shadow-sm'
            : 'text-zinc-300 hover:text-white'
        )}
      >
        Avanzado
      </button>
    </div>
  );
};
