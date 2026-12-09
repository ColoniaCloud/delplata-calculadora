"use client"

import React from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { EcPhSimpleForm } from '@/features/tools/components/calculators/ec-ph/EcPhSimpleForm';
import { EcPhAdvancedForm } from '@/features/tools/components/calculators/ec-ph/EcPhAdvancedForm';
import { EcPhResultsCard } from '@/features/tools/components/calculators/ec-ph/EcPhResultsCard';
import { MobileLiveResultBar } from '@/features/tools/components/common/MobileLiveResultBar';
import { convertEcToPpm } from '@/features/tools/config/ec-ph-tables';
import { FlaskConical } from 'lucide-react';

export default function EcPhPage() {
  const { uiMode, ecPhOutputs, ecUnit } = useCultivationStore();

  const ecVal =
    ecUnit === 'mS/cm'
      ? `${ecPhOutputs.targetEc.optimal.toFixed(2)} mS`
      : `${convertEcToPpm(ecPhOutputs.targetEc.optimal, ecUnit)} ppm`;

  const hasDanger = ecPhOutputs.alerts.some((a) => a.severity === 'danger');
  const hasWarning =
    ecPhOutputs.alerts.some((a) => a.severity === 'warning') ||
    ecPhOutputs.phCorrection.status !== 'optimo';

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header compacto */}
      <div className="flex items-start gap-3 pb-2 border-b border-zinc-800/70">
        <div className="w-10 h-10 rounded-xl bg-[#8DDC0B]/15 border border-[#8DDC0B]/30 flex items-center justify-center text-[#8DDC0B] shrink-0">
          <FlaskConical className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg sm:text-2xl font-black text-white tracking-tight">
              Calculadora de EC y pH
            </h1>
            <span className="text-xs font-sans font-semibold px-2 py-0.5 rounded-md bg-[#8DDC0B]/15 text-[#8DDC0B] border border-[#8DDC0B]/30">
              {uiMode === 'advanced' ? 'Modo Avanzado' : 'Modo Simple'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-300 mt-0.5 leading-snug">
            Calibrá la conductividad y el pH ideal según etapa, sustrato y agua de partida.
          </p>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Columna Izquierda: Entradas */}
        <div className="lg:col-span-7 space-y-4">
          <EcPhSimpleForm />
          {uiMode === 'advanced' && <EcPhAdvancedForm />}
        </div>

        {/* Columna Derecha: Resultados */}
        <div id="resultados-ec-ph" className="lg:col-span-5 lg:sticky lg:top-32 scroll-mt-32">
          <EcPhResultsCard />
        </div>
      </div>

      {/* Barra flotante de resultado en vivo (solo mobile/tablet) */}
      <MobileLiveResultBar
        targetId="resultados-ec-ph"
        label="Objetivo recomendado"
        primaryValue={`EC ${ecVal} · pH ${ecPhOutputs.targetPh.optimal.toFixed(1)}`}
        secondaryText={
          ecPhOutputs.phCorrection.status === 'optimo'
            ? 'pH equilibrado'
            : ecPhOutputs.phCorrection.status === 'necesita_bajar'
            ? 'Bajar pH'
            : 'Subir pH'
        }
        status={hasDanger ? 'danger' : hasWarning ? 'warning' : 'ok'}
        ctaLabel="Ver guía"
      />
    </div>
  );
}
