"use client"

import React from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { IrrigationSubstrate, PlantSize, IrrigationPhase, NutrientBrand } from '@/features/tools/types/irrigation';
import { TouchNumberInput } from '@/features/tools/components/common/TouchNumberInput';
import { cn } from '@/features/tools/lib/utils';
import { Droplet, Calendar, AlertTriangle } from 'lucide-react';

export const IrrigationSimpleForm: React.FC = () => {
  const { irrigationInputs, updateIrrigationInputs } = useCultivationStore();

  const substrates: { id: IrrigationSubstrate; label: string; desc: string }[] = [
    { id: 'tierra', label: 'Tierra / Sustrato', desc: 'Riego alternado (1 nut / 2 agua)' },
    { id: 'coco', label: 'Fibra de Coco', desc: 'Fertirrigación continua' },
    { id: 'hidro', label: 'Hidroponía (DWC)', desc: 'Recirculación / control diario' },
  ];

  const plantSizes: { id: PlantSize; label: string; desc: string }[] = [
    { id: 'pequena', label: 'Pequeña', desc: '< 40 cm' },
    { id: 'mediana', label: 'Mediana', desc: '40 – 80 cm' },
    { id: 'grande', label: 'Grande', desc: '80 – 130 cm' },
    { id: 'xl', label: 'XL / Grande+', desc: '> 130 cm' },
  ];

  const phases: { id: IrrigationPhase; label: string; desc: string }[] = [
    { id: 'vegetativo', label: 'Vegetativo', desc: 'Sem 1–3 (20% vol.)' },
    { id: 'floracion', label: 'Floración', desc: 'Sem 4–10 (25% vol.)' },
    { id: 'flush', label: 'Lavado / Flush', desc: 'Sem 11–12 (Solo agua)' },
  ];

  const brands: { id: NutrientBrand; name: string; type: string }[] = [
    { id: 'biobizz', name: 'Biobizz', type: 'Orgánico' },
    { id: 'plagron', name: 'Plagron Terra', type: 'Mineral' },
    { id: 'canna', name: 'Canna Terra', type: 'Mineral' },
    { id: 'advanced_nutrients', name: 'Advanced Nutrients', type: 'pH Perfect' },
    { id: 'generico', name: 'Genérico NPK', type: 'Base' },
  ];

  const potPresets = [7, 11, 15, 20, 30, 50];
  const plantPresets = [1, 4, 6, 9, 12, 20];

  const potVol = irrigationInputs.potVolumeLiters ?? 11;
  const pSize = irrigationInputs.plantSize;

  return (
    <div className="space-y-4">
      {/* 1. Medio de cultivo */}
      <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
            <span className="w-2.5 h-2.5 rounded-full bg-[#8DDC0B] shrink-0" />
            1. Sustrato o medio de cultivo
          </h3>
          <span className="text-xs font-sans text-zinc-400">
            Retención de agua
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {substrates.map((s) => {
            const isSelected = irrigationInputs.substrateType === s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateIrrigationInputs({ substrateType: s.id })}
                className={cn(
                  'min-h-[64px] flex flex-col text-left p-3.5 rounded-xl border transition-all duration-150 gap-1 touch-manipulation active:scale-[0.98]',
                  isSelected
                    ? 'bg-[#8DDC0B]/15 border-[#8DDC0B] text-white font-bold shadow-[0_0_15px_rgba(132,204,22,0.12)]'
                    : 'bg-[#080C14] border-zinc-800 text-zinc-200 hover:border-zinc-600'
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-sm font-sans font-bold">{s.label}</span>
                  <Droplet className={cn('w-4 h-4 shrink-0', isSelected ? 'text-[#8DDC0B]' : 'text-zinc-500')} />
                </div>
                <span className="text-xs font-sans text-zinc-400 leading-snug">{s.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Maceta y Cantidad de Plantas */}
      <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
            <span className="w-2.5 h-2.5 rounded-full bg-[#8DDC0B] shrink-0" />
            2. Maceta y cantidad de plantas
          </h3>
          <span className="text-xs font-sans text-zinc-400">
            Volumen de agua
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Volumen de Maceta */}
          <div className="space-y-2.5">
            <span className="block text-xs sm:text-sm font-sans font-bold text-white">
              Volumen de maceta
            </span>
            <TouchNumberInput
              value={potVol}
              onChange={(val) => updateIrrigationInputs({ potVolumeLiters: val })}
              min={1}
              max={100}
              step={1}
              unit="L"
              ariaLabel="Volumen de maceta en litros"
            />
            <input
              type="range"
              aria-label="Deslizador de volumen de maceta"
              min="1"
              max="100"
              step="1"
              value={Math.min(100, potVol)}
              onChange={(e) => updateIrrigationInputs({ potVolumeLiters: Number(e.target.value) })}
              className="w-full touch-slider text-[#8DDC0B]"
            />
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {potPresets.map((liters) => (
                <button
                  key={liters}
                  type="button"
                  onClick={() => updateIrrigationInputs({ potVolumeLiters: liters })}
                  className={cn(
                    'min-h-[38px] px-3 py-1 text-xs font-mono font-bold rounded-lg border transition-all touch-manipulation active:scale-95',
                    potVol === liters
                      ? 'bg-[#8DDC0B] text-black border-[#8DDC0B]'
                      : 'bg-[#080C14] border-zinc-700/80 text-zinc-200 hover:border-zinc-500'
                  )}
                >
                  {liters} L
                </button>
              ))}
            </div>
          </div>

          {/* Cantidad de Plantas */}
          <div className="space-y-2.5">
            <span className="block text-xs sm:text-sm font-sans font-bold text-white">
              Cantidad de plantas
            </span>
            <TouchNumberInput
              value={irrigationInputs.plantCount}
              onChange={(val) => updateIrrigationInputs({ plantCount: val })}
              min={1}
              max={500}
              step={1}
              unit="pl."
              accent="amber"
              ariaLabel="Cantidad de plantas a regar"
            />
            <input
              type="range"
              aria-label="Deslizador de cantidad de plantas"
              min="1"
              max="100"
              step="1"
              value={Math.min(100, irrigationInputs.plantCount)}
              onChange={(e) => updateIrrigationInputs({ plantCount: Number(e.target.value) })}
              className="w-full touch-slider text-pink-400"
            />
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {plantPresets.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => updateIrrigationInputs({ plantCount: cnt })}
                  className={cn(
                    'min-h-[38px] px-3 py-1 text-xs font-mono font-bold rounded-lg border transition-all touch-manipulation active:scale-95',
                    irrigationInputs.plantCount === cnt
                      ? 'bg-pink-400 text-black border-pink-400'
                      : 'bg-[#080C14] border-zinc-700/80 text-zinc-200 hover:border-zinc-500'
                  )}
                >
                  {cnt} {cnt === 1 ? 'pl.' : 'pl.'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Avisos Dinámicos */}
        {potVol < 5 && (pSize === 'grande' || pSize === 'xl') && (
          <div className="p-3.5 rounded-xl bg-pink-950/40 border border-pink-500/50 text-pink-200 text-sm font-sans flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold">Maceta chica ({potVol} L) para planta grande</strong>
              <span className="text-xs sm:text-sm text-zinc-200">
                Va a secar rápido y puede requerir más de un riego por día.
              </span>
            </div>
          </div>
        )}

        {potVol > 30 && pSize === 'pequena' && (
          <div className="p-3.5 rounded-xl bg-pink-950/40 border border-pink-500/50 text-pink-200 text-sm font-sans flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold">Maceta muy grande ({potVol} L) para planta pequeña</strong>
              <span className="text-xs sm:text-sm text-zinc-200">
                Regá en círculo cerca del tallo sin empapar toda la maceta para evitar asfixia radicular.
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 3. Etapa y Tamaño */}
      <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
            <span className="w-2.5 h-2.5 rounded-full bg-[#8DDC0B] shrink-0" />
            3. Etapa y tamaño de la planta
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Fase del Cultivo */}
          <div className="space-y-2">
            <span className="block text-xs font-sans font-bold text-zinc-300">
              Fase del ciclo
            </span>
            <div className="grid grid-cols-1 gap-2">
              {phases.map((ph) => {
                const isSelected = irrigationInputs.phase === ph.id;
                return (
                  <button
                    key={ph.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => updateIrrigationInputs({ phase: ph.id })}
                    className={cn(
                      'min-h-[48px] px-3.5 py-2.5 rounded-xl text-left border transition-all font-sans flex items-center justify-between gap-2 touch-manipulation active:scale-[0.98]',
                      isSelected
                        ? 'bg-[#8DDC0B]/18 border-[#8DDC0B] text-[#8DDC0B] font-bold'
                        : 'bg-[#080C14] border-zinc-800 text-zinc-200 hover:border-zinc-600'
                    )}
                  >
                    <span className="text-sm font-bold">{ph.label}</span>
                    <span className="text-xs font-mono text-zinc-400">{ph.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tamaño Estimado */}
          <div className="space-y-2">
            <span className="block text-xs font-sans font-bold text-zinc-300">
              Altura aproximada
            </span>
            <div className="grid grid-cols-2 gap-2">
              {plantSizes.map((pz) => {
                const isSelected = irrigationInputs.plantSize === pz.id;
                return (
                  <button
                    key={pz.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => updateIrrigationInputs({ plantSize: pz.id })}
                    className={cn(
                      'min-h-[58px] p-3 rounded-xl text-left border transition-all font-sans flex flex-col justify-center touch-manipulation active:scale-[0.98]',
                      isSelected
                        ? 'bg-[#8DDC0B]/18 border-[#8DDC0B] text-[#8DDC0B] font-bold'
                        : 'bg-[#080C14] border-zinc-800 text-zinc-200 hover:border-zinc-600'
                    )}
                  >
                    <span className="block font-bold text-sm">{pz.label}</span>
                    <span className="text-xs font-mono text-zinc-400 block">{pz.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Marca de Fertilizantes y Fecha */}
      <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
            <span className="w-2.5 h-2.5 rounded-full bg-[#8DDC0B] shrink-0" />
            4. Fertilizantes y fecha de inicio
          </h3>
          <span className="text-xs font-sans font-bold px-2.5 py-1 rounded-lg bg-[#8DDC0B]/10 text-[#8DDC0B] border border-[#8DDC0B]/30">
            Dosis segura 65%
          </span>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-sans font-bold text-zinc-300">
            Línea de nutrientes
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {brands.map((b) => {
              const isSelected = irrigationInputs.nutrientBrand === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => updateIrrigationInputs({ nutrientBrand: b.id })}
                  className={cn(
                    'min-h-[58px] p-2.5 rounded-xl border text-center transition-all flex flex-col justify-center last:col-span-2 sm:last:col-span-1 touch-manipulation active:scale-[0.98]',
                    isSelected
                      ? 'bg-[#8DDC0B]/15 border-[#8DDC0B] text-white font-bold ring-1 ring-[#8DDC0B]/40'
                      : 'bg-[#080C14] border-zinc-800 text-zinc-300 hover:border-zinc-600'
                  )}
                >
                  <span className="text-xs sm:text-sm font-sans font-bold leading-tight">{b.name}</span>
                  <span className="text-[11px] font-sans text-zinc-400 mt-0.5">{b.type}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Fecha de Inicio */}
        <div className="pt-3 border-t border-zinc-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5">
            <Calendar className="w-4 h-4 text-[#8DDC0B] shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <label htmlFor="irrigation-start-date" className="text-sm font-bold text-white block font-sans">
                Fecha de inicio del ciclo
              </label>
              <span className="text-xs font-sans text-zinc-400">
                Calcula las fechas reales del calendario descargable
              </span>
            </div>
          </div>

          <input
            id="irrigation-start-date"
            type="date"
            value={irrigationInputs.startDate}
            onChange={(e) => updateIrrigationInputs({ startDate: e.target.value })}
            className="w-full sm:w-auto min-h-[46px] bg-[#080C14] border border-zinc-700/80 rounded-xl px-3.5 py-2 text-base sm:text-sm text-white font-mono focus:outline-none focus:border-[#8DDC0B]"
          />
        </div>
      </div>
    </div>
  );
};
