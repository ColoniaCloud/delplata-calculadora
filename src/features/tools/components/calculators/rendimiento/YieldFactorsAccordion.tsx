"use client"

import React, { useState } from 'react';
import { YieldAppliedFactors } from '@/features/tools/types/yield';
import { ChevronDown, ChevronUp, Layers, CheckCircle } from 'lucide-react';

interface YieldFactorsAccordionProps {
  appliedFactors: YieldAppliedFactors;
}

export const YieldFactorsAccordion: React.FC<YieldFactorsAccordionProps> = ({ appliedFactors }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toPercent = (factor: number) => `${Math.round(factor * 100)}%`;

  const factorItems = [
    { label: 'Rendimiento Genético Base', value: `${appliedFactors.baseGeneticsGrams} g/m²` },
    { label: 'Factor Luz (PPFD)', value: toPercent(appliedFactors.lightFactor) },
    { label: 'Factor Nivel Cultivador', value: toPercent(appliedFactors.experienceFactor) },
    { 
      label: 'Factor Control Ambiental', 
      value: toPercent(appliedFactors.environmentalFactor),
      note: appliedFactors.environmentalCapHit ? '(Tope 100%)' : undefined
    },
    { label: 'Factor Medio / Sustrato', value: toPercent(appliedFactors.substrateFactor) },
    { label: 'Factor Maceta y Retención', value: toPercent(appliedFactors.potFactor) },
    { 
      label: 'Factor Técnicas de Entrenamiento', 
      value: toPercent(appliedFactors.trainingFactor),
      note: appliedFactors.trainingCapHit ? '(Tope 130%)' : undefined
    },
    { 
      label: 'Factor Densidad y Cobertura', 
      value: toPercent(appliedFactors.densityFactor),
      note: appliedFactors.densityFactor < 1.00 ? '(Penalización por Hacinamiento o Subcobertura)' : undefined
    },
    { label: 'Tipo de semilla', value: toPercent(appliedFactors.autoflowerMultiplier) },
  ];

  return (
    <div className="border border-border/80 rounded-xl overflow-hidden bg-surface-raised/20">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="w-full min-h-[46px] flex items-center justify-between gap-2 px-3.5 py-3 text-xs sm:text-sm font-sans font-semibold text-zinc-300 hover:text-white transition-colors touch-manipulation"
      >
        <span className="flex items-center gap-2 text-left">
          <Layers className="w-4 h-4 text-[#8DDC0B] shrink-0" />
          Ver desglose de factores aplicados
        </span>
        {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
      </button>

      {isOpen && (
        <div className="p-4 border-t border-border/80 space-y-2 bg-surface/50 text-xs">
          {factorItems.map((item, idx) => (
            <div key={idx} className="flex justify-between items-center py-1 border-b border-border/40 last:border-0 font-mono">
              <span className="text-muted-foreground flex items-center gap-1.5 font-sans">
                <CheckCircle className="w-3 h-3 text-primary/70" />
                {item.label}
              </span>
              <div className="flex items-center gap-1.5 font-semibold">
                <span className="text-foreground">{item.value}</span>
                {item.note && <span className="text-[10px] text-gold">{item.note}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
