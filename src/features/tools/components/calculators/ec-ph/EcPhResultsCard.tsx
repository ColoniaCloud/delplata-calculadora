"use client"

import React, { useState } from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { convertEcToPpm } from '@/features/tools/config/ec-ph-tables';
import { shareOrCopySummary } from '@/features/tools/lib/share-summary';
import { RadialGauge } from '@/features/tools/components/calculators/ec-ph/RadialGauge';
import { PhAdjustmentGuide } from '@/features/tools/components/calculators/ec-ph/PhAdjustmentGuide';
import { WeeklyScheduleTable } from '@/features/tools/components/calculators/ec-ph/WeeklyScheduleTable';
import { Sparkles, Bookmark, AlertTriangle, AlertCircle, Share2, Check } from 'lucide-react';
import { SaveCalculationModal } from '@/features/tools/components/common/SaveCalculationModal';

export const EcPhResultsCard: React.FC = () => {
  const { ecPhOutputs, ecPhInputs, ecUnit } = useCultivationStore();
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'copied'>('idle');

  const isAuto = ecPhInputs.seedType === 'autofloreciente';
  const unitLabel = ecUnit === 'mS/cm' ? 'mS/cm' : 'ppm';

  const targetEcOpt =
    ecUnit === 'mS/cm'
      ? ecPhOutputs.targetEc.optimal
      : convertEcToPpm(ecPhOutputs.targetEc.optimal, ecUnit);

  const targetEcMin =
    ecUnit === 'mS/cm'
      ? ecPhOutputs.targetEc.min
      : convertEcToPpm(ecPhOutputs.targetEc.min, ecUnit);

  const targetEcMax =
    ecUnit === 'mS/cm'
      ? ecPhOutputs.targetEc.max
      : convertEcToPpm(ecPhOutputs.targetEc.max, ecUnit);

  const netEcNutrients =
    ecUnit === 'mS/cm'
      ? ecPhOutputs.netNutrientEcToAdd.optimal
      : convertEcToPpm(ecPhOutputs.netNutrientEcToAdd.optimal, ecUnit);

  const isPhCorrectionNeeded = ecPhOutputs.phCorrection.status !== 'optimo';

  const handleShareSummary = async () => {
    const lines = [
      'Del Plata Seeds — Diagnóstico de EC y pH',
      `• EC objetivo: ${targetEcOpt} ${unitLabel} (rango ${targetEcMin}–${targetEcMax})`,
      `• Aporte neto de nutrientes: +${netEcNutrients} ${unitLabel}`,
      `• pH objetivo: ${ecPhOutputs.targetPh.optimal.toFixed(1)} (rango ${ecPhOutputs.targetPh.min.toFixed(1)}–${ecPhOutputs.targetPh.max.toFixed(1)})`,
      `• Ajuste pH: ${
        ecPhOutputs.phCorrection.status === 'optimo'
          ? 'Óptimo (sin corrección)'
          : ecPhOutputs.phCorrection.status === 'necesita_bajar'
          ? `Bajar -${ecPhOutputs.phCorrection.deltaPh.toFixed(1)} hasta ${ecPhOutputs.phCorrection.targetPhSuggested.toFixed(1)}`
          : `Subir +${ecPhOutputs.phCorrection.deltaPh.toFixed(1)} hasta ${ecPhOutputs.phCorrection.targetPhSuggested.toFixed(1)}`
      }`,
    ];
    const res = await shareOrCopySummary('Diagnóstico EC y pH — Del Plata Seeds', lines.join('\n'));
    if (res === 'copied') {
      setShareState('copied');
      setTimeout(() => setShareState('idle'), 2500);
    }
  };

  return (
    <>
      <div className="rounded-xl border border-lime-900/60 bg-[#04150C] p-4 sm:p-6 space-y-5 shadow-[0_0_50px_rgba(4,21,12,0.9)] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#8DDC0B]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-lime-900/40 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#8DDC0B] shrink-0" />
            <h2 className="text-sm font-extrabold text-white font-sans">
              Diagnóstico de solución
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {isAuto && (
              <span className="text-xs font-mono font-bold px-2 py-1 rounded-lg bg-pink-500/15 text-pink-300 border border-pink-500/35">
                Auto (-20% EC)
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

        {/* 2 Gauges Radiales (lado a lado en >= sm, apilados cómodos en mobile) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <RadialGauge
            value={targetEcOpt}
            min={0}
            max={ecUnit === 'mS/cm' ? 3.0 : ecUnit === 'ppm500' ? 1500 : 2100}
            targetMin={targetEcMin}
            targetMax={targetEcMax}
            unit={ecUnit}
            label="EC objetivo"
          />

          <RadialGauge
            value={ecPhOutputs.targetPh.optimal}
            min={5.0}
            max={7.5}
            targetMin={ecPhOutputs.targetPh.min}
            targetMax={ecPhOutputs.targetPh.max}
            unit="pH"
            label="pH objetivo"
            isPh={true}
          />
        </div>

        {/* 2 Quick Metric Tiles (apilados limpios en < 400px si hace falta, sin amontonarse) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-[#020B05] border border-lime-950 text-left">
            <span className="block text-xs font-sans text-zinc-300 font-semibold">
              Nutrientes a agregar (EC neta)
            </span>
            <span className="font-mono text-2xl font-black text-[#8DDC0B] block mt-1">
              +{netEcNutrients}{' '}
              <span className="text-xs font-normal text-zinc-300">{unitLabel}</span>
            </span>
            <span className="block text-xs font-sans text-zinc-400 mt-0.5">
              EC objetivo menos el agua base
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#020B05] border border-lime-950 text-left">
            <span className="block text-xs font-sans text-zinc-300 font-semibold">
              Ajuste sugerido de pH
            </span>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span
                className={`font-mono text-xl font-black ${
                  ecPhOutputs.phCorrection.status === 'optimo' ? 'text-[#8DDC0B]' : 'text-red-400'
                }`}
              >
                {ecPhOutputs.phCorrection.status === 'optimo' && 'Óptimo'}
                {ecPhOutputs.phCorrection.status === 'necesita_bajar' &&
                  `Bajar (-${ecPhOutputs.phCorrection.deltaPh.toFixed(1)})`}
                {ecPhOutputs.phCorrection.status === 'necesita_subir' &&
                  `Subir (+${ecPhOutputs.phCorrection.deltaPh.toFixed(1)})`}
              </span>
              {isPhCorrectionNeeded && (
                <span className="text-xs font-sans px-2 py-0.5 rounded-md bg-red-950/50 text-red-300 border border-red-600/70 font-bold">
                  Corregir
                </span>
              )}
            </div>
            <span className="block text-xs font-mono text-zinc-400 mt-0.5">
              Objetivo: pH {ecPhOutputs.phCorrection.targetPhSuggested.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Alertas Agronómicas */}
        {ecPhOutputs.alerts.length > 0 && (
          <div className="space-y-2.5">
            {ecPhOutputs.alerts.map((alert, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border flex items-start gap-2.5 font-sans text-sm ${
                  alert.severity === 'danger'
                    ? 'bg-red-950/40 border-red-600/80 text-red-200'
                    : alert.severity === 'warning'
                    ? 'bg-pink-950/40 border-pink-500/60 text-pink-200'
                    : 'bg-[#8DDC0B]/10 border-[#8DDC0B]/30 text-lime-100'
                }`}
              >
                {alert.severity === 'danger' ? (
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <span className={`font-bold block text-sm ${alert.severity === 'danger' ? 'text-red-300' : 'text-white'}`}>
                    {alert.title}
                  </span>
                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    {alert.message}
                  </p>
                  <p className="text-xs sm:text-sm text-white font-medium leading-relaxed">
                    Recomendación: {alert.recommendation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Guía de Ajuste Gradual de pH */}
        <PhAdjustmentGuide phCorrection={ecPhOutputs.phCorrection} />

        {/* Tabla Semanal Completa */}
        <WeeklyScheduleTable weeklyCycleTable={ecPhOutputs.weeklyCycleTable} />

        {/* Compartir resumen */}
        <div className="pt-2 border-t border-lime-900/40">
          <button
            type="button"
            onClick={handleShareSummary}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#062413] hover:bg-[#083019] border border-[#8DDC0B]/40 text-[#8DDC0B] text-sm font-sans font-bold flex items-center justify-center gap-2 transition-colors touch-manipulation active:scale-[0.98]"
          >
            {shareState === 'copied' ? (
              <>
                <Check className="w-4 h-4" />
                <span>¡Resumen copiado!</span>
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
          type="ec_ph"
          title={`EC/pH ${ecPhInputs.substrateType.toUpperCase()} - ${ecPhInputs.stage.toUpperCase()} (Sem ${ecPhInputs.cycleWeek})`}
          inputs={ecPhInputs}
          outputs={ecPhOutputs}
          onClose={() => setShowSaveModal(false)}
        />
      )}
    </>
  );
};
