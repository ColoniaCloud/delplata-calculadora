"use client"

import React from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { IrrigationSimpleForm } from '@/features/tools/components/calculators/riego/IrrigationSimpleForm';
import { IrrigationAdvancedForm } from '@/features/tools/components/calculators/riego/IrrigationAdvancedForm';
import { IrrigationResultsCard } from '@/features/tools/components/calculators/riego/IrrigationResultsCard';
import { FertirrigationCalendar } from '@/features/tools/components/calculators/riego/FertirrigationCalendar';
import { MobileLiveResultBar } from '@/features/tools/components/common/MobileLiveResultBar';
import { Droplet } from 'lucide-react';

export default function RiegoNutrientesPage() {
  const { uiMode, irrigationOutputs } = useCultivationStore();

  const primarySummary = irrigationOutputs.isHydroponic
    ? 'Hidroponía 24/7'
    : `${irrigationOutputs.litersPerWateringPerPlant} L/pl · Cada ${irrigationOutputs.wateringFrequencyDays} d`;

  const secondarySummary = irrigationOutputs.isHydroponic
    ? 'Monitoreo diario'
    : `Total lote: ${irrigationOutputs.litersTotalBatch} L`;

  const hasDanger = irrigationOutputs.alerts?.some((a) => a.type === 'danger');
  const hasWarning = irrigationOutputs.alerts?.some((a) => a.type === 'warning');

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header compacto */}
      <div className="flex items-start gap-3 pb-2 border-b border-zinc-800/70">
        <div className="w-10 h-10 rounded-xl bg-[#8DDC0B]/15 border border-[#8DDC0B]/30 flex items-center justify-center text-[#8DDC0B] shrink-0">
          <Droplet className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg sm:text-2xl font-black text-white tracking-tight">
              Riego y Nutrientes
            </h1>
            <span className="text-xs font-sans font-semibold px-2 py-0.5 rounded-md bg-[#8DDC0B]/15 text-[#8DDC0B] border border-[#8DDC0B]/30">
              {uiMode === 'advanced' ? 'Modo Avanzado' : 'Modo Simple'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-300 mt-0.5 leading-snug">
            Calculá cuánta agua aplicar, cada cuántos días regar y tus dosis semanales seguras (65%).
          </p>
        </div>
      </div>

      {/* Main 2-Column Grid: Formulario y Prescripción */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Columna Izquierda: Formulario (Simple + Avanzado) */}
        <div className="lg:col-span-7 space-y-4">
          <IrrigationSimpleForm />
          {uiMode === 'advanced' && <IrrigationAdvancedForm />}
        </div>

        {/* Columna Derecha: Tarjeta de Prescripción Actual */}
        <div id="resultados-riego" className="lg:col-span-5 lg:sticky lg:top-32 scroll-mt-32">
          <IrrigationResultsCard />
        </div>
      </div>

      {/* Sección Inferior: Calendario Completo Semana a Semana */}
      <div className="pt-2">
        <FertirrigationCalendar />
      </div>

      {/* Barra flotante de resultado en vivo (solo mobile/tablet) */}
      <MobileLiveResultBar
        targetId="resultados-riego"
        label="Plan de riego estimado"
        primaryValue={primarySummary}
        secondaryText={secondarySummary}
        status={hasDanger ? 'danger' : hasWarning ? 'warning' : 'ok'}
        ctaLabel="Ver receta"
      />
    </div>
  );
}
