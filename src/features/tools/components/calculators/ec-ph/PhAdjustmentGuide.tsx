"use client"

import React from 'react';
import { EcPhOutputs } from '@/features/tools/types/ec-ph';
import { AlertCircle, ArrowDownCircle, ArrowUpCircle, CheckCircle2, FlaskRound } from 'lucide-react';

interface PhAdjustmentGuideProps {
  phCorrection: EcPhOutputs['phCorrection'];
}

export const PhAdjustmentGuide: React.FC<PhAdjustmentGuideProps> = ({ phCorrection }) => {
  return (
    <div className="bg-[#020B05] p-4 rounded-xl border border-lime-950 space-y-3 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FlaskRound className="w-4 h-4 text-[#8DDC0B] shrink-0" />
          <h4 className="text-sm font-bold text-white">
            Guía paso a paso de pH
          </h4>
        </div>

        {phCorrection.status === 'optimo' && (
          <span className="flex items-center gap-1 text-xs font-bold text-[#8DDC0B] bg-[#8DDC0B]/15 px-2.5 py-1 rounded-lg border border-[#8DDC0B]/30">
            <CheckCircle2 className="w-3.5 h-3.5" />
            pH equilibrado
          </span>
        )}
        {phCorrection.status === 'necesita_bajar' && (
          <span className="flex items-center gap-1 text-xs font-bold text-red-300 bg-red-950/50 px-2.5 py-1 rounded-lg border border-red-600/70">
            <ArrowDownCircle className="w-3.5 h-3.5" />
            Usar pH Down
          </span>
        )}
        {phCorrection.status === 'necesita_subir' && (
          <span className="flex items-center gap-1 text-xs font-bold text-pink-300 bg-pink-500/15 px-2.5 py-1 rounded-lg border border-pink-500/35">
            <ArrowUpCircle className="w-3.5 h-3.5" />
            Usar pH Up
          </span>
        )}
      </div>

      <ol className="space-y-2 text-xs sm:text-sm text-zinc-200 list-decimal list-inside">
        {phCorrection.guidanceSteps.map((step, idx) => (
          <li key={idx} className="leading-relaxed">
            <span>{step}</span>
          </li>
        ))}
      </ol>

      <div className="flex items-start gap-2 p-3 rounded-lg bg-[#04150C] border border-lime-900/50 text-xs text-zinc-300">
        <AlertCircle className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
        <span className="leading-relaxed">
          <strong className="text-white">Atención:</strong> {phCorrection.disclaimer}
        </span>
      </div>
    </div>
  );
};
