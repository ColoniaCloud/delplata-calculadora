"use client"

import React, { useState } from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { Droplet, AlertTriangle, ShieldCheck, CheckCircle2, Bookmark, Sparkles, Share2, Check } from 'lucide-react';
import { cn } from '@/features/tools/lib/utils';
import { shareOrCopySummary, buildIrrigationShareSummary } from '@/features/tools/lib/share-summary';
import { SaveCalculationModal } from '@/features/tools/components/common/SaveCalculationModal';
import { convertEcToPpm } from '@/features/tools/config/ec-ph-tables';

export const IrrigationResultsCard: React.FC = () => {
  const { irrigationInputs, irrigationOutputs, ecUnit } = useCultivationStore();
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'copied'>('idle');

  const {
    litersPerWateringPerPlant,
    litersTotalBatch,
    wateringFrequencyDays,
    wateringsPerWeekEstimated,
    currentWeekNumber,
    currentWeekNutrients,
    estimatedMixEc,
    wateringPattern,
    alerts,
    observationChecklist,
    isHydroponic,
  } = irrigationOutputs;

  const weekTargetBadgeLabel: Record<string, string> = {
    crecimiento_agresivo: 'Vigor +15%',
    mantenimiento: 'Mantenimiento',
    engorde: 'Engorde +25% PK',
    maduracion: 'Resina (-20% sales)',
    limpieza: 'Lavado 0%',
  };

  const unitLabel = ecUnit === 'mS/cm' ? 'mS/cm' : 'ppm';

  const handleShareSummary = async () => {
    const fullSummary = buildIrrigationShareSummary(irrigationInputs, irrigationOutputs, ecUnit);
    const res = await shareOrCopySummary('Plan de Riego y Nutrientes — Del Plata Seeds', fullSummary);
    if (res === 'copied') {
      setShareState('copied');
      setTimeout(() => setShareState('idle'), 2500);
    }
  };

  return (
    <>
      <div className="rounded-xl border border-lime-900/60 bg-[#04150C] p-4 sm:p-6 shadow-[0_0_50px_rgba(4,21,12,0.9)] relative overflow-hidden space-y-5">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#8DDC0B]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        {/* Card Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-lime-900/40">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#020B05] border border-lime-950 flex items-center justify-center text-[#8DDC0B] shrink-0">
              <Droplet className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-white font-sans">
                Receta de riego actual
              </h2>
              <div className="text-xs font-sans text-lime-300">
                {currentWeekNumber > 0 ? `Semana ${currentWeekNumber} del ciclo` : 'Ciclo programado'} ·{' '}
                <span className="capitalize">{irrigationInputs.substrateType}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSaveModal(true)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#020B05] hover:bg-[#062413] border border-lime-800/70 text-white text-xs sm:text-sm font-sans font-bold flex items-center gap-1.5 transition-colors touch-manipulation active:scale-95"
          >
            <Bookmark className="w-4 h-4 text-[#8DDC0B]" />
            <span>Guardar</span>
          </button>
        </div>

        {/* Métricas Principales (2 columnas arriba + 1 destacada abajo en mobile; 3 columnas en sm+) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {/* Volumen por Riego */}
          <div className="bg-[#020B05] p-3.5 rounded-xl border border-lime-950 flex flex-col justify-between">
            <span className="text-xs font-sans text-zinc-400 font-semibold block">
              Agua por planta
            </span>
            <div className="my-1">
              <span className="text-2xl font-black font-mono text-white block">
                {isHydroponic ? 'Continuo' : `${litersPerWateringPerPlant} L`}
              </span>
              <span className="text-xs font-mono text-[#8DDC0B] font-bold block mt-0.5">
                {isHydroponic ? 'Control DWC' : `Lote: ${litersTotalBatch} L`}
              </span>
            </div>
            <span className="text-xs font-sans text-zinc-400">
              {isHydroponic ? 'Depósito' : `${irrigationInputs.plantCount} plantas`}
            </span>
          </div>

          {/* Frecuencia Estimada */}
          <div className="bg-[#020B05] p-3.5 rounded-xl border border-lime-950 flex flex-col justify-between">
            <span className="text-xs font-sans text-zinc-400 font-semibold block">
              Frecuencia
            </span>
            <div className="my-1">
              <span className="text-2xl font-black font-mono text-pink-400 block">
                {isHydroponic ? '24/7' : `Cada ${wateringFrequencyDays} d`}
              </span>
              <span className="text-xs font-sans text-pink-300 font-semibold block mt-0.5">
                {isHydroponic ? 'Bomba activa' : `~${wateringsPerWeekEstimated}/semana`}
              </span>
            </div>
            <span className="text-xs font-sans text-zinc-400">
              Según sustrato y clima
            </span>
          </div>

          {/* EC Estimada de la Mezcla */}
          <div className="col-span-2 sm:col-span-1 bg-[#020B05] p-3.5 rounded-xl border border-lime-950 flex sm:flex-col items-center sm:items-stretch justify-between gap-2">
            <div>
              <span className="text-xs font-sans text-zinc-400 font-semibold block">
                EC estimada mezcla
              </span>
              <span className="text-xs font-sans text-zinc-400 block mt-0.5">
                Base:{' '}
                <span className="font-mono text-zinc-200">
                  {ecUnit === 'mS/cm'
                    ? `${irrigationInputs.baseWaterEc ?? 0.35} mS`
                    : `${convertEcToPpm(irrigationInputs.baseWaterEc ?? 0.35, ecUnit)} ppm`}
                </span>
              </span>
            </div>
            <div className="text-right sm:text-left sm:my-1">
              <span className="text-2xl font-black font-mono text-[#8DDC0B] block">
                {isHydroponic
                  ? ecUnit === 'mS/cm'
                    ? '1.4–1.8'
                    : `${convertEcToPpm(1.4, ecUnit)}–${convertEcToPpm(1.8, ecUnit)}`
                  : ecUnit === 'mS/cm'
                  ? `${estimatedMixEc}`
                  : `${convertEcToPpm(estimatedMixEc, ecUnit)}`}
                <span className="text-xs font-normal text-zinc-300 ml-1">{unitLabel}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Dosis de Nutrientes */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-sans font-bold text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#8DDC0B]" />
              Nutrientes de esta semana
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {irrigationInputs.weekTarget && (
                <span className="text-xs font-sans font-semibold px-2 py-0.5 rounded-md bg-pink-500/15 text-pink-300 border border-pink-500/40">
                  {weekTargetBadgeLabel[irrigationInputs.weekTarget] || irrigationInputs.weekTarget}
                </span>
              )}
              {irrigationInputs.applySafetyDose !== false && (
                <span className="text-xs font-sans font-semibold px-2 py-0.5 rounded-md bg-[#8DDC0B]/15 text-[#8DDC0B] border border-[#8DDC0B]/30">
                  Dosis segura 65%
                </span>
              )}
            </div>
          </div>

          {wateringPattern && !isHydroponic && (
            <div className="bg-[#020B05] px-3.5 py-2.5 rounded-xl border border-lime-950/80 flex flex-wrap items-center justify-between gap-1 text-xs font-sans">
              <span className="text-zinc-400 font-semibold">Intercalado:</span>
              <span className="text-lime-300 font-bold">{wateringPattern.description}</span>
            </div>
          )}

          {currentWeekNutrients.length === 0 ? (
            <div className="bg-[#020B05] p-4 rounded-xl border border-lime-950 text-center text-sm font-sans text-zinc-300">
              Para esta semana usá únicamente agua declorada (lavado / flush).
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {currentWeekNutrients.map((item) => (
                <div
                  key={item.productId}
                  className="bg-[#020B05] p-3 rounded-xl border border-lime-950 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <span className="text-sm font-sans font-bold text-white block truncate">{item.productName}</span>
                    <span className="text-xs font-mono text-zinc-400">
                      +{ecUnit === 'mS/cm' ? `${item.ecContribution} mS` : `${convertEcToPpm(item.ecContribution, ecUnit)} ppm`}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-sm font-mono font-black text-[#8DDC0B] block">
                      {item.appliedDoseMlPerL} ml/L
                    </span>
                    <span className="text-xs font-mono text-zinc-300">
                      Total: {item.totalMlPerWatering} ml
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Verificaciones Previas */}
        <div className="p-3.5 rounded-xl bg-[#020B05] border border-lime-950 space-y-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white font-sans">
            <ShieldCheck className="w-4 h-4 text-[#8DDC0B] shrink-0" />
            <span>Antes de regar, verificá:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-sans text-zinc-300 leading-relaxed">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#8DDC0B] shrink-0 mt-0.5" />
              <span><strong className="text-white">Peso de maceta:</strong> que esté liviana antes de volver a regar.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#8DDC0B] shrink-0 mt-0.5" />
              <span><strong className="text-white">Humedad a 3–5 cm:</strong> sustrato seco al tacto en la superficie.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#8DDC0B] shrink-0 mt-0.5" />
              <span><strong className="text-white">Hojas firmes:</strong> evitar exceso si las hojas se ven caídas.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#8DDC0B] shrink-0 mt-0.5" />
              <span><strong className="text-white">Drenaje:</strong> {observationChecklist.drainageTargetPercent}.</span>
            </div>
          </div>
        </div>

        {/* Alertas */}
        {alerts.length > 0 && (
          <div className="space-y-2">
            {alerts.map((al, idx) => (
              <div
                key={idx}
                className={cn(
                  'p-3.5 rounded-xl border flex items-start gap-2.5 text-xs sm:text-sm font-sans',
                  al.type === 'danger'
                    ? 'bg-red-950/40 border-red-600/80 text-red-200'
                    : al.type === 'warning'
                    ? 'bg-pink-950/40 border-pink-500/50 text-pink-200'
                    : 'bg-sky-950/25 border-sky-500/40 text-sky-200'
                )}
              >
                <AlertTriangle className={cn('w-4 h-4 shrink-0 mt-0.5', al.type === 'danger' ? 'text-red-400' : 'text-pink-400')} />
                <div>
                  <strong className={cn('font-bold block', al.type === 'danger' ? 'text-red-300' : 'text-white')}>
                    {al.title}
                  </strong>
                  <span className="text-zinc-200 leading-relaxed">{al.message}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Compartir / Copiar resumen */}
        <div className="pt-2 border-t border-lime-900/40">
          <button
            type="button"
            onClick={handleShareSummary}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#062413] hover:bg-[#083019] border border-[#8DDC0B]/40 text-[#8DDC0B] text-sm font-sans font-bold flex items-center justify-center gap-2 transition-colors touch-manipulation active:scale-[0.98]"
          >
            {shareState === 'copied' ? (
              <>
                <Check className="w-4 h-4" />
                <span>¡Plan completo copiado!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>Compartir o copiar plan completo</span>
              </>
            )}
          </button>
        </div>
      </div>

      {showSaveModal && (
        <SaveCalculationModal
          type="riego"
          title={`Riego ${irrigationInputs.substrateType.toUpperCase()} - ${irrigationInputs.potVolumeLiters}L (${irrigationInputs.plantCount}pl)`}
          inputs={irrigationInputs}
          outputs={irrigationOutputs}
          onClose={() => setShowSaveModal(false)}
        />
      )}
    </>
  );
};
