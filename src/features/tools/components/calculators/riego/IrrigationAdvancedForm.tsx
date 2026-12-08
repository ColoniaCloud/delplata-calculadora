"use client"

import React, { useState } from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { NutritionType, WeekTarget } from '@/features/tools/types/irrigation';
import {
  evaluateRelativeHumidityByStage,
  resolveHrStageKey,
  HrStageKey,
} from '@/features/tools/lib/hr-alerts';
import { TouchNumberInput } from '@/features/tools/components/common/TouchNumberInput';
import { cn } from '@/features/tools/lib/utils';
import { Thermometer, Droplets, Target, ShieldCheck, Filter, Sliders, AlertTriangle } from 'lucide-react';
import { BRAND_SCHEDULES } from '@/features/tools/config/nutrient-schedules';

export const IrrigationAdvancedForm: React.FC = () => {
  const { irrigationInputs, irrigationOutputs, updateIrrigationInputs } = useCultivationStore();
  const [floweringSubStage, setFloweringSubStage] = useState<HrStageKey | undefined>(undefined);

  const currentBrand = BRAND_SCHEDULES[irrigationInputs.nutrientBrand] || BRAND_SCHEDULES.generico;
  const hrValue = irrigationInputs.relativeHumidity ?? 50;
  const activeHrStageKey = resolveHrStageKey(
    irrigationInputs.phase,
    irrigationOutputs.currentWeekNumber,
    floweringSubStage
  );
  const hrEval = evaluateRelativeHumidityByStage(hrValue, activeHrStageKey);

  const targets: { id: WeekTarget; label: string; desc: string }[] = [
    { id: 'crecimiento_agresivo', label: 'Crecimiento vigoroso', desc: 'Alto N y raíces' },
    { id: 'mantenimiento', label: 'Mantenimiento', desc: 'Desarrollo equilibrado' },
    { id: 'engorde', label: 'Engorde floral', desc: 'Pico de P y K' },
    { id: 'maduracion', label: 'Maduración y resina', desc: 'Potenciar terpenos' },
    { id: 'limpieza', label: 'Lavado / Limpieza', desc: 'Eliminar sales' },
  ];

  const nutritionTypes: { id: NutritionType; label: string }[] = [
    { id: 'organica', label: '100% Orgánica' },
    { id: 'mineral', label: 'Mineral' },
    { id: 'mixta', label: 'Mixta / Bio-mineral' },
  ];

  const brandProductIds = currentBrand.products.map((p) => p.id);
  const validSelectedForBrand = (irrigationInputs.selectedProducts || []).filter((id) =>
    brandProductIds.includes(id)
  );
  const activeProductIds =
    validSelectedForBrand.length > 0 ? validSelectedForBrand : brandProductIds;

  const toggleProduct = (productId: string) => {
    const next = activeProductIds.includes(productId)
      ? activeProductIds.filter((id) => id !== productId)
      : [...activeProductIds, productId];
    // Si desmarca el último, restaurar todos (o evitar dejar la marca vacía sin aviso)
    updateIrrigationInputs({ selectedProducts: next.length > 0 ? next : undefined });
  };

  const getActiveWeeksRange = (doses: number[]) => {
    const activeWeeks = doses
      .map((d, idx) => (d > 0 ? idx + 1 : 0))
      .filter((w) => w > 0);
    if (activeWeeks.length === 0) return 'Sin aplicación';
    if (activeWeeks.length === 1) return `Sem ${activeWeeks[0]}`;
    return `Sem ${activeWeeks[0]}–${activeWeeks[activeWeeks.length - 1]}`;
  };

  return (
    <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
          <Sliders className="w-4 h-4 text-[#8DDC0B] shrink-0" />
          Ajustes avanzados de clima y productos
        </h3>
        <span className="text-xs font-sans text-zinc-400">Opcional</span>
      </div>

      {/* 1. Clima: Temperatura y Humedad */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Temperatura */}
        <div className="space-y-2.5">
          <span className="text-xs sm:text-sm font-sans font-bold text-white flex items-center gap-1.5">
            <Thermometer className="w-4 h-4 text-rose-400 shrink-0" />
            Temperatura ambiente
          </span>
          <TouchNumberInput
            value={irrigationInputs.temperatureC ?? 24}
            onChange={(val) => updateIrrigationInputs({ temperatureC: val })}
            min={15}
            max={35}
            step={1}
            unit="°C"
            accent="amber"
            ariaLabel="Temperatura ambiente en grados centígrados"
          />
          <input
            type="range"
            aria-label="Deslizador de temperatura ambiente"
            min="15"
            max="35"
            step="1"
            value={irrigationInputs.temperatureC ?? 24}
            onChange={(e) => updateIrrigationInputs({ temperatureC: Number(e.target.value) })}
            className="w-full touch-slider text-rose-400"
          />
          <div className="flex justify-between text-xs font-mono text-zinc-400">
            <span>15 °C Frío</span>
            <span>24 °C Óptimo</span>
            <span>35 °C Calor</span>
          </div>
        </div>

        {/* Humedad Relativa */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs sm:text-sm font-sans font-bold text-white flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-sky-400 shrink-0" />
              Humedad relativa (HR)
            </span>
            <span
              className={cn(
                'text-xs font-sans px-2 py-0.5 rounded-md font-bold border',
                hrEval.status === 'verde' && 'bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/40',
                hrEval.status === 'amarillo' && 'bg-pink-500/15 text-pink-300 border-pink-500/40',
                hrEval.status === 'rojo' && 'bg-red-500/20 text-red-300 border-red-500/50'
              )}
            >
              {hrEval.status === 'verde' ? 'Óptimo' : hrEval.status === 'amarillo' ? 'Atento' : 'Riesgo'}
            </span>
          </div>

          {irrigationInputs.phase === 'floracion' && (
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { key: 'floracion_temprana' as HrStageKey, label: 'Sem 1–3' },
                { key: 'floracion_media' as HrStageKey, label: 'Sem 4–6' },
                { key: 'floracion_final' as HrStageKey, label: 'Sem 7+' },
              ].map((sub) => {
                const isSelected = activeHrStageKey === sub.key;
                return (
                  <button
                    key={sub.key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setFloweringSubStage(sub.key)}
                    className={cn(
                      'min-h-[38px] py-1.5 px-2 rounded-lg border text-xs font-sans font-bold transition-all touch-manipulation',
                      isSelected
                        ? 'bg-[#8DDC0B]/15 border-[#8DDC0B] text-[#8DDC0B]'
                        : 'bg-[#080C14] border-zinc-800 text-zinc-300 hover:border-zinc-600'
                    )}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>
          )}

          <TouchNumberInput
            value={hrValue}
            onChange={(val) => updateIrrigationInputs({ relativeHumidity: val })}
            min={20}
            max={80}
            step={1}
            unit="%"
            accent={hrEval.status === 'rojo' ? 'danger' : hrEval.status === 'amarillo' ? 'amber' : 'sky'}
            ariaLabel="Humedad relativa en porcentaje"
          />

          <input
            type="range"
            aria-label="Deslizador de humedad relativa"
            min="20"
            max="80"
            step="1"
            value={hrValue}
            onChange={(e) => updateIrrigationInputs({ relativeHumidity: Number(e.target.value) })}
            className={cn(
              'w-full touch-slider',
              hrEval.status === 'verde' && 'text-[#8DDC0B]',
              hrEval.status === 'amarillo' && 'text-pink-400',
              hrEval.status === 'rojo' && 'text-red-500'
            )}
          />

          <div className="flex flex-wrap justify-between gap-1 text-xs font-mono text-zinc-400">
            <span>20%</span>
            <span
              className={cn(
                'font-sans font-semibold',
                hrEval.status === 'verde' && 'text-[#8DDC0B]',
                hrEval.status === 'amarillo' && 'text-pink-300',
                hrEval.status === 'rojo' && 'text-red-300'
              )}
            >
              Ideal {hrEval.stageLabel}: {hrEval.optimalRangeText}
            </span>
            <span>80%</span>
          </div>

          {hrEval.status === 'rojo' && hrEval.alertMessage && (
            <div className="p-3 rounded-xl bg-red-950/35 border border-red-500/50 flex items-start gap-2 text-xs sm:text-sm font-sans text-red-200 leading-relaxed">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{hrEval.alertMessage}</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Tipo de Nutrición y Objetivo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-zinc-800/60">
        <div className="space-y-2">
          <span className="block text-xs font-sans font-bold text-zinc-300">
            Tipo de nutrición
          </span>
          <div className="grid grid-cols-1 gap-2">
            {nutritionTypes.map((nt) => {
              const isSelected = (irrigationInputs.nutritionType || 'organica') === nt.id;
              return (
                <button
                  key={nt.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => updateIrrigationInputs({ nutritionType: nt.id })}
                  className={cn(
                    'min-h-[44px] px-3 py-2 rounded-xl border text-left transition-all text-sm font-sans font-bold touch-manipulation',
                    isSelected
                      ? 'bg-[#8DDC0B]/18 border-[#8DDC0B] text-[#8DDC0B]'
                      : 'bg-[#080C14] border-zinc-800 text-zinc-200 hover:border-zinc-600'
                  )}
                >
                  {nt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-sans font-bold text-zinc-300 flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-pink-400" />
            Objetivo de la semana
          </span>
          <div className="grid grid-cols-2 gap-2">
            {targets.slice(0, 4).map((tg) => {
              const isSelected = (irrigationInputs.weekTarget || 'crecimiento_agresivo') === tg.id;
              return (
                <button
                  key={tg.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => updateIrrigationInputs({ weekTarget: tg.id })}
                  className={cn(
                    'min-h-[60px] p-2.5 rounded-xl border text-left transition-all font-sans flex flex-col justify-center touch-manipulation',
                    isSelected
                      ? 'bg-pink-500/20 border-pink-500/60 text-pink-200 font-bold'
                      : 'bg-[#080C14] border-zinc-800 text-zinc-200 hover:border-zinc-600'
                  )}
                >
                  <span className="block font-bold text-xs leading-snug">{tg.label}</span>
                  <span className="text-[11px] text-zinc-400 block mt-0.5 leading-tight">{tg.desc}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Selección de productos */}
      <div className="pt-3 border-t border-zinc-800/60 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-sans font-bold text-white flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-[#8DDC0B]" />
            Productos activos ({currentBrand.brandName})
          </span>
          <div className="flex items-center gap-2">
            {activeProductIds.length < brandProductIds.length && (
              <button
                type="button"
                onClick={() => updateIrrigationInputs({ selectedProducts: undefined })}
                className="text-xs font-sans font-semibold text-[#8DDC0B] hover:underline"
              >
                Activar todos
              </button>
            )}
            <span className="text-xs font-sans text-zinc-400">
              {activeProductIds.length}/{brandProductIds.length} activos
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {currentBrand.products.map((prod) => {
            const isSelected = activeProductIds.includes(prod.id);
            const weeksLabel = getActiveWeeksRange(prod.weeklyDosesManufacturer);
            return (
              <button
                key={prod.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleProduct(prod.id)}
                className={cn(
                  'min-h-[72px] p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2 font-sans touch-manipulation',
                  isSelected
                    ? 'bg-[#080C14] border-[#8DDC0B]/60 text-white shadow-sm'
                    : 'bg-[#080C14]/50 border-zinc-800 text-zinc-400 opacity-70'
                )}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-bold text-white">{prod.name}</span>
                    <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300">
                      {weeksLabel}
                    </span>
                  </div>
                  <div className="text-xs text-zinc-400 line-clamp-1 mt-0.5">{prod.description}</div>
                  <div className="text-xs font-mono text-[#8DDC0B] font-bold mt-1">
                    +{prod.ecContributionPerMl} mS/cm por ml/L
                  </div>
                </div>
                <div
                  className={cn(
                    'w-5 h-5 rounded-full border mt-0.5 flex items-center justify-center shrink-0',
                    isSelected ? 'bg-[#8DDC0B] border-[#8DDC0B]' : 'border-zinc-600'
                  )}
                >
                  {isSelected && <div className="w-2 h-2 bg-black rounded-full" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Dosis de Seguridad */}
      <div className="pt-3 border-t border-zinc-800/60 flex items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#8DDC0B] shrink-0 mt-0.5 sm:mt-0" />
          <div>
            <label htmlFor="safety-dose-toggle" className="text-sm font-bold text-white font-sans block cursor-pointer">
              Dosis de seguridad (65%)
            </label>
            <span className="text-xs font-sans text-zinc-400 block">
              Evita sobrefertilización y acumulación de sales en raíces.
            </span>
          </div>
        </div>
        <label className="relative inline-flex items-center cursor-pointer shrink-0 min-h-[44px]">
          <input
            id="safety-dose-toggle"
            type="checkbox"
            checked={irrigationInputs.applySafetyDose !== false}
            onChange={(e) => updateIrrigationInputs({ applySafetyDose: e.target.checked })}
            className="sr-only peer"
          />
          <div className="w-12 h-7 bg-zinc-800 peer-focus-visible:ring-2 peer-focus-visible:ring-[#8DDC0B] rounded-full peer peer-checked:after:translate-x-5 after:content-[''] after:absolute after:top-[11px] after:left-[3px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#8DDC0B]" />
        </label>
      </div>
    </div>
  );
};
