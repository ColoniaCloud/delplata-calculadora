"use client"

import React, { useState } from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { GrowSpace, LightType, SeedType, DominantSpecies, CultivatorLevel } from '@/features/tools/types/agronomy';
import { POT_SIZE_OPTIONS, getPotFootprintRecommendation } from '@/features/tools/config/plant-density';
import { TouchNumberInput } from '@/features/tools/components/common/TouchNumberInput';
import { cn } from '@/features/tools/lib/utils';
import {
  Tent,
  Home,
  Warehouse,
  Flower2,
  Trees,
  Zap,
  Lightbulb,
  Sparkles,
  Sun,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

export const YieldSimpleForm: React.FC = () => {
  const { yieldInputs, updateYieldInputs, yieldOutputs } = useCultivationStore();

  const spaces: { id: GrowSpace; label: string; icon: any }[] = [
    { id: 'carpa', label: 'Carpa indoor', icon: Tent },
    { id: 'cuarto', label: 'Cuarto / Sala', icon: Home },
    { id: 'invernadero', label: 'Invernadero', icon: Warehouse },
    { id: 'balcon', label: 'Balcón', icon: Flower2 },
    { id: 'exterior', label: 'Exterior / Jardín', icon: Trees },
  ];

  const lightTypes: { id: LightType; label: string; umol: string; icon: any }[] = [
    { id: 'led', label: 'LED moderno', umol: '2.7 µmol/J', icon: Zap },
    { id: 'hps', label: 'Sodio HPS', umol: '1.3 µmol/J', icon: Lightbulb },
    { id: 'cmh_lec', label: 'LEC / CMH', umol: '1.8 µmol/J', icon: Sparkles },
  ];

  const [selectedDensityKey, setSelectedDensityKey] = useState<string | null>(null);

  const quickAreas = [1, 2.88, 5, 10, 25, 50];

  const currentArea = Math.max(0.1, yieldInputs.areaM2);
  const currentPotVolume = yieldInputs.potVolumeLiters ?? 11;
  const density = yieldOutputs.densityAnalysis;
  const isOutdoor = yieldInputs.space === 'exterior' || yieldInputs.space === 'balcon';
  const areaPerPlant = (currentArea / Math.max(1, yieldInputs.plantCount)).toFixed(2);
  const wattsPerM2 = Math.round(yieldInputs.totalPowerWatts / currentArea);

  const potFootprint = getPotFootprintRecommendation(currentPotVolume, isOutdoor);
  const potMaxPlants = Math.max(1, Math.floor(Number((currentArea / potFootprint.minAreaPerPlant).toFixed(6))));

  const maxPlants = Math.max(36, Math.ceil(currentArea * 25));
  const minPlants = 1;
  const plantStep = maxPlants > 500 ? 10 : maxPlants > 100 ? 5 : 1;

  const maxWatts = Math.max(1200, Math.ceil((currentArea * 900) / 100) * 100);
  const minWatts = currentArea <= 1 ? 25 : Math.max(50, Math.round(currentArea * 50));
  const wattStep = maxWatts <= 2000 ? 25 : maxWatts <= 10000 ? 50 : 250;

  const densityDefinitions = [
    { id: 'scrog', label: 'SCROG (3/m²)', multiplier: 3 },
    { id: 'estandar', label: 'Estándar (4-5/m²)', multiplier: 4.5 },
    { id: 'intensivo', label: 'Intensivo (8/m²)', multiplier: 8 },
    { id: 'sog', label: 'SOG denso (16/m²)', multiplier: 16 },
  ];

  const quickPlantDensities = densityDefinitions.map((def) => {
    const spaceLimit = Math.max(1, Math.round(currentArea * def.multiplier));
    const count = Math.min(spaceLimit, potMaxPlants);
    const limitedByPot = spaceLimit > potMaxPlants;
    return {
      id: def.id,
      label: def.label,
      spaceLimit,
      count,
      limitedByPot,
    };
  });

  const quickWatts = [
    { label: 'Eco (250 W/m²)', watts: Math.round(currentArea * 250) },
    { label: 'Óptimo LED (450 W/m²)', watts: Math.round(currentArea * 450) },
    { label: 'Intenso (600 W/m²)', watts: Math.round(currentArea * 600) },
    { label: 'Pico CO₂ (800 W/m²)', watts: Math.round(currentArea * 800) },
  ];

  const handleAreaChange = (newArea: number) => {
    const safeArea = Math.max(0.1, Number(newArea) || 0.1);
    const updates: Partial<typeof yieldInputs> = { areaM2: safeArea };

    const currentWPerM2 = yieldInputs.totalPowerWatts / safeArea;
    if (currentWPerM2 < 120) {
      updates.totalPowerWatts = Math.round(safeArea * 450);
    } else if (currentWPerM2 > 1000) {
      updates.totalPowerWatts = Math.round(safeArea * 650);
    }

    const newPotMax = Math.max(1, Math.floor(Number((safeArea / potFootprint.minAreaPerPlant).toFixed(6))));
    const activeDef = selectedDensityKey
      ? densityDefinitions.find((d) => d.id === selectedDensityKey)
      : undefined;

    if (activeDef) {
      const spaceLimit = Math.max(1, Math.round(safeArea * activeDef.multiplier));
      updates.plantCount = Math.min(spaceLimit, newPotMax);
    } else {
      const currentDensityPerM2 = yieldInputs.plantCount / currentArea;
      const scaledCount = Math.max(1, Math.round(safeArea * currentDensityPerM2));
      updates.plantCount = Math.min(scaledCount, newPotMax);
    }

    updateYieldInputs(updates);
  };

  return (
    <div className="space-y-4">
      {/* 1. Espacio de Cultivo */}
      <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
            <span className="w-2.5 h-2.5 rounded-full bg-[#8DDC0B] shrink-0" />
            1. Espacio y plantas
          </h3>
          <span className="text-xs font-sans text-zinc-400">
            Superficie y macetas
          </span>
        </div>

        {/* 5 Botones de Espacio (el 5° ocupa todo el ancho en mobile para no quedar huérfano) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {spaces.map((sp) => {
            const Icon = sp.icon;
            const isSelected = yieldInputs.space === sp.id;
            return (
              <button
                key={sp.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  const newEnv = sp.id === 'exterior' || sp.id === 'balcon' ? 'outdoor' : 'indoor';
                  const newLight =
                    newEnv === 'outdoor'
                      ? 'natural'
                      : yieldInputs.lightType === 'natural'
                      ? 'led'
                      : yieldInputs.lightType;
                  updateYieldInputs({ space: sp.id, environment: newEnv, lightType: newLight });
                }}
                className={cn(
                  'min-h-[56px] p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 last:col-span-2 sm:last:col-span-1 touch-manipulation active:scale-[0.98]',
                  isSelected
                    ? 'bg-[#8DDC0B]/15 border-[#8DDC0B] text-[#8DDC0B] font-bold ring-1 ring-[#8DDC0B]/40'
                    : 'bg-[#080C14] border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-white'
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-xs font-sans font-semibold leading-tight">{sp.label}</span>
              </button>
            );
          })}
        </div>

        {/* Superficie Efectiva */}
        <div className="space-y-3 pt-2 border-t border-zinc-800/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-sm font-sans font-bold text-white block">
                Superficie efectiva
              </span>
              <span className="text-xs font-sans text-zinc-400">
                Ancho × largo de tu carpa o sector de cultivo
              </span>
            </div>
            <TouchNumberInput
              value={yieldInputs.areaM2}
              onChange={handleAreaChange}
              min={0.1}
              max={500}
              step={0.25}
              decimals={2}
              unit="m²"
              ariaLabel="Superficie efectiva en metros cuadrados"
              className="w-full sm:w-56"
            />
          </div>

          <input
            type="range"
            aria-label="Deslizador de superficie efectiva"
            min="0.25"
            max="100"
            step="0.25"
            value={Math.min(100, yieldInputs.areaM2)}
            onChange={(e) => handleAreaChange(Number(e.target.value))}
            className="w-full touch-slider text-[#8DDC0B]"
          />

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-sans text-zinc-400 font-medium">Atajos:</span>
            {quickAreas.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => handleAreaChange(a)}
                className={cn(
                  'min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-mono font-bold transition-colors touch-manipulation active:scale-95',
                  yieldInputs.areaM2 === a
                    ? 'bg-[#8DDC0B] text-black border-[#8DDC0B]'
                    : 'bg-[#080C14] border-zinc-700/80 text-zinc-200 hover:border-zinc-500'
                )}
              >
                {a} m²
              </button>
            ))}
          </div>
        </div>

        {/* Tamaño de Maceta */}
        <div className="space-y-2.5 pt-3 border-t border-zinc-800/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-sans font-bold text-white">
              Tamaño de maceta
            </span>
            <span className="text-xs font-mono px-2.5 py-1 rounded-lg border font-semibold bg-[#080C14] text-zinc-300 border-zinc-800">
              Mín. {potFootprint.minAreaPerPlant} m²/pl · Tope {potMaxPlants} pl.
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {POT_SIZE_OPTIONS.map((pot) => {
              const isSelected = currentPotVolume === pot.volumeLiters;
              return (
                <button
                  key={pot.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    const newPotMax = Math.max(1, Math.floor(Number((currentArea / pot.minAreaPerPlant).toFixed(6))));
                    const updates: Partial<typeof yieldInputs> = { potVolumeLiters: pot.volumeLiters };
                    if (selectedDensityKey) {
                      const activeDef = densityDefinitions.find((d) => d.id === selectedDensityKey);
                      if (activeDef) {
                        const spaceLimit = Math.max(1, Math.round(currentArea * activeDef.multiplier));
                        updates.plantCount = Math.min(spaceLimit, newPotMax);
                      }
                    }
                    updateYieldInputs(updates);
                  }}
                  className={cn(
                    'min-h-[68px] p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-0.5 last:col-span-2 sm:last:col-span-1 touch-manipulation active:scale-[0.98]',
                    isSelected
                      ? 'bg-[#8DDC0B]/15 border-[#8DDC0B] text-[#8DDC0B] ring-1 ring-[#8DDC0B]/40'
                      : 'bg-[#080C14] border-zinc-800 text-zinc-300 hover:border-zinc-600'
                  )}
                >
                  <span className="text-xs font-sans font-semibold leading-tight">
                    {pot.label}
                  </span>
                  <span className="text-base font-mono font-black text-white">
                    {pot.volumeLiters} L
                  </span>
                  <span className="text-[11px] font-mono text-zinc-400">
                    {pot.minAreaPerPlant} m²/pl
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cantidad de Plantas */}
        <div className="space-y-3 pt-3 border-t border-zinc-800/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-sans font-bold text-white">
                Cantidad de plantas
              </span>
              <span
                className={cn(
                  'text-xs font-mono px-2 py-0.5 rounded-md border font-bold',
                  density.status === 'excedida'
                    ? 'bg-red-950/40 text-red-300 border-red-600'
                    : density.status === 'baja'
                    ? 'bg-pink-950/40 text-pink-300 border-pink-600'
                    : 'bg-[#080C14] text-zinc-300 border-zinc-700'
                )}
              >
                {areaPerPlant} m²/planta
              </span>
            </div>

            <TouchNumberInput
              value={yieldInputs.plantCount}
              onChange={(nextCount) => {
                setSelectedDensityKey(null);
                updateYieldInputs({ plantCount: Math.max(1, nextCount) });
              }}
              min={1}
              max={maxPlants * 2}
              step={1}
              unit="pl."
              ariaLabel="Cantidad de plantas"
              accent={density.status === 'excedida' ? 'danger' : density.status === 'baja' ? 'amber' : 'emerald'}
              className="w-full sm:w-56"
            />
          </div>

          <input
            type="range"
            aria-label="Deslizador de cantidad de plantas"
            min={minPlants}
            max={maxPlants}
            step={plantStep}
            value={Math.min(maxPlants, Math.max(minPlants, yieldInputs.plantCount))}
            onChange={(e) => {
              setSelectedDensityKey(null);
              updateYieldInputs({ plantCount: Number(e.target.value) });
            }}
            className={cn(
              'w-full touch-slider',
              density.status === 'excedida' ? 'text-red-500' : 'text-[#8DDC0B]'
            )}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-sans">
            <span className="text-zinc-400 font-mono">1 pl.</span>
            <button
              type="button"
              onClick={() => {
                setSelectedDensityKey(null);
                updateYieldInputs({
                  plantCount: Math.round((density.recommendedMinPlants + density.recommendedMaxPlants) / 2),
                });
              }}
              className={cn(
                'min-h-[38px] font-semibold px-3 py-1.5 rounded-lg border transition-all touch-manipulation active:scale-95',
                density.status === 'excedida'
                  ? 'bg-red-950/40 text-red-300 border-red-600/70'
                  : density.status === 'baja'
                  ? 'bg-pink-950/40 text-pink-300 border-pink-500/50'
                  : 'bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/40'
              )}
            >
              Sugerido: {density.recommendedMinPlants} a {density.recommendedMaxPlants} pl. (Tocar para aplicar)
            </button>
            <span className="text-zinc-400 font-mono">{maxPlants} pl.</span>
          </div>

          {/* Presets rápidos de densidad */}
          <div className="space-y-1.5 pt-1">
            <span className="text-xs font-sans text-zinc-400 font-medium block">
              Densidad rápida según tu espacio y maceta:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {quickPlantDensities.map((qd) => {
                const isSelected = selectedDensityKey
                  ? selectedDensityKey === qd.id && yieldInputs.plantCount === qd.count
                  : yieldInputs.plantCount === qd.count && !qd.limitedByPot;

                return (
                  <button
                    key={qd.id}
                    type="button"
                    onClick={() => {
                      setSelectedDensityKey(qd.id);
                      updateYieldInputs({ plantCount: qd.count });
                    }}
                    className={cn(
                      'min-h-[42px] px-3 py-2 rounded-lg border text-left text-xs font-sans flex items-center justify-between gap-2 transition-colors touch-manipulation active:scale-[0.98]',
                      isSelected
                        ? 'bg-[#8DDC0B]/20 text-white border-[#8DDC0B] font-bold ring-1 ring-[#8DDC0B]/40'
                        : qd.limitedByPot
                        ? 'bg-[#080C14] border-pink-500/40 text-zinc-200'
                        : 'bg-[#080C14] border-zinc-800 text-zinc-300 hover:border-zinc-600'
                    )}
                  >
                    <span>{qd.label}</span>
                    {qd.limitedByPot ? (
                      <span className="text-pink-300 font-mono font-bold shrink-0">
                        {qd.count} pl · tope maceta
                      </span>
                    ) : (
                      <span className={cn('font-mono font-bold shrink-0', isSelected ? 'text-[#8DDC0B]' : 'text-white')}>
                        {qd.count} pl.
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Alertas de densidad */}
        {density.status === 'excedida' && (
          <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-600/80 text-red-300 text-sm font-sans space-y-1">
            <div className="flex items-center gap-2 font-bold text-red-300">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{density.alertTitle || 'Cantidad de plantas excedida para la superficie'}</span>
            </div>
            <p className="text-zinc-200 text-xs sm:text-sm leading-relaxed">
              {density.alertMessage}
            </p>
          </div>
        )}

        {density.status === 'baja' && (
          <div className="p-3.5 rounded-xl bg-pink-950/40 border border-pink-500/60 text-pink-200 text-sm font-sans space-y-1">
            <div className="flex items-center gap-2 font-bold text-pink-200">
              <AlertTriangle className="w-4 h-4 text-pink-400 shrink-0" />
              <span>{density.alertTitle || 'Espacio poco aprovechado'}</span>
            </div>
            <p className="text-zinc-200 text-xs sm:text-sm leading-relaxed">
              {density.alertMessage}
            </p>
          </div>
        )}
      </div>

      {/* 2. Iluminación */}
      <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
            <span className="w-2.5 h-2.5 rounded-full bg-[#8DDC0B] shrink-0" />
            2. Iluminación
          </h3>
          <span className="text-xs font-sans text-zinc-400">
            {isOutdoor ? 'Luz solar natural' : 'Tecnología y watts'}
          </span>
        </div>

        {isOutdoor ? (
          <div className="p-4 rounded-xl bg-pink-950/20 border border-pink-500/40 text-pink-200 text-sm font-sans space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-pink-200">
              <Sun className="w-4 h-4 text-pink-400 shrink-0" />
              <span>Cultivo en exterior — Radiación solar Argentina</span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
              El cálculo usa radiación solar estacional. En <strong>Modo Avanzado</strong> podés ajustar las horas de sol directo y el mes de cosecha.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {lightTypes.map((lt) => {
                const Icon = lt.icon;
                const isSelected = yieldInputs.lightType === lt.id;
                return (
                  <button
                    key={lt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => updateYieldInputs({ lightType: lt.id })}
                    className={cn(
                      'min-h-[48px] p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2 touch-manipulation active:scale-[0.98]',
                      isSelected
                        ? 'bg-[#8DDC0B]/15 border-[#8DDC0B] text-[#8DDC0B] font-bold ring-1 ring-[#8DDC0B]/40'
                        : 'bg-[#080C14] border-zinc-800 text-zinc-200 hover:border-zinc-600'
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="text-sm font-sans font-bold">{lt.label}</span>
                    </div>
                    <span className="text-xs font-mono text-zinc-400">{lt.umol}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-3 pt-2 border-t border-zinc-800/60">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-sans font-bold text-white">
                    Potencia real de pared
                  </span>
                  <span
                    className={cn(
                      'font-mono text-xs px-2 py-0.5 rounded-md border font-bold',
                      wattsPerM2 < 200 || wattsPerM2 > 650
                        ? 'bg-red-950/40 text-red-300 border-red-600/70'
                        : wattsPerM2 >= 200 && wattsPerM2 < 300
                        ? 'bg-pink-950/40 text-pink-300 border-pink-600/70'
                        : 'bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/40'
                    )}
                  >
                    {wattsPerM2.toLocaleString('es-AR')} W/m²
                  </span>
                </div>

                <TouchNumberInput
                  value={yieldInputs.totalPowerWatts}
                  onChange={(nextWatts) => updateYieldInputs({ totalPowerWatts: Math.max(10, nextWatts) })}
                  min={10}
                  max={maxWatts * 2}
                  step={wattStep}
                  unit="W"
                  secondaryUnit={
                    yieldInputs.totalPowerWatts >= 1000
                      ? `W (${(yieldInputs.totalPowerWatts / 1000).toFixed(1)} kW)`
                      : 'W'
                  }
                  ariaLabel="Potencia eléctrica real en watts"
                  accent={wattsPerM2 < 200 || wattsPerM2 > 650 ? 'danger' : 'emerald'}
                  className="w-full sm:w-64"
                />
              </div>

              <input
                type="range"
                aria-label="Deslizador de potencia eléctrica"
                min={minWatts}
                max={maxWatts}
                step={wattStep}
                value={Math.min(maxWatts, Math.max(minWatts, yieldInputs.totalPowerWatts))}
                onChange={(e) => updateYieldInputs({ totalPowerWatts: Number(e.target.value) })}
                className={cn(
                  'w-full touch-slider',
                  wattsPerM2 < 200 || wattsPerM2 > 650 ? 'text-red-500' : 'text-[#8DDC0B]'
                )}
              />

              <div className="flex flex-wrap justify-between gap-2 text-xs font-mono text-zinc-400">
                <span>Mín: {minWatts} W</span>
                <span className="text-[#8DDC0B] font-bold">
                  Óptimo: {Math.round(currentArea * 450).toLocaleString('es-AR')} W
                </span>
                <span>
                  Máx: {maxWatts >= 1000 ? `${(maxWatts / 1000).toFixed(1)} kW` : `${maxWatts} W`}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {quickWatts.map((qw) => (
                  <button
                    key={qw.label}
                    type="button"
                    onClick={() => updateYieldInputs({ totalPowerWatts: qw.watts })}
                    className={cn(
                      'min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-sans font-semibold transition-colors touch-manipulation active:scale-95',
                      yieldInputs.totalPowerWatts === qw.watts
                        ? 'bg-[#8DDC0B] text-black border-[#8DDC0B] font-bold'
                        : 'bg-[#080C14] border-zinc-700/80 text-zinc-200 hover:border-zinc-500'
                    )}
                  >
                    {qw.label}: <span className="font-mono">{qw.watts >= 1000 ? `${(qw.watts / 1000).toFixed(1)} kW` : `${qw.watts} W`}</span>
                  </button>
                ))}
              </div>
            </div>

            {wattsPerM2 < 200 && (
              <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-600/70 text-red-300 text-sm font-sans flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold text-red-300">Potencia baja ({wattsPerM2} W/m²)</strong>
                  <span className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    Menos de 200 W/m² genera flores aireadas y poco compactas. Se recomienda al menos 300 W/m².
                  </span>
                </div>
              </div>
            )}

            {wattsPerM2 >= 200 && wattsPerM2 < 300 && (
              <div className="p-3.5 rounded-xl bg-pink-950/40 border border-pink-500/50 text-pink-200 text-sm font-sans flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold text-pink-200">Potencia moderada ({wattsPerM2} W/m²)</strong>
                  <span className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    Alcanza para vegetativo, pero en floración avanzada limita el peso final.
                  </span>
                </div>
              </div>
            )}

            {wattsPerM2 >= 300 && wattsPerM2 <= 650 && (
              <div className="p-3 rounded-xl bg-[#8DDC0B]/10 border border-[#8DDC0B]/30 text-[#8DDC0B] text-xs sm:text-sm font-sans flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Cobertura lumínica óptima ({wattsPerM2} W/m²) para floración densa.</span>
              </div>
            )}

            {wattsPerM2 > 650 && (
              <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-600/70 text-red-300 text-sm font-sans flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold text-red-300">Radiación muy alta ({wattsPerM2} W/m²)</strong>
                  <span className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    Supera el punto de saturación estándar. Requiere CO₂ (1200+ ppm) y mayor distancia de la lámpara.
                  </span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* 3. Genética y Experiencia */}
      <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
            <span className="w-2.5 h-2.5 rounded-full bg-[#8DDC0B] shrink-0" />
            3. Genética y experiencia
          </h3>
          <span className="text-xs font-sans text-zinc-400">
            Perfil del cultivo
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Tipo de Semilla */}
          <div className="space-y-2">
            <span className="block text-xs font-sans font-bold text-zinc-300">
              Tipo de semilla
            </span>
            <div className="space-y-1.5">
              {[
                { id: 'feminizada', label: 'Feminizada (Fotop.)' },
                { id: 'autofloreciente', label: 'Autofloreciente' },
                { id: 'regular', label: 'Regular clásica' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  aria-pressed={yieldInputs.seedType === st.id}
                  onClick={() => updateYieldInputs({ seedType: st.id as SeedType })}
                  className={cn(
                    'w-full min-h-[44px] py-2 px-3 rounded-xl text-left text-sm font-sans font-semibold transition-all border touch-manipulation active:scale-[0.98]',
                    yieldInputs.seedType === st.id
                      ? 'bg-[#8DDC0B]/20 text-[#8DDC0B] border-[#8DDC0B]/60 font-bold'
                      : 'bg-[#080C14] border-zinc-800 text-zinc-300 hover:border-zinc-600'
                  )}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Especie Dominante */}
          <div className="space-y-2">
            <span className="block text-xs font-sans font-bold text-zinc-300">
              Especie dominante
            </span>
            <div className="space-y-1.5">
              {[
                { id: 'indica', label: 'Índica dominante' },
                { id: 'hibrida', label: 'Híbrida 50/50' },
                { id: 'sativa', label: 'Sativa dominante' },
              ].map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  aria-pressed={yieldInputs.dominantSpecies === sp.id}
                  onClick={() => updateYieldInputs({ dominantSpecies: sp.id as DominantSpecies })}
                  className={cn(
                    'w-full min-h-[44px] py-2 px-3 rounded-xl text-left text-sm font-sans font-semibold transition-all border touch-manipulation active:scale-[0.98]',
                    yieldInputs.dominantSpecies === sp.id
                      ? 'bg-[#8DDC0B]/20 text-[#8DDC0B] border-[#8DDC0B]/60 font-bold'
                      : 'bg-[#080C14] border-zinc-800 text-zinc-300 hover:border-zinc-600'
                  )}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>

          {/* Experiencia */}
          <div className="space-y-2">
            <span className="block text-xs font-sans font-bold text-zinc-300">
              Nivel de experiencia
            </span>
            <div className="space-y-1.5">
              {[
                { id: 'principiante', label: 'Principiante' },
                { id: 'intermedio', label: 'Intermedio' },
                { id: 'avanzado', label: 'Avanzado' },
                { id: 'experto', label: 'Experto' },
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  aria-pressed={yieldInputs.cultivatorLevel === lvl.id}
                  onClick={() => updateYieldInputs({ cultivatorLevel: lvl.id as CultivatorLevel })}
                  className={cn(
                    'w-full min-h-[44px] py-2 px-3 rounded-xl text-left text-sm font-sans font-semibold transition-all border touch-manipulation active:scale-[0.98]',
                    yieldInputs.cultivatorLevel === lvl.id
                      ? 'bg-[#8DDC0B]/20 text-[#8DDC0B] border-[#8DDC0B]/60 font-bold'
                      : 'bg-[#080C14] border-zinc-800 text-zinc-300 hover:border-zinc-600'
                  )}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
