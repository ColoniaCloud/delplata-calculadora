"use client"

import React, { useState } from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { formatNumber, cn } from '@/features/tools/lib/utils';
import { shareOrCopySummary } from '@/features/tools/lib/share-summary';
import { SaveCalculationModal } from '@/features/tools/components/common/SaveCalculationModal';
import { YieldFactorsAccordion } from '@/features/tools/components/calculators/rendimiento/YieldFactorsAccordion';
import { Sparkles, Bookmark, Share2, Check, AlertTriangle, Info } from 'lucide-react';

export const YieldResultsCard: React.FC = () => {
  const { yieldOutputs, yieldInputs } = useCultivationStore();
  const [selectedMetric, setSelectedMetric] = useState<'total' | 'm2' | 'planta' | 'watt'>('total');
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'copied'>('idle');

  const minGrams = Math.round(yieldOutputs.confidenceRange?.min ?? yieldOutputs.totalGramsEstimated * 0.75);
  const maxGrams = Math.round(yieldOutputs.confidenceRange?.max ?? yieldOutputs.totalGramsEstimated * 1.25);
  const isOutdoor = yieldInputs.space === 'exterior' || yieldInputs.space === 'balcon';

  const handleShareSummary = async () => {
    const lines = [
      'Del Plata Seeds — Estimación de Rendimiento',
      `• Cosecha seca estimada: ${formatNumber(yieldOutputs.totalGramsEstimated, 0)} g (rango ${minGrams}–${maxGrams} g)`,
      `• Por m²: ${yieldOutputs.gramsPerM2.toFixed(1)} g/m² | Por planta: ~${Math.round(yieldOutputs.gramsPerPlant)} g`,
      !isOutdoor ? `• Eficiencia luz: ${yieldOutputs.gramsPerWatt.toFixed(2)} g/W (${yieldInputs.totalPowerWatts} W)` : '• Luz: Solar exterior',
      `• Configuración: ${yieldInputs.areaM2} m² · ${yieldInputs.plantCount} plantas · Maceta ${yieldInputs.potVolumeLiters ?? 11} L`,
    ];
    const result = await shareOrCopySummary('Estimación de Rendimiento — Del Plata Seeds', lines.join('\n'));
    if (result === 'copied') {
      setShareState('copied');
      setTimeout(() => setShareState('idle'), 2500);
    }
  };

  return (
    <>
      <div className="rounded-xl border border-lime-900/60 bg-[#04150C] p-4 sm:p-6 space-y-5 shadow-[0_0_50px_rgba(4,21,12,0.9)] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#8DDC0B]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        {/* Header de la tarjeta */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-lime-900/40 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#8DDC0B] shrink-0" />
            <h2 className="text-sm font-extrabold text-white font-sans">
              Resultado estimado
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {yieldOutputs.ceilingApplied && (
              <span className="flex items-center gap-1 text-xs font-mono font-bold px-2 py-1 rounded-lg bg-red-950/60 text-red-300 border border-red-600/80">
                <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                Techo 800 g/m²
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowSaveModal(true)}
              className="min-h-[40px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#020B05] hover:bg-[#062413] border border-lime-800/70 text-xs sm:text-sm font-sans font-bold text-white transition-all touch-manipulation active:scale-95"
            >
              <Bookmark className="w-4 h-4 text-[#8DDC0B]" />
              <span>Guardar</span>
            </button>
          </div>
        </div>

        {/* Display Central */}
        <div className="text-center space-y-1.5 py-1">
          <span className="block text-xs font-sans font-semibold text-lime-300">
            {selectedMetric === 'total' && 'Cosecha seca total estimada'}
            {selectedMetric === 'm2' && 'Rendimiento por metro cuadrado'}
            {selectedMetric === 'planta' && 'Promedio estimado por planta'}
            {selectedMetric === 'watt' && 'Eficiencia energética (g/W)'}
          </span>

          <div className="flex items-baseline justify-center gap-1.5">
            <span className="text-5xl sm:text-6xl font-black font-mono text-[#8DDC0B] tracking-tight">
              {selectedMetric === 'total' && formatNumber(yieldOutputs.totalGramsEstimated, 0)}
              {selectedMetric === 'm2' && formatNumber(yieldOutputs.gramsPerM2, 1)}
              {selectedMetric === 'planta' && formatNumber(yieldOutputs.gramsPerPlant, 0)}
              {selectedMetric === 'watt' && (isOutdoor ? 'Solar' : formatNumber(yieldOutputs.gramsPerWatt, 2))}
            </span>
            <span className="text-xl sm:text-2xl font-black font-mono text-[#8DDC0B]">
              {selectedMetric === 'total' && 'g'}
              {selectedMetric === 'm2' && 'g/m²'}
              {selectedMetric === 'planta' && 'g/pl'}
              {selectedMetric === 'watt' && !isOutdoor && 'g/W'}
            </span>
          </div>

          {selectedMetric === 'total' && yieldOutputs.totalGramsEstimated >= 1000 && (
            <div className="pt-0.5">
              <span className="inline-block text-xs font-mono font-bold text-lime-200 bg-[#062413] px-3 py-1 rounded-lg border border-lime-800/60">
                ≈ {(yieldOutputs.totalGramsEstimated / 1000).toFixed(2)} kg de flores secas
              </span>
            </div>
          )}

          <p className="text-xs font-sans text-zinc-300">
            Peso seco estimado (10–12% de humedad luego de secado y curado)
          </p>
        </div>

        {/* Tabs de Métrica */}
        <div className="grid grid-cols-4 gap-1 bg-[#020B05] p-1 rounded-xl border border-lime-950 font-sans text-xs">
          {(['total', 'm2', 'planta', 'watt'] as const).map((m) => (
            <button
              key={m}
              type="button"
              disabled={m === 'watt' && isOutdoor}
              aria-pressed={selectedMetric === m}
              onClick={() => setSelectedMetric(m)}
              className={cn(
                'min-h-[40px] py-1.5 px-1 rounded-lg font-bold transition-all touch-manipulation',
                selectedMetric === m
                  ? 'bg-[#062413] text-[#8DDC0B] border border-lime-700/70 shadow-sm'
                  : 'text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed'
              )}
            >
              {m === 'total' ? 'Total' : m === 'm2' ? 'g/m²' : m === 'planta' ? 'g/Planta' : 'g/Watt'}
            </button>
          ))}
        </div>

        {/* Rango de Confianza (±25%) */}
        <div className="bg-[#020B05] p-3.5 rounded-xl border border-lime-950 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-sans">
            <span className="flex items-center gap-1.5 font-semibold text-zinc-200">
              <span className="w-2 h-2 rounded-full bg-[#8DDC0B]" />
              Rango realista esperado (±25%)
            </span>
            <span className="text-[#8DDC0B] font-mono font-bold">
              {yieldOutputs.totalGramsEstimated} g central
            </span>
          </div>

          <div className="w-full bg-zinc-900 h-2.5 rounded-full overflow-hidden flex border border-lime-950">
            <div className="w-1/4 bg-[#8DDC0B]/30" />
            <div className="w-2/4 bg-[#8DDC0B]" />
            <div className="w-1/4 bg-[#8DDC0B]/30" />
          </div>

          <div className="flex justify-between text-xs font-mono text-zinc-300">
            <span>Mínimo: {minGrams} g</span>
            <span>Máximo: {maxGrams} g</span>
          </div>
        </div>

        {/* 4 Tiles de Métricas Clave (2x2) */}
        <div className="grid grid-cols-2 gap-2.5 text-left">
          <div className="bg-[#020B05] p-3 rounded-xl border border-lime-950">
            <span className="text-xs font-sans text-zinc-400 font-semibold block">
              Por m²
            </span>
            <span className="text-xl font-black font-mono text-white block mt-0.5">
              {yieldOutputs.gramsPerM2.toFixed(1)} <span className="text-xs text-zinc-400 font-normal">g</span>
            </span>
            <span className="text-xs font-sans text-zinc-400 block">
              En {yieldInputs.areaM2} m²
            </span>
          </div>

          <div className="bg-[#020B05] p-3 rounded-xl border border-lime-950">
            <span className="text-xs font-sans text-zinc-400 font-semibold block">
              PPFD estimado
            </span>
            <span className="text-xl font-black font-mono text-white block mt-0.5">
              {Math.round(
                yieldOutputs.appliedFactors?.ppfdEstimated ??
                  (yieldInputs.totalPowerWatts * 2.2) / Math.max(0.5, yieldInputs.areaM2)
              )}{' '}
              <span className="text-xs text-zinc-400 font-normal">µmol</span>
            </span>
            <span className="text-xs font-sans text-zinc-400 block">
              Luz en copa
            </span>
          </div>

          <div className="bg-[#020B05] p-3 rounded-xl border border-lime-950">
            <span className="text-xs font-sans text-zinc-400 font-semibold block">
              Por planta
            </span>
            <span className="text-xl font-black font-mono text-[#8DDC0B] block mt-0.5">
              ~{Math.round(yieldOutputs.gramsPerPlant)} <span className="text-xs text-zinc-400 font-normal">g</span>
            </span>
            <span className="text-xs font-sans text-zinc-400 block">
              {yieldInputs.plantCount} plantas
            </span>
          </div>

          <div className="bg-[#020B05] p-3 rounded-xl border border-lime-950">
            <span className="text-xs font-sans text-zinc-400 font-semibold block">
              Eficiencia luz
            </span>
            <span className="text-xl font-black font-mono text-[#8DDC0B] block mt-0.5">
              {isOutdoor ? 'Solar' : `${yieldOutputs.gramsPerWatt.toFixed(2)}`}{' '}
              <span className="text-xs text-zinc-400 font-normal">{!isOutdoor && 'g/W'}</span>
            </span>
            <span className="text-xs font-sans text-zinc-400 block">
              {isOutdoor ? 'Luz natural' : yieldOutputs.gramsPerWatt >= 1.0 ? 'Óptimo' : 'Estándar'}
            </span>
          </div>
        </div>

        {/* Disclaimers */}
        {yieldOutputs.disclaimers && yieldOutputs.disclaimers.length > 0 && (
          <div className="space-y-2 p-3.5 rounded-xl bg-[#020B05] border border-lime-950 text-xs font-sans">
            {yieldOutputs.disclaimers.map((disc, idx) => (
              <div key={idx} className="flex items-start gap-2 text-zinc-200 leading-relaxed">
                <Info className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                <span>{disc}</span>
              </div>
            ))}
          </div>
        )}

        {/* Acordeón de Factores */}
        <YieldFactorsAccordion appliedFactors={yieldOutputs.appliedFactors} />

        {/* Acciones finales: Compartir / Copiar resumen */}
        <div className="pt-2 border-t border-lime-900/40">
          <button
            type="button"
            onClick={handleShareSummary}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#062413] hover:bg-[#083019] border border-[#8DDC0B]/40 text-[#8DDC0B] text-sm font-sans font-bold flex items-center justify-center gap-2 transition-colors touch-manipulation active:scale-[0.98]"
          >
            {shareState === 'copied' ? (
              <>
                <Check className="w-4 h-4" />
                <span>¡Resumen copiado para pegar en WhatsApp o Notas!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>Compartir o copiar resumen</span>
              </>
            )}
          </button>
        </div>
      </div>

      {showSaveModal && (
        <SaveCalculationModal
          type="rendimiento"
          title={`Estimación Cosecha ${yieldInputs.areaM2}m² - ${yieldInputs.plantCount}pl (${yieldInputs.totalPowerWatts}W)`}
          inputs={yieldInputs}
          outputs={yieldOutputs}
          onClose={() => setShowSaveModal(false)}
        />
      )}
    </>
  );
};
