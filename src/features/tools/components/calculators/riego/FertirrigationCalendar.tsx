"use client"

import React, { useState, useEffect } from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { Calendar, Download, Printer, Droplet, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/features/tools/lib/utils';
import { convertEcToPpm } from '@/features/tools/config/ec-ph-tables';
import { BRAND_SCHEDULES } from '@/features/tools/config/nutrient-schedules';

export const FertirrigationCalendar: React.FC = () => {
  const { irrigationInputs, irrigationOutputs, ecUnit } = useCultivationStore();
  const { weeklyCalendar, isHydroponic } = irrigationOutputs;
  const currentBrand = BRAND_SCHEDULES[irrigationInputs.nutrientBrand] || BRAND_SCHEDULES.generico;
  const [expandedWeek, setExpandedWeek] = useState<number | null>(
    irrigationOutputs.currentWeekNumber > 0 ? irrigationOutputs.currentWeekNumber : 1
  );

  useEffect(() => {
    setExpandedWeek(
      irrigationOutputs.currentWeekNumber > 0 ? irrigationOutputs.currentWeekNumber : 1
    );
  }, [irrigationOutputs.currentWeekNumber]);

  const handleExportIcs = () => {
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Del Plata Seeds//Calendario de Fertirrigacion 1.0//ES',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
    ];

    weeklyCalendar.forEach((week) => {
      const cleanStart = week.startDate.replace(/-/g, '');
      const cleanEnd = week.endDate.replace(/-/g, '');
      const summary = `Del Plata Seeds (${currentBrand.brandName}) - ${week.stageName}`;
      const descList = [
        `Marca: ${currentBrand.brandName}`,
        `Fase: ${week.phase.toUpperCase()}`,
        isHydroponic
          ? 'Sistema: Hidroponia continua 24/7 (dosis en ml/L, total calculado para deposito ref. 10L)'
          : `Volumen: ${week.litersPerPlant}L por planta (${week.litersTotalBatch}L total)`,
        isHydroponic
          ? 'Frecuencia: Recirculacion continua (cambio semanal de deposito)'
          : `Frecuencia: Cada ${week.wateringFrequencyDays} dias (~${week.wateringsPerWeek} riegos/sem)`,
        `Patron: ${week.pattern.description}`,
        `EC Estimada: ${week.estimatedMixEc} mS/cm`,
      ];
      if (week.nutrients.length > 0) {
        descList.push(
          'Nutrientes: ' +
            week.nutrients.map((n) => `${n.productName} (${n.appliedDoseMlPerL} ml/L)`).join(', ')
        );
      } else {
        descList.push(week.isFlushWeek ? 'Flush: Solo agua limpia.' : 'Sin fertilizantes activos esta semana.');
      }

      icsContent.push(
        'BEGIN:VEVENT',
        `UID:delplata-week-${week.weekNumber}-${Date.now()}@delplataseeds.com`,
        `DTSTAMP:${new Date().toISOString().replace(/[-:.]/g, '').slice(0, 15)}Z`,
        `DTSTART;VALUE=DATE:${cleanStart}`,
        `DTEND;VALUE=DATE:${cleanEnd}`,
        `SUMMARY:${summary}`,
        `DESCRIPTION:${descList.join('\\n')}`,
        'STATUS:CONFIRMED',
        'END:VEVENT'
      );
    });

    icsContent.push('END:VCALENDAR');
    const blob = new Blob([icsContent.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `DelPlataSeeds_Calendario_${irrigationInputs.nutrientBrand}_${irrigationInputs.substrateType}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] shadow-2xl overflow-hidden print:bg-white print:text-black">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#080C14] border border-zinc-800 flex items-center justify-center text-pink-400 shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-white font-sans print:text-black">
              Calendario semanal · {currentBrand.brandName}
            </h3>
            <p className="text-xs font-sans text-zinc-400 mt-0.5 print:text-gray-600">
              {isHydroponic
                ? 'Sistema hidropónico continuo (dosis en ml/L · total calculado para depósito de 10 L)'
                : 'Tocá cualquier semana para ver el detalle completo de dosis, volumen y EC'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={handlePrint}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#080C14] border border-zinc-700 hover:border-zinc-500 text-zinc-200 text-xs sm:text-sm font-sans font-bold flex items-center gap-1.5 transition-colors touch-manipulation"
          >
            <Printer className="w-4 h-4" />
            <span>PDF / Imprimir</span>
          </button>
          <button
            type="button"
            onClick={handleExportIcs}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#080C14] border border-[#8DDC0B]/50 hover:bg-[#8DDC0B]/10 text-[#8DDC0B] text-xs sm:text-sm font-sans font-bold flex items-center gap-1.5 transition-colors touch-manipulation"
          >
            <Download className="w-4 h-4" />
            <span>Agendar (.ics)</span>
          </button>
        </div>
      </div>

      <div className="divide-y divide-zinc-800/60">
        {weeklyCalendar.map((week) => {
          const isExpanded = expandedWeek === week.weekNumber;
          const isCurrent = irrigationOutputs.currentWeekNumber === week.weekNumber;
          const ecShort =
            ecUnit === 'mS/cm'
              ? `${week.estimatedMixEc} mS`
              : `${convertEcToPpm(week.estimatedMixEc, ecUnit)} ppm`;
          const volumeShort = isHydroponic ? 'Continuo (DWC)' : `${week.litersPerPlant} L/pl`;
          const isFlushLike = week.isFlushWeek || irrigationInputs.weekTarget === 'limpieza';

          return (
            <div
              key={week.weekNumber}
              className={cn(
                'transition-colors',
                isCurrent && 'bg-[#8DDC0B]/5',
                week.isFlushWeek && 'bg-sky-950/20'
              )}
            >
              {/* Header semántico accesible como botón único */}
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => setExpandedWeek(isExpanded ? null : week.weekNumber)}
                className="w-full p-4 flex items-start sm:items-center justify-between gap-3 text-left hover:bg-[#080C14]/50 transition-colors touch-manipulation"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className={cn(
                      'w-8 h-8 rounded-lg text-xs font-mono font-black flex items-center justify-center shrink-0 border mt-0.5',
                      isCurrent
                        ? 'bg-[#8DDC0B] text-black border-[#8DDC0B]'
                        : week.isFlushWeek
                        ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                        : 'bg-[#080C14] text-zinc-300 border-zinc-800'
                    )}
                  >
                    S{week.weekNumber}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-bold text-white font-sans">
                        {week.stageName}
                      </span>
                      {isCurrent && (
                        <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded bg-[#8DDC0B]/20 text-[#8DDC0B] border border-[#8DDC0B]/40">
                          Actual
                        </span>
                      )}
                      {week.isFlushWeek && (
                        <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40">
                          Lavado
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-zinc-400 font-mono">
                      <span>
                        {week.startDate} → {week.endDate}
                      </span>
                      <span className="md:hidden text-zinc-200 font-semibold">
                        {volumeShort} · EC {ecShort}
                      </span>
                    </div>

                    {/* Vista rápida de productos activos por semana */}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {week.nutrients.length > 0 ? (
                        week.nutrients.map((n) => (
                          <span
                            key={n.productId}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#080C14] border border-zinc-800 text-[11px] font-sans text-zinc-200"
                          >
                            <span className="font-semibold">{n.productName}</span>
                            <span className="font-mono text-[#8DDC0B] font-bold">
                              {n.appliedDoseMlPerL} ml/L
                            </span>
                          </span>
                        ))
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-sky-950/40 border border-sky-500/30 text-[11px] font-sans text-sky-300">
                          {isFlushLike ? 'Solo agua limpia (Flush)' : 'Solo agua (sin productos activos esta semana)'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="hidden md:flex items-center gap-5 text-xs font-mono">
                    <div className="text-right">
                      <span className="text-zinc-400 block text-[11px] font-sans">
                        {isHydroponic ? 'Sistema' : 'Volumen'}
                      </span>
                      <span className="text-white font-bold">{volumeShort}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-zinc-400 block text-[11px] font-sans">EC estimada</span>
                      <span className="text-[#8DDC0B] font-bold">{ecShort}</span>
                    </div>
                  </div>

                  <span className="text-zinc-400 p-1">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </span>
                </div>
              </button>

              {/* Detalle expandido */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-2 bg-[#080C14]/80 border-t border-zinc-800/60 space-y-3 text-xs sm:text-sm font-sans">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl bg-[#0D121D] border border-zinc-800 gap-2">
                    <div className="flex items-start sm:items-center gap-2">
                      <Droplet className="w-4 h-4 text-sky-400 shrink-0 mt-0.5 sm:mt-0" />
                      <div>
                        <strong className="text-white font-semibold">Pauta:</strong>{' '}
                        <span className="text-zinc-300">{week.pattern.description}</span>
                      </div>
                    </div>
                    <div className="text-xs font-mono text-zinc-200 shrink-0">
                      {isHydroponic
                        ? 'Recirculación 24/7 · Cambio semanal de depósito'
                        : `Cada ~${week.wateringFrequencyDays} días (${week.wateringsPerWeek} riegos/sem)`}
                    </div>
                  </div>

                  {week.nutrients.length > 0 ? (
                    <div className="overflow-x-auto rounded-xl border border-zinc-800/80">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-zinc-800 bg-[#0D121D] text-xs text-zinc-400 font-sans">
                            <th className="py-2 px-3">Producto ({currentBrand.brandName})</th>
                            <th className="py-2 px-3 text-right">Dosis</th>
                            <th className="py-2 px-3 text-right">
                              {isHydroponic ? 'Total (depósito 10 L)' : `Total (${week.litersTotalBatch} L)`}
                            </th>
                            <th className="py-2 px-3 text-right">EC</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/50 font-mono">
                          {week.nutrients.map((n) => (
                            <tr key={n.productId} className="hover:bg-[#0D121D]/50">
                              <td className="py-2.5 px-3 text-white font-semibold font-sans">
                                {n.productName}
                              </td>
                              <td className="py-2.5 px-3 text-right text-[#8DDC0B] font-bold">
                                {n.appliedDoseMlPerL} ml/L
                              </td>
                              <td className="py-2.5 px-3 text-right text-zinc-300">
                                {n.totalMlPerWatering} ml
                              </td>
                              <td className="py-2.5 px-3 text-right text-pink-300">
                                +
                                {ecUnit === 'mS/cm'
                                  ? `${n.ecContribution} mS`
                                  : `${convertEcToPpm(n.ecContribution, ecUnit)}`}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : isFlushLike ? (
                    <div className="p-3.5 bg-sky-950/25 border border-sky-500/35 rounded-xl text-sky-200 text-xs sm:text-sm leading-relaxed">
                      <strong>Fase de lavado (Flush):</strong> aplicar solo agua limpia declorada (EC &lt; 0.4 mS/cm) para limpiar sales acumuladas.
                    </div>
                  ) : (
                    <div className="p-3.5 bg-pink-950/25 border border-pink-500/35 rounded-xl text-pink-200 text-xs sm:text-sm leading-relaxed">
                      <strong>Sin fertilizantes activos esta semana:</strong> ninguno de los productos seleccionados aplica en la Semana {week.weekNumber}. Regá solo con agua declorada o activá otros productos en Modo Avanzado.
                    </div>
                  )}

                  {week.notes.length > 0 && (
                    <div className="text-xs text-zinc-300 bg-[#0D121D] p-3 rounded-xl border border-zinc-800 space-y-1.5">
                      {week.notes.map((note, nIdx) => (
                        <div key={nIdx} className="flex items-start gap-2">
                          <span className="text-[#8DDC0B] font-bold">•</span>
                          <span>{note}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
