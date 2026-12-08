"use client"

import React, { useState } from 'react';
import { GeneticsMatchResult } from '@/features/tools/types/genetics';
import {
  ExternalLink,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  ShoppingBag,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import { cn } from '@/features/tools/lib/utils';
import { appendStoreUtm } from '@/features/tools/lib/utm';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { useRouter } from 'next/navigation';

interface GeneticsResultsProps {
  results: GeneticsMatchResult[];
  selectedBrand?: string;
  allFiltersDisabled?: boolean;
}

export const GeneticsResults: React.FC<GeneticsResultsProps> = ({
  results,
  allFiltersDisabled = false,
}) => {
  const router = useRouter();
  const { selectStrain, selectedStrainId } = useCultivationStore();
  const [visibleCount, setVisibleCount] = useState<number>(6);

  const filteredResults = results;
  const effectiveVisibleCount = allFiltersDisabled ? filteredResults.length : visibleCount;

  const topMatch = filteredResults[0];
  const isFallbackTriggered = !topMatch || topMatch.totalScore < 40;

  const handleApplyToYield = (result: GeneticsMatchResult) => {
    selectStrain({
      id: result.strain.id,
      seedType: result.strain.seedType,
      dominantSpecies: result.strain.dominantSpecies,
      floweringWeeks: result.strain.floweringWeeks,
      baseYieldGramsM2: result.strain.baseYieldGramsM2,
      feedingSensitivity: result.strain.feedingSensitivity,
    });
    router.push('/calculadora/rendimiento');
  };

  return (
    <div className="space-y-5">
      {/* Fallback si el score es menor a 40% */}
      {isFallbackTriggered && (
        <div className="border border-pink-500/40 bg-[#0E1522] p-4 sm:p-5 rounded-2xl text-left">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-pink-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5 text-sm font-sans">
              <h4 className="font-bold text-white">
                No encontramos una genética con compatibilidad mayor al 40%
              </h4>
              <p className="text-zinc-300 leading-relaxed">
                Tus filtros son muy específicos. Probá flexibilizar la floración, la altura o deshabilitar algún filtro para ver más opciones.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Grid de Variedades Recomendadas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredResults.slice(0, effectiveVisibleCount).map((res, index) => {
          const { strain, totalScore, breakdown, matchTags } = res;
          const isSelected = selectedStrainId === strain.id;

          return (
            <div
              key={strain.id}
              className={cn(
                'rounded-xl border bg-[#0D121D] p-4 sm:p-5 transition-all duration-200 flex flex-col justify-between space-y-4 shadow-xl',
                isSelected
                  ? 'border-[#8DDC0B] ring-1 ring-[#8DDC0B]/50'
                  : index === 0
                  ? 'border-[#8DDC0B]/60 bg-[#0E1522]'
                  : 'border-zinc-800/80 hover:border-zinc-700'
              )}
            >
              {/* Header limpio sin botones aplastando el título */}
              <div className="flex items-start gap-3">
                <div className="w-16 h-16 rounded-xl bg-[#0C0C0E] border border-zinc-800 overflow-hidden shrink-0 relative flex items-center justify-center">
                  {strain.imageUrl ? (
                    <img
                      src={strain.imageUrl}
                      alt={strain.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <span className="font-mono text-xs text-zinc-400 font-bold">DPS</span>
                  )}
                  <span className="absolute bottom-0 right-0 bg-black/85 text-[10px] font-mono font-bold px-1.5 py-0.5 text-zinc-200 rounded-tl">
                    #{index + 1}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base sm:text-lg font-extrabold text-white tracking-tight leading-snug">
                      {strain.name}
                    </h3>
                    <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-[#8DDC0B]/15 text-[#8DDC0B] border border-[#8DDC0B]/35 font-bold shrink-0">
                      {totalScore}% {index === 0 ? '· Top #1' : ''}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    {strain.brand && (
                      <span className="text-xs font-sans px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-200 font-semibold border border-zinc-700">
                        {strain.brand}
                      </span>
                    )}
                    <span className="text-xs font-sans text-zinc-300 capitalize">
                      {strain.dominantSpecies} ({strain.indicaPercent}% Índica / {strain.sativaPercent}% Sativa) · {strain.seedType}
                    </span>
                  </div>
                </div>
              </div>

              {/* Resumen */}
              <p className="text-xs sm:text-sm text-zinc-300 font-sans leading-relaxed line-clamp-2">
                {strain.tagline || strain.description}
              </p>

              {/* 4 Métricas Clave (2x2 en mobile, 4 columnas en sm+) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-[#080C14] p-3 rounded-xl border border-zinc-800/80 text-left">
                <div>
                  <span className="block text-[11px] font-sans text-zinc-400 font-semibold">
                    Potencia
                  </span>
                  <span className="block text-sm sm:text-base font-extrabold text-white font-mono">
                    {strain.thcPercentage}% <span className="text-xs text-zinc-400 font-normal">THC</span>
                  </span>
                  <span className="block text-xs text-zinc-400 font-mono">
                    CBD: {strain.cbdPercentage}%
                  </span>
                </div>

                <div>
                  <span className="block text-[11px] font-sans text-zinc-400 font-semibold">
                    Floración
                  </span>
                  <span className="block text-sm sm:text-base font-extrabold text-white font-mono">
                    {strain.floweringWeeks} <span className="text-xs text-zinc-400 font-normal">sem</span>
                  </span>
                  <span className="block text-xs text-[#8DDC0B] font-mono">
                    Ciclo: {strain.totalCycleWeeks} sem
                  </span>
                </div>

                <div>
                  <span className="block text-[11px] font-sans text-zinc-400 font-semibold">
                    Rendimiento
                  </span>
                  <span className="block text-sm sm:text-base font-extrabold text-[#8DDC0B] font-mono">
                    ~{strain.baseYieldGramsM2} <span className="text-xs text-zinc-400 font-normal">g/m²</span>
                  </span>
                  <span className="block text-xs text-zinc-400 font-sans">
                    Indoor ref.
                  </span>
                </div>

                <div>
                  <span className="block text-[11px] font-sans text-zinc-400 font-semibold">
                    Altura aprox.
                  </span>
                  <span className="block text-sm sm:text-base font-extrabold text-white font-mono">
                    {strain.heightCmIndoor} <span className="text-xs text-zinc-400 font-normal">cm</span>
                  </span>
                  <span className="block text-xs text-zinc-400 font-sans">
                    En indoor
                  </span>
                </div>
              </div>

              {/* Match Tags */}
              {matchTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {matchTags.slice(0, 4).map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      className={cn(
                        'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-sans border',
                        tag.positive
                          ? 'bg-[#8DDC0B]/10 text-[#8DDC0B] border-[#8DDC0B]/25 font-semibold'
                          : 'bg-red-950/40 text-red-300 border-red-600/60 font-semibold'
                      )}
                    >
                      {tag.positive ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#8DDC0B] shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      )}
                      {tag.text}
                    </span>
                  ))}
                </div>
              )}

              {/* Desglose de Compatibilidad legible */}
              <div className="space-y-2 pt-2 border-t border-zinc-800/60">
                <div className="flex items-center justify-between text-xs font-sans">
                  <span className="text-zinc-400 font-semibold">
                    Compatibilidad detallada
                  </span>
                  <span className="text-[#8DDC0B] font-mono font-bold">
                    {totalScore}% total
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-sans">
                  {[
                    { label: 'Efecto', val: breakdown.effectMatchScore },
                    { label: 'Espacio', val: breakdown.conditionsMatchScore },
                    { label: 'THC/CBD', val: breakdown.cannabinoidMatchScore },
                    { label: 'Tiempo', val: breakdown.timeDifficultyMatchScore },
                    { label: 'Terpenos', val: breakdown.terpenesMatchScore },
                  ].map((item) => (
                    <div key={item.label} className="bg-[#080C14] px-2.5 py-1.5 rounded-lg border border-zinc-800/70">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] text-zinc-400">{item.label}</span>
                        <span className="text-white font-mono font-bold">{item.val}%</span>
                      </div>
                      <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden mt-1">
                        <div className="h-full bg-[#8DDC0B]" style={{ width: `${Math.min(100, item.val)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Aromas y Botones de Acción (Ancho cómodo en mobile) */}
              <div className="space-y-3 pt-2 border-t border-zinc-800/60">
                <div className="text-xs font-sans text-zinc-300 leading-relaxed">
                  <span className="text-zinc-400 font-semibold">Aromas y terpenos: </span>
                  <span className="capitalize">{strain.aromas.join(', ')}</span>
                  {' · '}
                  <span className="capitalize text-zinc-400">{strain.terpenes.join(', ')}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleApplyToYield(res)}
                    className="min-h-[44px] bg-[#8DDC0B] hover:bg-[#9BE822] text-black font-sans font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-[0.98] touch-manipulation"
                  >
                    <span>Usar en Rendimiento</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </button>

                  <a
                    href={appendStoreUtm(strain.wooCommerceUrl, 'selector_card')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EB5183] hover:bg-[#f26493] active:scale-[0.98] text-xs sm:text-sm font-sans font-extrabold text-white shadow-md transition-all touch-manipulation"
                  >
                    <ShoppingBag className="w-4 h-4 text-white shrink-0" />
                    <span>Ver en la tienda</span>
                    <ExternalLink className="w-3.5 h-3.5 text-white/90 shrink-0" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Botones Ver Más / Ver Todas */}
      {filteredResults.length > effectiveVisibleCount && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 12)}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#0E1522] hover:bg-zinc-800 border border-zinc-700 text-sm font-sans text-white font-bold transition-all shadow-md touch-manipulation"
          >
            Ver más variedades ({filteredResults.length - effectiveVisibleCount} restantes)
          </button>
          <button
            type="button"
            onClick={() => setVisibleCount(filteredResults.length)}
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#080C14] hover:bg-zinc-800 border border-[#8DDC0B]/40 text-sm font-sans text-[#8DDC0B] font-bold transition-all shadow-md touch-manipulation"
          >
            Mostrar todas ({filteredResults.length})
          </button>
        </div>
      )}

      {/* Banner Inferior */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#0E1522] via-[#09101A] to-[#0C0C0E] border border-[#8DDC0B]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#8DDC0B]/20 border border-[#8DDC0B]/40 flex items-center justify-center text-[#8DDC0B] shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="text-sm sm:text-base font-extrabold text-white font-sans block">
              Calculá el rendimiento de tu variedad elegida
            </span>
            <p className="text-xs sm:text-sm text-zinc-300 font-sans mt-1 leading-relaxed max-w-2xl">
              Al tocar &quot;Usar en Rendimiento&quot;, cargamos automáticamente sus semanas de floración, predominancia y potencial productivo en la calculadora.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (filteredResults[0]) {
              handleApplyToYield(filteredResults[0]);
            } else {
              router.push('/calculadora/rendimiento');
            }
          }}
          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8DDC0B] hover:bg-[#9BE822] text-black font-extrabold text-sm font-sans transition-all shrink-0 shadow-md active:scale-[0.98]"
        >
          <span>Abrir calculadora</span>
          <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
};
