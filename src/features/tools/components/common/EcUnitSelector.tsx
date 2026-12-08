"use client"

import React from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { EcUnit } from '@/features/tools/types/agronomy';
import { cn } from '@/features/tools/lib/utils';

export const EcUnitSelector: React.FC = () => {
  const { ecUnit, setEcUnit } = useCultivationStore();

  const units: { id: EcUnit; label: string; desc: string }[] = [
    { id: 'mS/cm', label: 'mS/cm', desc: 'Conductividad estándar mS/cm' },
    { id: 'ppm500', label: 'PPM 500', desc: 'Escala 500 (Hanna)' },
    { id: 'ppm700', label: 'PPM 700', desc: 'Escala 700 (Truncheon)' },
  ];

  return (
    <div
      role="group"
      aria-label="Unidad de conductividad eléctrica"
      className="flex items-center gap-1 rounded-xl bg-[#0E1522] px-1.5 py-0.5 border border-zinc-800/90 text-xs"
    >
      <span className="hidden sm:inline text-xs font-sans font-semibold text-zinc-400 px-1.5">
        Unidad:
      </span>
      {units.map((u) => (
        <button
          key={u.id}
          type="button"
          aria-pressed={ecUnit === u.id}
          onClick={() => setEcUnit(u.id)}
          title={u.desc}
          className={cn(
            'min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all duration-150 whitespace-nowrap touch-manipulation',
            ecUnit === u.id
              ? 'bg-[#8DDC0B]/20 text-[#8DDC0B] border border-[#8DDC0B]/45'
              : 'text-zinc-300 border border-transparent hover:text-white'
          )}
        >
          {u.label}
        </button>
      ))}
    </div>
  );
};
