"use client"

import React from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { YieldSimpleForm } from '@/features/tools/components/calculators/rendimiento/YieldSimpleForm';
import { YieldAdvancedForm } from '@/features/tools/components/calculators/rendimiento/YieldAdvancedForm';
import { YieldResultsCard } from '@/features/tools/components/calculators/rendimiento/YieldResultsCard';
import { MobileLiveResultBar } from '@/features/tools/components/common/MobileLiveResultBar';
import { Calculator } from 'lucide-react';

export default function RendimientoPage() {
  const { uiMode, yieldOutputs } = useCultivationStore();

  const minG = Math.round(yieldOutputs.confidenceRange?.min ?? yieldOutputs.totalGramsEstimated * 0.75);
  const maxG = Math.round(yieldOutputs.confidenceRange?.max ?? yieldOutputs.totalGramsEstimated * 1.25);
  const barStatus =
    yieldOutputs.densityAnalysis?.status === 'excedida' || yieldOutputs.ceilingApplied
      ? 'warning'
      : 'ok';

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header compacto */}
      <div className="flex items-start gap-3 pb-2 border-b border-zinc-800/70">
        <div className="w-10 h-10 rounded-xl bg-[#8DDC0B]/15 border border-[#8DDC0B]/30 flex items-center justify-center text-[#8DDC0B] shrink-0">
          <Calculator className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg sm:text-2xl font-black text-white tracking-tight">
              Calculadora de Rendimiento
            </h1>
            <span className="text-xs font-sans font-semibold px-2 py-0.5 rounded-md bg-[#8DDC0B]/15 text-[#8DDC0B] border border-[#8DDC0B]/30">
              {uiMode === 'advanced' ? 'Modo Avanzado' : 'Modo Simple'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-300 mt-0.5 leading-snug">
            Estimá tu cosecha seca total, por m² y por planta según tu espacio, macetas y luz.
          </p>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Columna Izquierda: Entradas Agronómicas */}
        <div className="lg:col-span-7 space-y-4">
          <YieldSimpleForm />
          {uiMode === 'advanced' && <YieldAdvancedForm />}
        </div>

        {/* Columna Derecha: Tarjeta de Resultados */}
        <div id="resultados-rendimiento" className="lg:col-span-5 lg:sticky lg:top-32 scroll-mt-32">
          <YieldResultsCard />
        </div>
      </div>

      {/* Barra flotante de resultado en vivo (solo mobile/tablet) */}
      <MobileLiveResultBar
        targetId="resultados-rendimiento"
        label="Cosecha seca estimada"
        primaryValue={`~${Math.round(yieldOutputs.totalGramsEstimated)} g`}
        secondaryText={`(${minG}–${maxG} g)`}
        status={barStatus}
        ctaLabel="Ver resultado"
      />
    </div>
  );
}
