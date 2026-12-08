"use client"

import React from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { GrowthStage, BaseWaterType } from '@/features/tools/types/agronomy';
import { SupportedSubstrate, convertEcToPpm } from '@/features/tools/config/ec-ph-tables';
import { TouchNumberInput } from '@/features/tools/components/common/TouchNumberInput';
import { cn } from '@/features/tools/lib/utils';
import { AlertTriangle, Info, CheckCircle2 } from 'lucide-react';

export const EcPhSimpleForm: React.FC = () => {
  const { ecPhInputs, ecPhOutputs, ecUnit, updateEcPhInputs } = useCultivationStore();

  const stages: { id: GrowthStage; label: string; weeks: string }[] = [
    { id: 'germinacion', label: 'Germinación', weeks: 'Sem 0–1' },
    { id: 'plantula', label: 'Plántula / Esqueje', weeks: 'Sem 1–2' },
    { id: 'vegetativo', label: 'Vegetativo', weeks: 'Sem 3–6' },
    { id: 'floracion_temprana', label: 'Flora temprana', weeks: 'Sem 7–8' },
    { id: 'floracion_media', label: 'Flora media / Pico', weeks: 'Sem 9–10' },
    { id: 'floracion_tardia', label: 'Flora tardía', weeks: 'Sem 11–12' },
    { id: 'flush', label: 'Lavado / Flush', weeks: 'Sem 13–14' },
  ];

  const substrates: { id: SupportedSubstrate; label: string }[] = [
    { id: 'tierra', label: 'Tierra / Sustrato' },
    { id: 'coco', label: 'Fibra de Coco' },
    { id: 'hidro', label: 'Hidroponía (DWC)' },
    { id: 'aeroponico', label: 'Aeroponía' },
  ];

  const waterTypes: { id: BaseWaterType; label: string; defaultEc: number }[] = [
    { id: 'osmosis', label: 'Ósmosis / Destilada', defaultEc: 0.05 },
    { id: 'red', label: 'Agua de red / Canilla', defaultEc: 0.40 },
    { id: 'lluvia', label: 'Agua de lluvia', defaultEc: 0.10 },
  ];

  // Sincronizar el control de EC del agua base con la unidad activa (mS/cm, PPM 500 o PPM 700)
  const ppmFactor = ecUnit === 'ppm500' ? 500 : ecUnit === 'ppm700' ? 700 : 1;
  const displayWaterEc =
    ecUnit === 'mS/cm'
      ? Number(ecPhInputs.baseWaterEc.toFixed(2))
      : Math.round(ecPhInputs.baseWaterEc * ppmFactor);
  const waterEcMax = ecUnit === 'mS/cm' ? 1.5 : Math.round(1.5 * ppmFactor);
  const waterEcStep = ecUnit === 'mS/cm' ? 0.05 : ecUnit === 'ppm500' ? 25 : 35;
  const unitDisplay = ecUnit === 'mS/cm' ? 'mS/cm' : 'ppm';

  const handleBaseWaterEcChange = (valInSelectedUnit: number) => {
    const ecMs =
      ecUnit === 'mS/cm'
        ? Number(valInSelectedUnit.toFixed(2))
        : Number((valInSelectedUnit / ppmFactor).toFixed(2));
    updateEcPhInputs({ baseWaterEc: Math.max(0, Math.min(2.0, ecMs)) });
  };

  return (
    <div className="space-y-4">
      {/* 1. Etapa del Ciclo */}
      <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
            <span className="w-2.5 h-2.5 rounded-full bg-[#8DDC0B] shrink-0" />
            1. Etapa del cultivo
          </h3>
          <span className="text-xs font-sans text-zinc-400">
            Rango automático por fase
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {stages.map((st, idx) => {
            const isSelected = ecPhInputs.stage === st.id;
            const stageRow = ecPhOutputs.weeklyCycleTable[idx];
            const formattedEcRange = stageRow
              ? ecUnit === 'mS/cm'
                ? `${stageRow.ecMin.toFixed(1)}–${stageRow.ecMax.toFixed(1)} mS`
                : `${convertEcToPpm(stageRow.ecMin, ecUnit)}–${convertEcToPpm(stageRow.ecMax, ecUnit)} ppm`
              : '';

            return (
              <button
                key={st.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateEcPhInputs({ stage: st.id })}
                className={cn(
                  'min-h-[72px] p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-1 last:col-span-2 sm:last:col-span-1 touch-manipulation active:scale-[0.98]',
                  isSelected
                    ? 'bg-[#8DDC0B]/18 border-[#8DDC0B] ring-1 ring-[#8DDC0B]/40'
                    : 'bg-[#080C14] border-zinc-800 text-zinc-300 hover:border-zinc-600'
                )}
              >
                <div>
                  <span className="block text-[11px] font-mono text-zinc-400">{st.weeks}</span>
                  <span className={cn('text-xs sm:text-sm font-sans font-bold leading-snug block mt-0.5', isSelected ? 'text-[#8DDC0B]' : 'text-white')}>
                    {st.label}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-zinc-300 pt-1 border-t border-zinc-800/60">
                  {formattedEcRange}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Medio de Cultivo */}
      <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
            <span className="w-2.5 h-2.5 rounded-full bg-[#8DDC0B] shrink-0" />
            2. Sustrato o medio
          </h3>
          <span className="text-xs font-mono text-zinc-300 bg-[#080C14] px-2.5 py-1 rounded-lg border border-zinc-800">
            pH ideal: {ecPhOutputs.targetPh.min.toFixed(1)} – {ecPhOutputs.targetPh.max.toFixed(1)}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-sans text-sm">
          {substrates.map((sub) => {
            const isSelected = ecPhInputs.substrateType === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateEcPhInputs({ substrateType: sub.id })}
                className={cn(
                  'min-h-[48px] py-3 px-3 rounded-xl border font-bold text-center transition-all touch-manipulation active:scale-[0.98]',
                  isSelected
                    ? 'bg-[#8DDC0B]/18 border-[#8DDC0B] text-[#8DDC0B] ring-1 ring-[#8DDC0B]/40'
                    : 'bg-[#080C14] border-zinc-800 text-zinc-200 hover:border-zinc-600'
                )}
              >
                {sub.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Agua de Partida */}
      <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
            <span className="w-2.5 h-2.5 rounded-full bg-[#8DDC0B] shrink-0" />
            3. Agua de partida (base)
          </h3>
          <span className="text-xs font-sans text-zinc-400">
            Antes de agregar nutrientes
          </span>
        </div>

        {/* 3 Opciones de Agua */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-sans text-sm">
          {waterTypes.map((wt) => {
            const isSelected = ecPhInputs.baseWaterType === wt.id;
            return (
              <button
                key={wt.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateEcPhInputs({ baseWaterType: wt.id, baseWaterEc: wt.defaultEc })}
                className={cn(
                  'min-h-[46px] py-2.5 px-3 rounded-xl border text-center font-bold transition-all touch-manipulation active:scale-[0.98]',
                  isSelected
                    ? 'bg-[#8DDC0B]/18 border-[#8DDC0B] text-[#8DDC0B]'
                    : 'bg-[#080C14] border-zinc-800 text-zinc-200 hover:border-zinc-600'
                )}
              >
                {wt.label}
              </button>
            );
          })}
        </div>

        {/* Controles táctiles de EC y pH de Agua Base */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-zinc-800/60">
          {/* EC Medida del Agua Base */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-sans font-bold text-white">
                EC del agua base ({unitDisplay})
              </span>
              {ecPhInputs.baseWaterEc > 0.6 ? (
                <span className="text-xs font-sans font-bold text-red-400 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Agua dura
                </span>
              ) : ecPhInputs.baseWaterEc < 0.15 ? (
                <span className="text-xs font-sans font-bold text-sky-400 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5" /> Muy blanda (Cal-Mag)
                </span>
              ) : (
                <span className="text-xs font-sans font-semibold text-[#8DDC0B] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Adecuada
                </span>
              )}
            </div>

            <TouchNumberInput
              value={displayWaterEc}
              onChange={handleBaseWaterEcChange}
              min={0}
              max={waterEcMax}
              step={waterEcStep}
              decimals={ecUnit === 'mS/cm' ? 2 : 0}
              unit={unitDisplay}
              accent={ecPhInputs.baseWaterEc > 0.6 ? 'danger' : ecPhInputs.baseWaterEc >= 0.4 ? 'amber' : 'emerald'}
              ariaLabel={`Conductividad medida del agua base en ${unitDisplay}`}
            />

            <input
              type="range"
              aria-label="Deslizador de EC del agua base"
              min={0}
              max={waterEcMax}
              step={waterEcStep}
              value={Math.min(waterEcMax, displayWaterEc)}
              onChange={(e) => handleBaseWaterEcChange(Number(e.target.value))}
              className={cn(
                'w-full touch-slider',
                ecPhInputs.baseWaterEc > 0.6 ? 'text-red-500' : 'text-[#8DDC0B]'
              )}
            />

            <div className="flex justify-between text-xs font-mono text-zinc-400">
              <span>0 (RO)</span>
              <span>{ecUnit === 'mS/cm' ? '0.50' : Math.round(0.5 * ppmFactor)} (Dura)</span>
              <span>{ecUnit === 'mS/cm' ? '1.50' : waterEcMax}</span>
            </div>
          </div>

          {/* pH Medido del Agua Base */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-sans font-bold text-white">
                pH del agua base
              </span>
              {ecPhInputs.baseWaterPh < 5.5 ? (
                <span className="text-xs font-sans font-bold text-red-400 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Muy ácido
                </span>
              ) : ecPhInputs.baseWaterPh > 7.5 ? (
                <span className="text-xs font-sans font-bold text-pink-400 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Alcalino
                </span>
              ) : (
                <span className="text-xs font-sans font-semibold text-[#8DDC0B] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Normal
                </span>
              )}
            </div>

            <TouchNumberInput
              value={ecPhInputs.baseWaterPh}
              onChange={(val) => updateEcPhInputs({ baseWaterPh: val })}
              min={4.0}
              max={9.0}
              step={0.1}
              decimals={1}
              unit="pH"
              accent={ecPhInputs.baseWaterPh < 5.5 || ecPhInputs.baseWaterPh > 8.0 ? 'danger' : ecPhInputs.baseWaterPh > 7.5 ? 'amber' : 'emerald'}
              ariaLabel="pH medido del agua base"
            />

            <input
              type="range"
              aria-label="Deslizador de pH del agua base"
              min="4.0"
              max="9.0"
              step="0.1"
              value={ecPhInputs.baseWaterPh}
              onChange={(e) => updateEcPhInputs({ baseWaterPh: Number(e.target.value) })}
              className={cn(
                'w-full touch-slider',
                ecPhInputs.baseWaterPh < 5.5 || ecPhInputs.baseWaterPh > 8.0 ? 'text-red-500' : 'text-[#8DDC0B]'
              )}
            />

            <div className="flex justify-between text-xs font-mono text-zinc-400">
              <span>4.0 Ácido</span>
              <span>7.0 Neutro</span>
              <span>9.0 Alcalino</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
