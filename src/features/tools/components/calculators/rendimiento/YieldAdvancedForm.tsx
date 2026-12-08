"use client"

import React from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { PotType, SubstrateType, TrainingTechnique } from '@/features/tools/types/agronomy';
import { TRAINING_TECHNIQUE_BONUSES } from '@/features/tools/config/substrates';
import { TouchNumberInput } from '@/features/tools/components/common/TouchNumberInput';
import { cn } from '@/features/tools/lib/utils';
import { Sliders, Sun, AlertTriangle } from 'lucide-react';

export const YieldAdvancedForm: React.FC = () => {
  const { yieldInputs, updateYieldInputs, yieldOutputs } = useCultivationStore();

  const potTypes: { id: PotType; label: string; desc: string }[] = [
    { id: 'plastica', label: 'Plástico rígido', desc: 'Base' },
    { id: 'fabric_pot', label: 'Tela geotextil', desc: '+5% oxigenación' },
    { id: 'air_pot', label: 'Air-Pot', desc: '+5% oxigenación' },
  ];

  const substrates: { id: SubstrateType; label: string }[] = [
    { id: 'tierra_premium', label: 'Tierra sustrato premium' },
    { id: 'tierra_basica', label: 'Tierra básica / huerto' },
    { id: 'coco', label: 'Fibra de coco 100%' },
    { id: 'hidro', label: 'Hidroponía (DWC / NFT)' },
    { id: 'mix', label: 'Sustrato mix aireado' },
  ];

  const trainingOptions: { id: TrainingTechnique; label: string; bonus: string }[] = [
    { id: 'ninguna', label: 'Sin podas', bonus: '0%' },
    { id: 'topping', label: 'Poda apical', bonus: '+8%' },
    { id: 'lst', label: 'LST (Bajo estrés)', bonus: '+5%' },
    { id: 'scrog', label: 'SCROG (Malla)', bonus: '+15%' },
    { id: 'sog', label: 'SOG', bonus: '+12%' },
    { id: 'hst', label: 'Supercropping / HST', bonus: '+10%' },
  ];

  const currentTechniques = yieldInputs.trainingTechniques || ['ninguna'];
  const hasNinguna = currentTechniques.includes('ninguna');

  const activeBonusSum = hasNinguna
    ? 0
    : currentTechniques.reduce((sum, t) => sum + (TRAINING_TECHNIQUE_BONUSES[t] || 0), 0);

  const isCapReached = activeBonusSum >= 0.30 || (yieldOutputs?.appliedFactors?.trainingCapHit ?? false);
  const bonusPercent = Math.min(30, Math.round(activeBonusSum * 100));

  const toggleTraining = (technique: TrainingTechnique) => {
    if (technique === 'ninguna') {
      updateYieldInputs({ trainingTechniques: ['ninguna'] });
      return;
    }

    const activeWithoutNinguna = currentTechniques.filter((t) => t !== 'ninguna');
    const isAlreadySelected = activeWithoutNinguna.includes(technique);

    if (isAlreadySelected) {
      const remaining = activeWithoutNinguna.filter((t) => t !== technique);
      updateYieldInputs({ trainingTechniques: remaining.length > 0 ? remaining : ['ninguna'] });
    } else {
      if (isCapReached) return;
      updateYieldInputs({ trainingTechniques: [...activeWithoutNinguna, technique] });
    }
  };

  const climatePercent = Math.round((yieldOutputs?.appliedFactors?.environmentalFactor ?? 0.7) * 100);
  const isOutdoor = yieldInputs.space === 'exterior' || yieldInputs.space === 'balcon';

  return (
    <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
          <Sliders className="w-4 h-4 text-[#8DDC0B] shrink-0" />
          Ajustes avanzados del cultivo
        </h3>
        <span className="text-xs font-sans text-zinc-400">
          Opcional
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Volumen de Maceta y Tipo */}
        <div className="space-y-3">
          <span className="block text-sm font-sans font-bold text-white">
            Volumen de maceta final
          </span>

          <TouchNumberInput
            value={yieldInputs.potVolumeLiters ?? 11}
            onChange={(val) => updateYieldInputs({ potVolumeLiters: val })}
            min={3}
            max={100}
            step={1}
            unit="L"
            ariaLabel="Volumen de maceta en litros"
          />

          <input
            type="range"
            aria-label="Deslizador de volumen de maceta"
            min="3"
            max="100"
            step="1"
            value={yieldInputs.potVolumeLiters ?? 11}
            onChange={(e) => updateYieldInputs({ potVolumeLiters: Number(e.target.value) })}
            className="w-full touch-slider text-[#8DDC0B]"
          />

          <div className="space-y-1.5 pt-1">
            <span className="block text-xs font-sans font-bold text-zinc-300">
              Tipo de maceta
            </span>
            <div className="space-y-1.5">
              {potTypes.map((pt) => (
                <button
                  key={pt.id}
                  type="button"
                  aria-pressed={yieldInputs.potType === pt.id}
                  onClick={() => updateYieldInputs({ potType: pt.id })}
                  className={cn(
                    'w-full min-h-[44px] py-2 px-3 rounded-xl text-left flex items-center justify-between gap-2 text-sm font-sans transition-all border touch-manipulation',
                    yieldInputs.potType === pt.id
                      ? 'bg-[#8DDC0B]/20 text-[#8DDC0B] border-[#8DDC0B]/60 font-bold'
                      : 'bg-[#080C14] border-zinc-800 text-zinc-200 hover:border-zinc-600'
                  )}
                >
                  <span>{pt.label}</span>
                  <span className="text-xs font-mono text-zinc-400">{pt.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sustrato */}
        <div className="space-y-2">
          <span className="block text-sm font-sans font-bold text-white">
            Sustrato / Medio
          </span>
          <div className="space-y-1.5">
            {substrates.map((sub) => (
              <button
                key={sub.id}
                type="button"
                aria-pressed={yieldInputs.substrateType === sub.id}
                onClick={() => updateYieldInputs({ substrateType: sub.id })}
                className={cn(
                  'w-full min-h-[44px] py-2 px-3 rounded-xl text-left text-sm font-sans transition-all border touch-manipulation',
                  yieldInputs.substrateType === sub.id
                    ? 'bg-[#8DDC0B]/20 text-[#8DDC0B] border-[#8DDC0B]/60 font-bold'
                    : 'bg-[#080C14] border-zinc-800 text-zinc-200 hover:border-zinc-600'
                )}
              >
                {sub.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Técnicas de Entrenamiento (Tope +30%) */}
      <div className="pt-3 border-t border-zinc-800/60 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-sans font-bold text-white flex items-center gap-2 flex-wrap">
            <span>Técnicas de entrenamiento (hasta +30%)</span>
            {isCapReached && (
              <span className="text-xs font-sans font-bold px-2 py-0.5 rounded bg-pink-950/60 text-pink-300 border border-pink-500/60">
                Tope alcanzado
              </span>
            )}
          </span>
          <span className={cn('font-mono font-bold text-sm', isCapReached ? 'text-pink-400' : 'text-[#8DDC0B]')}>
            {bonusPercent > 0 ? `+${bonusPercent}%` : '0%'}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {trainingOptions.map((opt) => {
            const isSelected = currentTechniques.includes(opt.id);
            const isNingunaOption = opt.id === 'ninguna';
            const isDisabled = !isSelected && isCapReached && !isNingunaOption;

            return (
              <button
                key={opt.id}
                type="button"
                disabled={isDisabled}
                aria-pressed={isSelected}
                onClick={() => toggleTraining(opt.id)}
                className={cn(
                  'min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-sans font-semibold border transition-all touch-manipulation',
                  isSelected
                    ? 'bg-[#8DDC0B]/20 text-[#8DDC0B] border-[#8DDC0B]/60 font-bold'
                    : isDisabled
                    ? 'bg-[#080C14]/40 text-zinc-500 border-zinc-800 opacity-45 cursor-not-allowed'
                    : 'bg-[#080C14] text-zinc-200 border-zinc-800 hover:border-zinc-600'
                )}
              >
                {opt.label} <span className="font-mono text-zinc-400 ml-1">{opt.bonus}</span>
              </button>
            );
          })}
        </div>

        {isCapReached && (
          <div className="p-3 rounded-xl bg-pink-950/30 border border-pink-500/50 text-pink-200 text-xs sm:text-sm font-sans flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold">
                Tope agronómico de +30% alcanzado
              </strong>
              <span className="text-zinc-200">
                Desmarcá alguna técnica activa o elegí &quot;Sin podas&quot; si querés probar otra combinación.
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Clima Indoor o Exterior */}
      {isOutdoor ? (
        <div className="pt-3 border-t border-zinc-800/60 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-pink-300 font-sans">
            <Sun className="w-4 h-4 text-pink-400 shrink-0" />
            <span>Calibración solar de exterior (Argentina)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <span className="block text-xs font-sans font-bold text-zinc-300">
                Horas de sol directo por día
              </span>
              <TouchNumberInput
                value={yieldInputs.outdoorDirectSunHours ?? 7}
                onChange={(val) => updateYieldInputs({ outdoorDirectSunHours: val })}
                min={3}
                max={12}
                step={1}
                unit="hs"
                accent="amber"
                ariaLabel="Horas de sol directo por día"
              />
              <input
                type="range"
                aria-label="Deslizador de horas de sol directo"
                min="3"
                max="12"
                step="1"
                value={yieldInputs.outdoorDirectSunHours ?? 7}
                onChange={(e) => updateYieldInputs({ outdoorDirectSunHours: Number(e.target.value) })}
                className="w-full touch-slider text-pink-400"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="harvest-month" className="block text-xs font-sans font-bold text-zinc-300">
                Mes estimado de cosecha
              </label>
              <select
                id="harvest-month"
                value={yieldInputs.outdoorHarvestMonth ?? 4}
                onChange={(e) => updateYieldInputs({ outdoorHarvestMonth: Number(e.target.value) })}
                className="w-full min-h-[48px] bg-[#080C14] border border-zinc-700/80 rounded-xl px-3.5 py-2.5 text-base sm:text-sm font-sans text-white focus:outline-none focus:border-[#8DDC0B]"
              >
                <option value={2}>Febrero (Tempranas / Autos)</option>
                <option value={3}>Marzo (Híbridos balanceados)</option>
                <option value={4}>Abril (Cosecha pico Argentina)</option>
                <option value={5}>Mayo (Sativas tardías)</option>
              </select>
            </div>
          </div>
        </div>
      ) : (
        <div className="pt-3 border-t border-zinc-800/60 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-sans font-bold text-white">
              Control de clima en sala
            </span>
            <span className="text-sm font-mono text-[#8DDC0B] font-bold">
              Factor: {climatePercent}%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm font-sans">
            <label className="min-h-[46px] flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#080C14] border border-zinc-800 cursor-pointer hover:border-zinc-600">
              <input
                type="checkbox"
                checked={yieldInputs.environmentalControl?.temperature ?? false}
                onChange={(e) =>
                  updateYieldInputs({
                    environmentalControl: {
                      temperature: e.target.checked,
                      humidity: yieldInputs.environmentalControl?.humidity ?? false,
                      co2: yieldInputs.environmentalControl?.co2 ?? false,
                    },
                  })
                }
                className="w-4 h-4 accent-[#8DDC0B] rounded shrink-0"
              />
              <span className="text-zinc-200">Aire / Temperatura</span>
            </label>

            <label className="min-h-[46px] flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#080C14] border border-zinc-800 cursor-pointer hover:border-zinc-600">
              <input
                type="checkbox"
                checked={yieldInputs.environmentalControl?.humidity ?? false}
                onChange={(e) =>
                  updateYieldInputs({
                    environmentalControl: {
                      temperature: yieldInputs.environmentalControl?.temperature ?? false,
                      humidity: e.target.checked,
                      co2: yieldInputs.environmentalControl?.co2 ?? false,
                    },
                  })
                }
                className="w-4 h-4 accent-[#8DDC0B] rounded shrink-0"
              />
              <span className="text-zinc-200">Humidificador / VPD</span>
            </label>

            <label className="min-h-[46px] flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#080C14] border border-zinc-800 cursor-pointer hover:border-zinc-600">
              <input
                type="checkbox"
                checked={yieldInputs.environmentalControl?.co2 ?? false}
                onChange={(e) =>
                  updateYieldInputs({
                    environmentalControl: {
                      temperature: yieldInputs.environmentalControl?.temperature ?? false,
                      humidity: yieldInputs.environmentalControl?.humidity ?? false,
                      co2: e.target.checked,
                    },
                  })
                }
                className="w-4 h-4 accent-[#8DDC0B] rounded shrink-0"
              />
              <span className="text-zinc-200">CO₂ (1200 ppm)</span>
            </label>
          </div>

          {yieldOutputs?.appliedFactors?.environmentalCapHit && (
            <p className="text-xs font-sans text-zinc-300 pt-1">
              Tope de control ambiental alcanzado (100%): el ambiente controlado evita pérdidas por estrés sin superar el techo genético.
            </p>
          )}
        </div>
      )}

      {/* Rendimiento Declarado por Banco */}
      <div className="pt-3 border-t border-zinc-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <label htmlFor="manufacturer-yield" className="block text-sm font-sans font-bold text-white">
            Rendimiento informado por el banco (opcional)
          </label>
          <p className="text-xs font-sans text-zinc-400 leading-relaxed">
            Aplicamos un ajuste realista del 75% para corregir estimaciones comerciales.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <input
            id="manufacturer-yield"
            type="text"
            inputMode="numeric"
            placeholder={String(yieldOutputs.appliedFactors.baseGeneticsGrams)}
            value={yieldInputs.manufacturerDeclaredYield ?? ''}
            onChange={(e) => {
              const raw = e.target.value.replace(/[^\d]/g, '');
              const val = raw === '' ? undefined : Number(raw);
              updateYieldInputs({ manufacturerDeclaredYield: val });
            }}
            className="w-28 min-h-[44px] bg-[#080C14] border border-zinc-700/80 rounded-xl px-3 py-2 text-base font-mono font-bold text-white text-right focus:outline-none focus:border-[#8DDC0B]"
          />
          <span className="text-xs font-mono text-zinc-300 font-bold">g/m²</span>
        </div>
      </div>
    </div>
  );
};
