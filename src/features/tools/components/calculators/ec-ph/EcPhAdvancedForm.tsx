"use client"

import React from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { FeedingSensitivity } from '@/features/tools/types/agronomy';
import { TouchNumberInput } from '@/features/tools/components/common/TouchNumberInput';
import { cn } from '@/features/tools/lib/utils';
import { Activity, RotateCcw, CheckCircle2, AlertTriangle } from 'lucide-react';

export const EcPhAdvancedForm: React.FC = () => {
  const { ecPhInputs, updateEcPhInputs, ecPhOutputs, ecUnit } = useCultivationStore();

  const sensitivities: {
    id: FeedingSensitivity;
    title: string;
    sub: string;
    badge: string;
  }[] = [
    {
      id: 'low',
      title: 'Sensible / Baja',
      badge: '-20% EC',
      sub: 'Sativas puras y genéticas delicadas',
    },
    {
      id: 'standard',
      title: 'Estándar',
      badge: 'Normal',
      sub: 'Híbridos comerciales equilibrados',
    },
    {
      id: 'heavy',
      title: 'Glotona / Alta',
      badge: '+12% EC',
      sub: 'Variedades de alto vigor y demanda',
    },
  ];

  const targetEcOpt = ecPhOutputs.targetEc.optimal;
  const phMin = ecPhOutputs.targetPh.min;
  const phMax = ecPhOutputs.targetPh.max;
  const runoffEc = ecPhInputs.runoffEc ?? 0;
  const runoffPh = ecPhInputs.runoffPh ?? 0;
  const saltDiff = runoffEc > 0 ? runoffEc - targetEcOpt : 0;

  const ppmFactor = ecUnit === 'ppm500' ? 500 : ecUnit === 'ppm700' ? 700 : 1;
  const unitDisplay = ecUnit === 'mS/cm' ? 'mS/cm' : 'ppm';
  const displayRunoffEc =
    ecUnit === 'mS/cm' ? Number(runoffEc.toFixed(2)) : Math.round(runoffEc * ppmFactor);
  const maxRunoffEc = ecUnit === 'mS/cm' ? 4.0 : Math.round(4.0 * ppmFactor);
  const stepRunoffEc = ecUnit === 'mS/cm' ? 0.1 : ecUnit === 'ppm500' ? 50 : 70;

  const handleRunoffEcChange = (valInUnit: number) => {
    const ecMs =
      ecUnit === 'mS/cm'
        ? Number(valInUnit.toFixed(2))
        : Number((valInUnit / ppmFactor).toFixed(2));
    updateEcPhInputs({ runoffEc: Math.max(0, Math.min(5.0, ecMs)) });
  };

  return (
    <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
          <Activity className="w-4 h-4 text-[#8DDC0B] shrink-0" />
          4. Medición de drenaje (Runoff) y demanda nutricional
        </h3>
        <span className="text-xs font-sans text-zinc-400">
          Opcional
        </span>
      </div>

      {/* Lecturas de Drenaje / Runoff */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* EC del Agua que Drena */}
        <div className="space-y-2.5 p-3.5 rounded-xl bg-[#080C14]/70 border border-zinc-800/80">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-sans font-bold text-white">
              EC del drenaje
            </span>
            {runoffEc > 0 ? (
              <button
                type="button"
                onClick={() => updateEcPhInputs({ runoffEc: 0 })}
                className="min-h-[32px] px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-sans font-semibold flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Limpiar
              </button>
            ) : (
              <span className="text-xs font-sans text-zinc-400">Sin medir</span>
            )}
          </div>

          <TouchNumberInput
            value={displayRunoffEc}
            onChange={handleRunoffEcChange}
            min={0}
            max={maxRunoffEc}
            step={stepRunoffEc}
            decimals={ecUnit === 'mS/cm' ? 2 : 0}
            unit={unitDisplay}
            accent={runoffEc > 0 && saltDiff > 0.5 ? 'danger' : 'emerald'}
            ariaLabel={`EC del agua que drena en ${unitDisplay}`}
          />

          <input
            type="range"
            aria-label="Deslizador de EC de drenaje"
            min={0}
            max={maxRunoffEc}
            step={stepRunoffEc}
            value={Math.min(maxRunoffEc, displayRunoffEc)}
            onChange={(e) => handleRunoffEcChange(Number(e.target.value))}
            className={cn(
              'w-full touch-slider',
              runoffEc > 0 && saltDiff > 0.5 ? 'text-red-500' : 'text-[#8DDC0B]'
            )}
          />

          {runoffEc > 0 && (
            <div className="text-xs font-sans flex items-center gap-1.5">
              {saltDiff > 0.5 ? (
                <span className="text-red-300 font-semibold flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  Acumulación de sales (+{saltDiff.toFixed(2)} mS) — ver diagnóstico
                </span>
              ) : saltDiff < -0.4 ? (
                <span className="text-pink-300 font-semibold flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                  Drenaje bajo en sales ({saltDiff.toFixed(2)} mS)
                </span>
              ) : (
                <span className="text-[#8DDC0B] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  Sales en equilibrio saludable
                </span>
              )}
            </div>
          )}
        </div>

        {/* pH del Agua que Drena */}
        <div className="space-y-2.5 p-3.5 rounded-xl bg-[#080C14]/70 border border-zinc-800/80">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-sans font-bold text-white">
              pH del drenaje
            </span>
            {runoffPh > 0 ? (
              <button
                type="button"
                onClick={() => updateEcPhInputs({ runoffPh: undefined })}
                className="min-h-[32px] px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-sans font-semibold flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Limpiar
              </button>
            ) : (
              <span className="text-xs font-sans text-zinc-400">Sin medir</span>
            )}
          </div>

          {runoffPh === 0 ? (
            <button
              type="button"
              onClick={() => updateEcPhInputs({ runoffPh: ecPhOutputs.targetPh.optimal })}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0E1522] hover:bg-zinc-800 border border-dashed border-zinc-600 text-sm font-sans font-semibold text-zinc-200 transition-colors"
            >
              + Cargar medición de pH de drenaje
            </button>
          ) : (
            <>
              <TouchNumberInput
                value={runoffPh}
                onChange={(val) => updateEcPhInputs({ runoffPh: val })}
                min={4.0}
                max={8.5}
                step={0.1}
                decimals={1}
                unit="pH"
                accent={runoffPh < phMin || runoffPh > phMax ? 'danger' : 'emerald'}
                ariaLabel="pH del agua que drena"
              />

              <input
                type="range"
                aria-label="Deslizador de pH de drenaje"
                min="4.0"
                max="8.5"
                step="0.1"
                value={runoffPh}
                onChange={(e) => updateEcPhInputs({ runoffPh: Number(e.target.value) })}
                className={cn(
                  'w-full touch-slider',
                  runoffPh < phMin || runoffPh > phMax ? 'text-red-500' : 'text-[#8DDC0B]'
                )}
              />

              <div className="text-xs font-sans flex items-center gap-1.5">
                {runoffPh < phMin ? (
                  <span className="text-red-300 font-semibold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    Sustrato ácido (&lt; {phMin.toFixed(1)}) — compensación activa
                  </span>
                ) : runoffPh > phMax ? (
                  <span className="text-red-300 font-semibold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    Sustrato alcalino (&gt; {phMax.toFixed(1)}) — compensación activa
                  </span>
                ) : (
                  <span className="text-[#8DDC0B] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    Rizosfera saludable ({phMin.toFixed(1)}–{phMax.toFixed(1)})
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Demanda Nutricional */}
      <div className="pt-3 border-t border-zinc-800/60 space-y-2.5">
        <span className="block text-sm font-sans font-bold text-white">
          Demanda nutricional de la genética
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {sensitivities.map((s) => {
            const isSelected = ecPhInputs.feedingSensitivity === s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateEcPhInputs({ feedingSensitivity: s.id })}
                className={cn(
                  'min-h-[68px] p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 touch-manipulation active:scale-[0.98]',
                  isSelected
                    ? 'bg-[#8DDC0B]/18 border-[#8DDC0B] ring-1 ring-[#8DDC0B]/40'
                    : 'bg-[#080C14] border-zinc-800 text-zinc-300 hover:border-zinc-600'
                )}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className={cn('text-sm font-sans font-bold', isSelected ? 'text-white' : 'text-zinc-200')}>
                    {s.title}
                  </span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 font-bold border border-zinc-700 shrink-0">
                    {s.badge}
                  </span>
                </div>
                <p className="text-xs font-sans text-zinc-400 leading-snug">
                  {s.sub}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
