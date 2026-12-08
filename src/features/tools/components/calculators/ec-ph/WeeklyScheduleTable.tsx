"use client"

import React, { useState } from 'react';
import { WeeklyEcPhTarget } from '@/features/tools/types/ec-ph';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { convertEcToPpm } from '@/features/tools/config/ec-ph-tables';
import { ChevronDown, ChevronUp, CalendarRange } from 'lucide-react';

interface WeeklyScheduleTableProps {
  weeklyCycleTable: WeeklyEcPhTarget[];
}

export const WeeklyScheduleTable: React.FC<WeeklyScheduleTableProps> = ({ weeklyCycleTable }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { ecUnit } = useCultivationStore();

  return (
    <div className="border border-lime-950 rounded-xl overflow-hidden bg-[#020B05]">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="w-full min-h-[46px] flex items-center justify-between gap-2 px-3.5 py-3 text-xs sm:text-sm font-sans font-semibold text-zinc-300 hover:text-white transition-colors touch-manipulation"
      >
        <span className="flex items-center gap-2 text-left">
          <CalendarRange className="w-4 h-4 text-[#8DDC0B] shrink-0" />
          Ver tabla completa del ciclo semana a semana
        </span>
        {isOpen ? <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />}
      </button>

      {isOpen && (
        <div className="p-4 border-t border-lime-950 bg-[#04150C] overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-lime-900/40 text-[10px] text-zinc-400 font-sans uppercase">
                <th className="pb-2">Fase / Semana</th>
                <th className="pb-2 text-right">EC Óptimo ({ecUnit})</th>
                <th className="pb-2 text-right">Rango EC</th>
                <th className="pb-2 text-right">pH Óptimo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-lime-950/60">
              {weeklyCycleTable.map((row) => {
                const ecOpt = ecUnit === 'mS/cm' ? row.ecOptimal.toFixed(2) : convertEcToPpm(row.ecOptimal, ecUnit);
                const ecMin = ecUnit === 'mS/cm' ? row.ecMin.toFixed(2) : convertEcToPpm(row.ecMin, ecUnit);
                const ecMax = ecUnit === 'mS/cm' ? row.ecMax.toFixed(2) : convertEcToPpm(row.ecMax, ecUnit);

                return (
                  <tr key={row.week} className="hover:bg-[#062413] transition-colors">
                    <td className="py-2.5 font-sans font-medium text-white">{row.stageName}</td>
                    <td className="py-2.5 text-right font-bold text-primary">{ecOpt}</td>
                    <td className="py-2.5 text-right text-muted-foreground">{ecMin} – {ecMax}</td>
                    <td className="py-2.5 text-right font-bold text-gold">{row.phOptimal.toFixed(1)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
