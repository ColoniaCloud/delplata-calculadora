"use client"

import React, { useState, useEffect, useMemo, useDeferredValue } from 'react';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { GeneticsInputs, GeneticsRecommendation, UserGoal, UserUsage, EffectTag, TerpeneTag, AromaTag } from '@/features/tools/types/genetics';
import { GrowEnvironment, CultivatorLevel, SeedType } from '@/features/tools/types/agronomy';
import { GeneticsResults } from '@/features/tools/components/calculators/genetica/GeneticsResults';
import { TerpeneRadarChart } from '@/features/tools/components/calculators/genetica/TerpeneRadarChart';
import { MobileLiveResultBar } from '@/features/tools/components/common/MobileLiveResultBar';
import { TouchNumberInput } from '@/features/tools/components/common/TouchNumberInput';
import { SaveCalculationModal } from '@/features/tools/components/common/SaveCalculationModal';
import { shareOrCopySummary } from '@/features/tools/lib/share-summary';
import { withBasePath } from '@/features/tools/lib/base-path';
import { appendStoreUtm } from '@/features/tools/lib/utm';
import {
  RotateCcw,
  Search,
  CheckCircle2,
  Moon,
  HeartPulse,
  Zap,
  Layers,
  Scale,
  Download,
  Check,
  Sparkles,
  X,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Compass,
  Share2,
  Bookmark,
} from 'lucide-react';
import { cn } from '@/features/tools/lib/utils';

export default function SelectorGeneticaPage() {
  const { uiMode, setUiMode } = useCultivationStore();

  const [inputs, setInputs] = useState<GeneticsInputs>({
    goal: 'relax',
    usage: 'recreativo',
    environment: 'indoor',
    experience: 'intermedio',
    effects: ['relajante', 'somnifero'],
    terpenes: ['mirceno', 'cariofileno', 'linalool'],
    aromas: ['terroso'],
    targetThc: 22,
    targetCbd: 1.0,
    maxHeightCm: 120,
    maxAvailableWeeks: 9,
    seedTypePreference: 'feminizada',
    sativaRatio: 20,
  });

  const [selectedBrand, setSelectedBrand] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [simpleEffect, setSimpleEffect] = useState<string>('relajarme');
  const [simplePriority, setSimplePriority] = useState<string>('sin_prioridad');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);
  const [shareState, setShareState] = useState<'idle' | 'copied'>('idle');
  const [showSaveModal, setShowSaveModal] = useState<boolean>(false);

  const applySimpleFilters = (effectId: string, priorityId: string) => {
    setSimpleEffect(effectId);
    setSimplePriority(priorityId);

    const effectMap: Record<string, { goal: UserGoal | null; usage: UserUsage | null; effects: EffectTag[] }> = {
      relajarme: { goal: 'relax', usage: 'recreativo', effects: ['relajante', 'ansiolitico'] },
      dormir: { goal: 'relax', usage: 'recreativo', effects: ['somnifero', 'relajante'] },
      activarme: { goal: 'euforia', usage: 'recreativo', effects: ['energizante', 'euforico'] },
      equilibrada: { goal: 'equilibrio', usage: 'ambos', effects: ['relajante', 'euforico', 'social'] },
      creatividad: { goal: 'euforia', usage: 'recreativo', effects: ['creativo', 'euforico'] },
      sin_preferencia: { goal: null, usage: null, effects: [] },
    };

    const chosenEffect = effectMap[effectId] || effectMap.sin_preferencia;

    const nextInputs: GeneticsInputs = {
      goal: chosenEffect!.goal,
      usage: chosenEffect!.usage,
      effects: chosenEffect!.effects,
      environment: priorityId === 'espacio_reducido' ? 'indoor' : null,
      experience: null,
      terpenes: [],
      aromas: [],
      targetThc: priorityId === 'potente' ? 27 : null,
      targetCbd: null,
      maxHeightCm: priorityId === 'espacio_reducido' ? 95 : null,
      maxAvailableWeeks: priorityId === 'rapida' ? 8 : null,
      seedTypePreference: 'indiferente',
      sativaRatio: null,
      expectedYield: priorityId === 'rendimiento' ? 'maximo' : 'indiferente',
    };

    setInputs(nextInputs);
  };

  const handleChange = (partial: Partial<GeneticsInputs>) => {
    setInputs((prev) => ({ ...prev, ...partial }));
  };

  const handleGoalSelect = (goalId: UserGoal) => {
    const goalPresets: Record<UserGoal, {
      effects: EffectTag[];
      terpenes: TerpeneTag[];
      aromas: AromaTag[];
      targetThc: number;
      targetCbd: number;
      usage: UserUsage;
      sativaRatio: number;
    }> = {
      relax: {
        effects: ['relajante', 'somnifero'],
        terpenes: ['mirceno', 'cariofileno', 'linalool'],
        aromas: ['terroso'],
        targetThc: 22,
        targetCbd: 1.0,
        usage: 'recreativo',
        sativaRatio: 20,
      },
      medicinal: {
        effects: ['analgesico', 'ansiolitico', 'relajante'],
        terpenes: ['mirceno', 'cariofileno', 'pineno'],
        aromas: ['floral', 'citrico'],
        targetThc: 1.0,
        targetCbd: 16.0,
        usage: 'medicinal',
        sativaRatio: 50,
      },
      euforia: {
        effects: ['euforico', 'energizante', 'creativo'],
        terpenes: ['limoneno', 'pineno', 'terpinoleno'],
        aromas: ['citrico', 'frutal'],
        targetThc: 24,
        targetCbd: 0.5,
        usage: 'recreativo',
        sativaRatio: 80,
      },
      produccion: {
        effects: ['euforico', 'relajante'],
        terpenes: ['mirceno', 'limoneno', 'cariofileno'],
        aromas: ['frutal', 'dulce'],
        targetThc: 23,
        targetCbd: 1.0,
        usage: 'recreativo',
        sativaRatio: 45,
      },
      equilibrio: {
        effects: ['creativo', 'relajante', 'social'],
        terpenes: ['limoneno', 'cariofileno', 'linalool'],
        aromas: ['dulce', 'citrico'],
        targetThc: 18,
        targetCbd: 3.0,
        usage: 'ambos',
        sativaRatio: 50,
      },
    };

    const preset = goalPresets[goalId];
    setInputs((prev) => {
      if (prev.goal === goalId) {
        return { ...prev, goal: null };
      }
      return {
        ...prev,
        goal: goalId,
        effects: preset.effects,
        terpenes: preset.terpenes,
        aromas: preset.aromas,
        targetThc: preset.targetThc,
        targetCbd: preset.targetCbd,
        usage: preset.usage,
        sativaRatio: preset.sativaRatio,
      };
    });
  };

  const handleDisableAllFilters = () => {
    setUiMode('simple');
    setSimpleEffect('sin_preferencia');
    setSimplePriority('sin_prioridad');
    setInputs({
      goal: null,
      usage: null,
      environment: null,
      experience: null,
      effects: [],
      terpenes: [],
      aromas: [],
      targetThc: null,
      targetCbd: null,
      maxHeightCm: null,
      maxAvailableWeeks: null,
      seedTypePreference: 'indiferente',
      sativaRatio: null,
      expectedYield: 'indiferente',
    });
    setSelectedBrand('todos');
    setSearchQuery('');
  };

  const handleReset = () => {
    setSimpleEffect('relajarme');
    setSimplePriority('sin_prioridad');
    setInputs({
      goal: 'relax',
      usage: 'recreativo',
      environment: 'indoor',
      experience: 'intermedio',
      effects: ['relajante', 'somnifero'],
      terpenes: ['mirceno', 'cariofileno', 'linalool'],
      aromas: ['terroso'],
      targetThc: 22,
      targetCbd: 1.0,
      maxHeightCm: 120,
      maxAvailableWeeks: 9,
      seedTypePreference: 'feminizada',
      sativaRatio: 20,
      expectedYield: 'indiferente',
    });
    setSelectedBrand('todos');
    setSearchQuery('');
  };

  const allFiltersDisabled =
    uiMode === 'simple'
      ? simpleEffect === 'sin_preferencia' && simplePriority === 'sin_prioridad'
      : !inputs.goal &&
        !inputs.usage &&
        !inputs.environment &&
        !inputs.experience &&
        (!inputs.effects || inputs.effects.length === 0) &&
        (!inputs.terpenes || inputs.terpenes.length === 0) &&
        (!inputs.aromas || inputs.aromas.length === 0) &&
        inputs.targetThc == null &&
        inputs.targetCbd == null &&
        inputs.maxHeightCm == null &&
        inputs.maxAvailableWeeks == null &&
        (!inputs.seedTypePreference || inputs.seedTypePreference === 'indiferente') &&
        inputs.sativaRatio == null &&
        (!inputs.expectedYield || inputs.expectedYield === 'indiferente');

  // Bancos de semillas oficiales en Del Plata Seeds
  const brands = [
    { id: 'todos', label: 'TODOS' },
    { id: 'del plata', label: 'DEL PLATA SEEDS' },
    { id: 'bsf', label: 'BSF SEEDS' },
    { id: 'barney', label: "BARNEY'S FARM" },
    { id: 'sweet seeds', label: 'SWEET SEEDS' },
    { id: 'dutch passion', label: 'DUTCH PASSION' },
    { id: 'r-kiem', label: 'R-KIEM SEEDS' },
    { id: 'delicious', label: 'DELICIOUS SEEDS' },
    { id: 'green house', label: 'GREEN HOUSE' },
    { id: 'silver river', label: 'SILVER RIVER' },
  ];

  // Las 5 Metas principales
  const goals: { id: UserGoal; title: string; desc: string; icon: any }[] = [
    {
      id: 'relax',
      title: 'RELAJACIÓN Y DESCANSO',
      desc: 'Para quienes buscan relajarse y descansar.',
      icon: Moon,
    },
    {
      id: 'medicinal',
      title: 'USO MEDICINAL / CBD',
      desc: 'Para quienes buscan variedades con un perfil orientado al uso medicinal.',
      icon: HeartPulse,
    },
    {
      id: 'euforia',
      title: 'ENERGÍA Y BUEN ÁNIMO',
      desc: 'Para quienes buscan una experiencia más activa y creativa.',
      icon: Zap,
    },
    {
      id: 'produccion',
      title: 'MAYOR PRODUCCIÓN',
      desc: 'Para quienes priorizan el rendimiento del cultivo.',
      icon: Layers,
    },
    {
      id: 'equilibrio',
      title: 'EXPERIENCIA EQUILIBRADA',
      desc: 'Para quienes buscan un equilibrio en la experiencia.',
      icon: Scale,
    },
  ];

  // Matices quimiotípicos adicionales
  const effectOptions: { id: EffectTag; label: string }[] = [
    { id: 'relajante', label: 'Relajante' },
    { id: 'energizante', label: 'Energizante' },
    { id: 'creativo', label: 'Creativo' },
    { id: 'analgesico', label: 'Alivio del dolor' },
    { id: 'ansiolitico', label: 'Reducción de la ansiedad' },
    { id: 'somnifero', label: 'Descanso' },
    { id: 'euforico', label: 'Buen ánimo' },
    { id: 'social', label: 'Social' },
  ];

  // Terpenos destacados
  const terpeneList: { id: TerpeneTag; label: string; sub: string }[] = [
    { id: 'mirceno', label: 'Mirceno', sub: 'Aroma terroso' },
    { id: 'limoneno', label: 'Limoneno', sub: 'Aroma cítrico' },
    { id: 'cariofileno', label: 'Cariofileno', sub: 'Aroma a pimienta' },
    { id: 'linalool', label: 'Linalool', sub: 'Aroma a lavanda' },
    { id: 'pineno', label: 'Pineno', sub: 'Aroma a pino' },
    { id: 'terpinoleno', label: 'Terpinoleno', sub: 'Aroma herbal' },
  ];

  // Aromas
  const aromaList: { id: AromaTag; label: string }[] = [
    { id: 'citrico', label: 'Cítrico' },
    { id: 'frutal', label: 'Frutal' },
    { id: 'diesel', label: 'Diésel / gas' },
    { id: 'terroso', label: 'Terroso' },
    { id: 'dulce', label: 'Dulce' },
    { id: 'pino', label: 'Pino / bosque' },
    { id: 'floral', label: 'Floral' },
  ];

  const toggleEffect = (effect: EffectTag) => {
    const current = inputs.effects || [];
    const updated = current.includes(effect)
      ? current.filter((e) => e !== effect)
      : [...current, effect];
    handleChange({ effects: updated });
  };

  const toggleTerpene = (terpene: TerpeneTag) => {
    const current = inputs.terpenes || [];
    const updated = current.includes(terpene)
      ? current.filter((t) => t !== terpene)
      : [...current, terpene];
    handleChange({ terpenes: updated });
  };

  const toggleAroma = (aroma: AromaTag) => {
    const current = inputs.aromas || [];
    const updated = current.includes(aroma)
      ? current.filter((a) => a !== aroma)
      : [...current, aroma];
    handleChange({ aromas: updated });
  };

  // Valores diferidos (React 18 Concurrent UI) para que los sliders y el buscador respondan a 60 FPS sin bloquear el hilo principal
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const deferredInputs = useDeferredValue(inputs);
  const deferredBrand = useDeferredValue(selectedBrand);
  const [finalResults, setFinalResults] = useState<GeneticsRecommendation[]>([]);

  const effectiveInputs = useMemo<GeneticsInputs>(() => {
    if (uiMode === 'simple') {
      const effectMap: Record<string, { goal: UserGoal | null; usage: UserUsage | null; effects: EffectTag[] }> = {
        relajarme: { goal: 'relax', usage: 'recreativo', effects: ['relajante', 'ansiolitico'] },
        dormir: { goal: 'relax', usage: 'recreativo', effects: ['somnifero', 'relajante'] },
        activarme: { goal: 'euforia', usage: 'recreativo', effects: ['energizante', 'euforico'] },
        equilibrada: { goal: 'equilibrio', usage: 'ambos', effects: ['relajante', 'euforico', 'social'] },
        creatividad: { goal: 'euforia', usage: 'recreativo', effects: ['creativo', 'euforico'] },
        sin_preferencia: { goal: null, usage: null, effects: [] },
      };
      const chosenEffect = effectMap[simpleEffect] || effectMap.sin_preferencia;
      return {
        goal: chosenEffect!.goal,
        usage: chosenEffect!.usage,
        effects: chosenEffect!.effects,
        environment: simplePriority === 'espacio_reducido' ? 'indoor' : null,
        experience: null,
        terpenes: [],
        aromas: [],
        targetThc: simplePriority === 'potente' ? 27 : null,
        targetCbd: null,
        maxHeightCm: simplePriority === 'espacio_reducido' ? 95 : null,
        maxAvailableWeeks: simplePriority === 'rapida' ? 8 : null,
        seedTypePreference: 'indiferente',
        sativaRatio: null,
        expectedYield: simplePriority === 'rendimiento' ? 'maximo' : 'indiferente',
      };
    }
    return deferredInputs;
  }, [uiMode, simpleEffect, simplePriority, deferredInputs]);

  useEffect(() => {
    const controller = new AbortController();
    const delayMs = finalResults.length === 0 ? 0 : 150;
    const timer = setTimeout(() => {
      fetch(withBasePath('/api/calculate'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-delplata-client': 'v4.2',
        },
        body: JSON.stringify({
          action: 'scoreGenetics',
          inputs: effectiveInputs,
          searchQuery: deferredSearchQuery,
          selectedBrand: deferredBrand,
        }),
        signal: controller.signal,
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && Array.isArray(data.results)) {
            setFinalResults(data.results);
          }
        })
        .catch(() => {});
    }, delayMs);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [effectiveInputs, deferredSearchQuery, deferredBrand]);

  const topMatchesCount = finalResults.filter((r) => r.totalScore >= 80).length;

  const activeAdvancedFiltersCount = [
    Boolean(inputs.goal),
    Boolean(inputs.usage),
    Boolean(inputs.environment),
    Boolean(inputs.experience),
    (inputs.effects || []).length > 0,
    (inputs.terpenes || []).length > 0,
    (inputs.aromas || []).length > 0,
    inputs.targetThc != null,
    inputs.targetCbd != null,
    inputs.maxHeightCm != null,
    inputs.maxAvailableWeeks != null,
    Boolean(inputs.seedTypePreference && inputs.seedTypePreference !== 'indiferente'),
    inputs.sativaRatio != null,
  ].filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* 1. Header compacto */}
      <div className="space-y-3 pb-2 border-b border-zinc-800/70">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#8DDC0B]/15 border border-[#8DDC0B]/30 flex items-center justify-center text-[#8DDC0B] shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-2xl font-black text-white tracking-tight">
                Selector de Genéticas
              </h1>
              <span className="text-xs font-sans font-semibold px-2 py-0.5 rounded-md bg-[#8DDC0B]/15 text-[#8DDC0B] border border-[#8DDC0B]/30">
                {uiMode === 'advanced' ? 'Modo Avanzado' : 'Modo Simple'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-300 mt-0.5 leading-snug">
              Compará +250 variedades según efecto, THC, CBD, aromas y tu espacio de cultivo.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDisableAllFilters}
            className={cn(
              'min-h-[40px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-sans font-semibold border transition-all touch-manipulation',
              allFiltersDisabled
                ? 'bg-[#8DDC0B]/15 border-[#8DDC0B] text-[#8DDC0B]'
                : 'bg-[#0E1522] hover:bg-zinc-800 border-zinc-700 text-zinc-200'
            )}
          >
            <span>{allFiltersDisabled ? 'Viendo las +250 genéticas' : 'Ver todas (sin filtros)'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="min-h-[40px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-sans font-semibold bg-[#0E1522] hover:bg-zinc-800 border border-zinc-700 text-zinc-200 transition-all touch-manipulation"
          >
            <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
            <span>Restaurar</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const top10 = finalResults.slice(0, 10);
              const lines = [
                '==========================================================',
                'DEL PLATA SEEDS — REPORTE DE VARIEDADES RECOMENDADAS',
                `Fecha: ${new Date().toLocaleDateString('es-AR')}`,
                '==========================================================',
                '',
                ...top10.map((r, idx) => {
                  const baseUrl =
                    r.strain.wooCommerceUrl ||
                    (r.strain.slug
                      ? `https://delplataseeds.com/producto/${r.strain.slug}/`
                      : 'https://delplataseeds.com');
                  const productUrl = appendStoreUtm(baseUrl, 'top10_txt');
                  return (
                    `${idx + 1}. ${r.strain.name} (${r.strain.brand || 'Del Plata Seeds'}) — Compatibilidad: ${r.totalScore}%\n` +
                    `   • Tipo: ${r.strain.seedType.toUpperCase()} | Dominancia: ${r.strain.dominantSpecies.toUpperCase()}\n` +
                    `   • THC: ${r.strain.thcPercentage}% | CBD: ${r.strain.cbdPercentage}% | Floración: ${r.strain.floweringWeeks} sem.\n` +
                    `   • Rendimiento est.: ${r.strain.baseYieldGramsM2} g/m²\n` +
                    `   • Ver en la tienda: ${productUrl}\n`
                  );
                }),
              ];
              const now = new Date();
              const day = String(now.getDate()).padStart(2, '0');
              const month = String(now.getMonth() + 1).padStart(2, '0');
              const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${day}-${month}-delplata-recomendacion-geneticas.txt`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="min-h-[40px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-sans font-semibold bg-[#0E1522] hover:bg-zinc-800 border border-zinc-700 text-zinc-200 transition-all touch-manipulation"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" />
            <span>Exportar Top 10</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              const top10 = finalResults.slice(0, 10);
              const lines = [
                'Del Plata Seeds — Top 10 Variedades Recomendadas',
                '',
                ...top10.map((r, idx) => {
                  const baseUrl =
                    r.strain.wooCommerceUrl ||
                    (r.strain.slug
                      ? `https://delplataseeds.com/producto/${r.strain.slug}/`
                      : 'https://delplataseeds.com');
                  const productUrl = appendStoreUtm(baseUrl, 'top10_share');
                  return (
                    `${idx + 1}. ${r.strain.name} (${r.totalScore}% match) — THC ${r.strain.thcPercentage}% | CBD ${r.strain.cbdPercentage}% | ${r.strain.floweringWeeks} sem.\n` +
                    `   ${productUrl}`
                  );
                }),
              ];
              const res = await shareOrCopySummary(
                'Top 10 Genéticas Recomendadas — Del Plata Seeds',
                lines.join('\n')
              );
              if (res === 'copied') {
                setShareState('copied');
                setTimeout(() => setShareState('idle'), 2500);
              }
            }}
            className="min-h-[40px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-sans font-semibold bg-[#062413] hover:bg-[#083019] border border-[#8DDC0B]/45 text-[#8DDC0B] transition-all touch-manipulation active:scale-95"
          >
            {shareState === 'copied' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>¡Copiado!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>Compartir Top 10</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowSaveModal(true)}
            className="min-h-[40px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-sans font-semibold bg-[#0E1522] hover:bg-zinc-800 border border-zinc-700 text-zinc-200 transition-all touch-manipulation active:scale-95"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#8DDC0B]" />
            <span>Guardar</span>
          </button>

          <div className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#8DDC0B] text-black font-sans font-extrabold text-xs sm:text-sm flex items-center gap-1.5 shadow-md">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              {allFiltersDisabled
                ? `${finalResults.length} variedades`
                : `${topMatchesCount} destacadas`}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Barra de Búsqueda destacada (16px sin zoom en iOS + botón limpiar) y Filtro Horizontal de Bancos */}
      <div className="rounded-2xl bg-gradient-to-b from-[#111928] to-[#0B101B] border border-[#8DDC0B]/35 p-3.5 sm:p-4 shadow-[0_0_28px_rgba(132,204,22,0.08)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="genetics-search-input"
            className="text-xs font-sans font-bold text-[#8DDC0B] flex items-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span>Buscar por nombre o banco</span>
          </label>
          {searchQuery && (
            <span className="text-[11px] font-sans text-zinc-400">
              {finalResults.length} resultado{finalResults.length === 1 ? '' : 's'}
            </span>
          )}
        </div>

        <div className="relative w-full">
          <Search className="w-4 h-4 text-[#8DDC0B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="genetics-search-input"
            type="search"
            aria-label="Buscar variedad por nombre o banco"
            value={searchQuery}
            onChange={(e) => {
              const val = e.target.value;
              setSearchQuery(val);
              if (val.trim().length > 0 && uiMode !== 'simple') {
                setUiMode('simple');
              }
            }}
            placeholder="Buscá por nombre o banco (ej: Gorilla, Zkittlez...)"
            className="w-full min-h-[48px] bg-[#0C0C0E] border border-[#8DDC0B]/40 rounded-xl pl-10 pr-11 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#8DDC0B] focus:ring-2 focus:ring-[#8DDC0B]/25 font-sans shadow-inner transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={() => setSearchQuery('')}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-zinc-300 hover:text-white hover:bg-zinc-800"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-sans">
          <span className="text-xs font-semibold text-zinc-400 shrink-0">
            Banco:
          </span>
          {brands.map((b) => {
            const isSelected = selectedBrand === b.id;
            return (
              <button
                key={b.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedBrand(b.id)}
                className={cn(
                  'min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 border touch-manipulation',
                  isSelected
                    ? 'bg-[#8DDC0B] text-black border-[#8DDC0B]'
                    : 'bg-[#0D121D] text-zinc-200 border-zinc-800 hover:border-zinc-600'
                )}
              >
                {b.label}
              </button>
            );
          })}
        </div>
      </div>

      {uiMode === 'simple' ? (
        <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-6 space-y-5">
          {/* 1. ¿Qué efecto buscás? */}
          <div className="space-y-3">
            <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
              <span className="w-2.5 h-2.5 rounded-full bg-[#8DDC0B]" />
              1. ¿Qué efecto buscás?
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {[
                { id: 'relajarme', label: 'Relajarme' },
                { id: 'dormir', label: 'Dormir mejor' },
                { id: 'activarme', label: 'Activarme' },
                { id: 'equilibrada', label: 'Equilibrada' },
                { id: 'creatividad', label: 'Creatividad' },
                { id: 'sin_preferencia', label: 'Sin preferencia' },
              ].map((opt) => {
                const isSelected = simpleEffect === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      applySimpleFilters(
                        isSelected && opt.id !== 'sin_preferencia' ? 'sin_preferencia' : opt.id,
                        simplePriority
                      )
                    }
                    className={cn(
                      'px-3 py-3 rounded-xl border text-xs sm:text-sm font-sans font-bold transition-all text-center flex items-center justify-center min-h-[52px] touch-manipulation active:scale-[0.98]',
                      isSelected
                        ? 'bg-[#8DDC0B]/18 border-[#8DDC0B] text-[#8DDC0B] ring-1 ring-[#8DDC0B]/45 shadow-sm'
                        : 'bg-[#080C14] border-zinc-800 text-zinc-200 hover:border-zinc-600'
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. ¿Qué es más importante para vos? */}
          <div className="space-y-3 pt-4 border-t border-zinc-800/70">
            <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
              <span className="w-2.5 h-2.5 rounded-full bg-[#8DDC0B]" />
              2. ¿Qué es más importante para vos?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              {[
                { id: 'rapida', label: 'Que sea rápida' },
                { id: 'rendimiento', label: 'Buen rendimiento' },
                { id: 'potente', label: 'Que sea potente' },
                { id: 'espacio_reducido', label: 'Espacios reducidos' },
                { id: 'sin_prioridad', label: 'Sin prioridad' },
              ].map((opt) => {
                const isSelected = simplePriority === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      applySimpleFilters(
                        simpleEffect,
                        isSelected && opt.id !== 'sin_prioridad' ? 'sin_prioridad' : opt.id
                      )
                    }
                    className={cn(
                      'px-3 py-3 rounded-xl border text-xs sm:text-sm font-sans font-bold transition-all text-center flex items-center justify-center min-h-[52px] touch-manipulation active:scale-[0.98]',
                      isSelected
                        ? 'bg-[#8DDC0B]/18 border-[#8DDC0B] text-[#8DDC0B] ring-1 ring-[#8DDC0B]/45 shadow-sm'
                        : 'bg-[#080C14] border-zinc-800 text-zinc-200 hover:border-zinc-600'
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Botón colapsable de filtros avanzados en mobile para llegar rápido a los resultados */}
          <button
            type="button"
            aria-expanded={mobileFiltersOpen}
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="lg:hidden w-full min-h-[50px] px-4 py-3 rounded-xl bg-[#0D121D] border border-zinc-700 text-white font-sans font-bold text-sm flex items-center justify-between gap-2 touch-manipulation"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#8DDC0B]" />
              <span>Filtros avanzados ({activeAdvancedFiltersCount} activos)</span>
            </span>
            <span className="flex items-center gap-1 text-xs text-[#8DDC0B]">
              <span>{mobileFiltersOpen ? 'Ocultar' : 'Abrir filtros'}</span>
              {mobileFiltersOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </span>
          </button>

          {/* Panel de Filtros en 2 Columnas (siempre visible en lg+, plegable en mobile) */}
          <div className={cn('grid-cols-1 lg:grid-cols-12 gap-5', mobileFiltersOpen ? 'grid' : 'hidden lg:grid')}>
        {/* Columna Izquierda (7 de 12 columnas ~60%) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Bloque 01: Experiencia / Efecto Objetivo */}
          <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
                <span className={cn("w-2 h-2 rounded-full", inputs.goal ? "bg-[#8DDC0B]" : "bg-zinc-600")} />
                01. ¿QUÉ BUSCÁS EN TU VARIEDAD?
              </h3>
              <button
                type="button"
                onClick={() => handleChange({ goal: inputs.goal ? null : 'relax' })}
                className={cn(
                  "text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold border transition-all",
                  inputs.goal
                    ? "bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/40 hover:bg-zinc-800 hover:text-zinc-300"
                    : "bg-zinc-900 text-zinc-500 border-zinc-800 hover:text-white"
                )}
              >
                {inputs.goal ? '✓ FILTRO ACTIVO (DESHABILITAR)' : 'FILTRO DESHABILITADO (ACTIVAR)'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              {goals.map((g) => {
                const isSelected = inputs.goal === g.id;
                const Icon = g.icon;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => handleGoalSelect(g.id)}
                    className={cn(
                      "p-3 rounded-lg border text-left transition-all flex flex-col justify-between gap-2 min-h-[90px]",
                      isSelected
                        ? "bg-[#8DDC0B]/10 border-[#8DDC0B] shadow-sm ring-1 ring-[#8DDC0B]/50"
                        : "bg-[#080C14] border-zinc-800/80 hover:bg-zinc-800/40"
                    )}
                  >
                    <div className="flex items-center justify-between w-full">
                      <Icon className={cn("w-4 h-4", isSelected ? "text-[#8DDC0B]" : "text-zinc-400")} />
                      {isSelected && (
                        <span className="text-[8px] font-mono font-bold uppercase tracking-wider bg-[#8DDC0B] text-black px-1.5 py-0.5 rounded">
                          ACTIVO
                        </span>
                      )}
                    </div>
                    <div>
                      <span className={cn("text-xs font-extrabold block leading-tight", isSelected ? "text-white" : "text-zinc-300")}>
                        {g.title}
                      </span>
                      <p className="text-[10px] text-zinc-500 line-clamp-2 mt-0.5 leading-tight">
                        {g.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bloque 02: Entorno, Uso & Experiencia */}
          <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#8DDC0B]" />
                02. CONTANOS SOBRE TU CULTIVO
              </h3>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 font-bold border border-zinc-700">
                CONDICIONES Y EXPERIENCIA
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Modalidad de uso */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold">
                    TIPO DE USO
                  </span>
                  <button
                    type="button"
                    onClick={() => handleChange({ usage: inputs.usage ? null : 'recreativo' })}
                    className={cn(
                      "text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border font-bold transition-all",
                      inputs.usage
                        ? "bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/30"
                        : "bg-zinc-900 text-zinc-500 border-zinc-800"
                    )}
                  >
                    {inputs.usage ? 'Activo' : 'Sin filtro'}
                  </button>
                </div>
                <div className="flex rounded-lg bg-[#080C14] p-0.5 border border-zinc-800">
                  {([
                    { id: 'recreativo', label: 'Recreativo' },
                    { id: 'medicinal', label: 'Medicinal' },
                    { id: 'ambos', label: 'Ambos' },
                  ] as { id: UserUsage; label: string }[]).map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        if (inputs.usage === u.id) {
                          handleChange({ usage: null });
                        } else if (u.id === 'medicinal' && (inputs.targetCbd ?? 1) < 5) {
                          handleChange({
                            usage: 'medicinal',
                            goal: 'medicinal',
                            targetCbd: 16.0,
                            targetThc: 1.0,
                            sativaRatio: 50,
                            effects: ['analgesico', 'ansiolitico', 'relajante'],
                          });
                        } else if (u.id === 'recreativo' && inputs.goal === 'medicinal') {
                          handleChange({
                            usage: 'recreativo',
                            goal: 'relax',
                            targetCbd: 1.0,
                            targetThc: 22.0,
                            sativaRatio: 20,
                          });
                        } else {
                          handleChange({ usage: u.id });
                        }
                      }}
                      className={cn(
                        "flex-1 py-1 rounded text-[11px] font-mono font-bold transition-all",
                        inputs.usage === u.id
                          ? "bg-[#8DDC0B] text-black"
                          : "text-zinc-400 hover:text-white"
                      )}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Espacio agronómico */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold">
                    LUGAR DE CULTIVO
                  </span>
                  <button
                    type="button"
                    onClick={() => handleChange({ environment: inputs.environment ? null : 'indoor' })}
                    className={cn(
                      "text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border font-bold transition-all",
                      inputs.environment
                        ? "bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/30"
                        : "bg-zinc-900 text-zinc-500 border-zinc-800"
                    )}
                  >
                    {inputs.environment ? 'Activo' : 'Sin filtro'}
                  </button>
                </div>
                <div className="flex rounded-lg bg-[#080C14] p-0.5 border border-zinc-800">
                  {([
                    { id: 'indoor', label: 'Interior' },
                    { id: 'outdoor', label: 'Exterior' },
                    { id: 'greenhouse', label: 'Invernadero' },
                  ] as { id: GrowEnvironment; label: string }[]).map((env) => (
                    <button
                      key={env.id}
                      type="button"
                      onClick={() =>
                        handleChange({
                          environment: inputs.environment === env.id ? null : env.id,
                        })
                      }
                      className={cn(
                        "flex-1 py-1 rounded text-[11px] font-mono font-bold transition-all",
                        inputs.environment === env.id
                          ? "bg-[#8DDC0B] text-black"
                          : "text-zinc-400 hover:text-white"
                      )}
                    >
                      {env.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Nivel técnico cultivador */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold">
                    TU EXPERIENCIA DE CULTIVO
                  </span>
                  <button
                    type="button"
                    onClick={() => handleChange({ experience: inputs.experience ? null : 'intermedio' })}
                    className={cn(
                      "text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border font-bold transition-all",
                      inputs.experience
                        ? "bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/30"
                        : "bg-zinc-900 text-zinc-500 border-zinc-800"
                    )}
                  >
                    {inputs.experience ? 'Activo' : 'Sin filtro'}
                  </button>
                </div>
                <div className="flex rounded-lg bg-[#080C14] p-0.5 border border-zinc-800">
                  {([
                    { id: 'principiante', label: 'Principiante' },
                    { id: 'intermedio', label: 'Intermedio' },
                    { id: 'avanzado', label: 'Avanzado' },
                  ] as { id: CultivatorLevel; label: string }[]).map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() =>
                        handleChange({
                          experience: inputs.experience === lvl.id ? null : lvl.id,
                        })
                      }
                      className={cn(
                        "flex-1 py-1 rounded text-[11px] font-mono font-bold transition-all",
                        inputs.experience === lvl.id
                          ? "bg-[#8DDC0B] text-black"
                          : "text-zinc-400 hover:text-white"
                      )}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Matices Quimiotípicos Adicionales */}
            <div className="pt-2 border-t border-zinc-800/60">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold">
                  EFECTOS O CARACTERÍSTICAS QUE BUSCÁS
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleChange({
                      effects: (inputs.effects || []).length > 0 ? [] : ['relajante'],
                    })
                  }
                  className={cn(
                    "text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border font-bold transition-all",
                    (inputs.effects || []).length > 0
                      ? "bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/30"
                      : "bg-zinc-900 text-zinc-500 border-zinc-800"
                  )}
                >
                  {(inputs.effects || []).length > 0
                    ? `Activo (${inputs.effects!.length}) · Deshabilitar`
                    : 'Sin filtro · Activar'}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {effectOptions.map((eff) => {
                  const isChecked = (inputs.effects || []).includes(eff.id);
                  return (
                    <button
                      key={eff.id}
                      type="button"
                      onClick={() => toggleEffect(eff.id)}
                      className={cn(
                        "px-2.5 py-1 rounded-md text-[11px] font-mono font-bold border transition-all flex items-center gap-1",
                        isChecked
                          ? "bg-[#8DDC0B]/20 text-[#8DDC0B] border-[#8DDC0B]/50 shadow-sm"
                          : "bg-[#080C14] text-zinc-400 border-zinc-800 hover:text-white"
                      )}
                    >
                      {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      {eff.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bloque 03: Preferencias numéricas */}
          <div className="rounded-xl border border-zinc-800/80 bg-[#0D121D] p-4 sm:p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2 font-sans">
                <span className="w-2.5 h-2.5 rounded-full bg-[#8DDC0B]" />
                3. THC, CBD, altura y floración
              </h3>
              <span className="text-xs font-sans text-zinc-400">
                Ajustes de precisión
              </span>
            </div>

            {/* Controles 2x2 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* THC Objetivo */}
              <div className={cn('space-y-2 transition-opacity', inputs.targetThc == null && 'opacity-65')}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-sans font-bold text-white">
                    THC buscado
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleChange({ targetThc: inputs.targetThc == null ? 22 : null })
                    }
                    className={cn(
                      'min-h-[32px] text-xs font-sans px-2.5 py-1 rounded-lg border font-bold transition-all',
                      inputs.targetThc != null
                        ? 'bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/40'
                        : 'bg-zinc-900 text-zinc-400 border-zinc-700'
                    )}
                  >
                    {inputs.targetThc != null ? 'Activo' : 'Sin filtro'}
                  </button>
                </div>
                <TouchNumberInput
                  value={inputs.targetThc ?? 22}
                  onChange={(val) => handleChange({ targetThc: val })}
                  min={0}
                  max={30}
                  step={1}
                  unit="%"
                  ariaLabel="Porcentaje de THC buscado"
                />
                <input
                  type="range"
                  aria-label="Deslizador de THC buscado"
                  min="0"
                  max="30"
                  step="1"
                  value={inputs.targetThc ?? 22}
                  onChange={(e) => handleChange({ targetThc: Number(e.target.value) })}
                  className="w-full touch-slider text-[#8DDC0B]"
                />
              </div>

              {/* CBD Objetivo */}
              <div className={cn('space-y-2 transition-opacity', inputs.targetCbd == null && 'opacity-65')}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-sans font-bold text-white">
                    CBD buscado
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleChange({ targetCbd: inputs.targetCbd == null ? 1.0 : null })
                    }
                    className={cn(
                      'min-h-[32px] text-xs font-sans px-2.5 py-1 rounded-lg border font-bold transition-all',
                      inputs.targetCbd != null
                        ? 'bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/40'
                        : 'bg-zinc-900 text-zinc-400 border-zinc-700'
                    )}
                  >
                    {inputs.targetCbd != null ? 'Activo' : 'Sin filtro'}
                  </button>
                </div>
                <TouchNumberInput
                  value={inputs.targetCbd ?? 1.0}
                  onChange={(val) => handleChange({ targetCbd: val })}
                  min={0}
                  max={25}
                  step={0.5}
                  decimals={1}
                  unit="%"
                  ariaLabel="Porcentaje de CBD buscado"
                />
                <input
                  type="range"
                  aria-label="Deslizador de CBD buscado"
                  min="0"
                  max="25"
                  step="0.5"
                  value={inputs.targetCbd ?? 1.0}
                  onChange={(e) => handleChange({ targetCbd: Number(e.target.value) })}
                  className="w-full touch-slider text-[#8DDC0B]"
                />
              </div>

              {/* Altura Máxima */}
              <div className={cn('space-y-2 transition-opacity', inputs.maxHeightCm == null && 'opacity-65')}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-sans font-bold text-white">
                    Altura máxima
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleChange({ maxHeightCm: inputs.maxHeightCm == null ? 120 : null })
                    }
                    className={cn(
                      'min-h-[32px] text-xs font-sans px-2.5 py-1 rounded-lg border font-bold transition-all',
                      inputs.maxHeightCm != null
                        ? 'bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/40'
                        : 'bg-zinc-900 text-zinc-400 border-zinc-700'
                    )}
                  >
                    {inputs.maxHeightCm != null ? 'Activo' : 'Sin filtro'}
                  </button>
                </div>
                <TouchNumberInput
                  value={inputs.maxHeightCm ?? 120}
                  onChange={(val) => handleChange({ maxHeightCm: val })}
                  min={60}
                  max={250}
                  step={10}
                  unit="cm"
                  ariaLabel="Altura máxima de la planta en centímetros"
                />
                <input
                  type="range"
                  aria-label="Deslizador de altura máxima"
                  min="60"
                  max="250"
                  step="10"
                  value={inputs.maxHeightCm ?? 120}
                  onChange={(e) => handleChange({ maxHeightCm: Number(e.target.value) })}
                  className="w-full touch-slider text-[#8DDC0B]"
                />
              </div>

              {/* Tiempo Máximo de Floración */}
              <div className={cn('space-y-2 transition-opacity', inputs.maxAvailableWeeks == null && 'opacity-65')}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-sans font-bold text-white">
                    Floración máxima
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleChange({ maxAvailableWeeks: inputs.maxAvailableWeeks == null ? 9 : null })
                    }
                    className={cn(
                      'min-h-[32px] text-xs font-sans px-2.5 py-1 rounded-lg border font-bold transition-all',
                      inputs.maxAvailableWeeks != null
                        ? 'bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/40'
                        : 'bg-zinc-900 text-zinc-400 border-zinc-700'
                    )}
                  >
                    {inputs.maxAvailableWeeks != null ? 'Activo' : 'Sin filtro'}
                  </button>
                </div>
                <TouchNumberInput
                  value={inputs.maxAvailableWeeks ?? 9}
                  onChange={(val) => handleChange({ maxAvailableWeeks: val })}
                  min={6}
                  max={14}
                  step={1}
                  unit="sem"
                  ariaLabel="Tiempo máximo de floración en semanas"
                />
                <input
                  type="range"
                  aria-label="Deslizador de tiempo máximo de floración"
                  min="6"
                  max="14"
                  step="1"
                  value={inputs.maxAvailableWeeks ?? 9}
                  onChange={(e) => handleChange({ maxAvailableWeeks: Number(e.target.value) })}
                  className="w-full touch-slider text-[#8DDC0B]"
                />
              </div>
            </div>

            {/* Preferencia de Semilla (sin desborde en 360px) */}
            <div className="pt-3 border-t border-zinc-800/60 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-sans font-bold text-white">
                  Tipo de semilla
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleChange({
                      seedTypePreference:
                        inputs.seedTypePreference && inputs.seedTypePreference !== 'indiferente'
                          ? 'indiferente'
                          : 'feminizada',
                    })
                  }
                  className={cn(
                    'min-h-[32px] text-xs font-sans px-2.5 py-1 rounded-lg border font-bold transition-all',
                    inputs.seedTypePreference && inputs.seedTypePreference !== 'indiferente'
                      ? 'bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/40'
                      : 'bg-zinc-900 text-zinc-400 border-zinc-700'
                  )}
                >
                  {inputs.seedTypePreference && inputs.seedTypePreference !== 'indiferente'
                    ? 'Activo'
                    : 'Sin filtro'}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#080C14] p-1 border border-zinc-800">
                {(
                  [
                    { id: 'indiferente', label: 'Cualquiera' },
                    { id: 'feminizada', label: 'Feminizada' },
                    { id: 'autofloreciente', label: 'Auto' },
                  ] as { id: SeedType | 'indiferente'; label: string }[]
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    aria-pressed={(inputs.seedTypePreference || 'indiferente') === st.id}
                    onClick={() =>
                      handleChange({
                        seedTypePreference:
                          inputs.seedTypePreference === st.id && st.id !== 'indiferente'
                            ? 'indiferente'
                            : st.id,
                      })
                    }
                    className={cn(
                      'min-h-[40px] px-2 py-1.5 rounded-lg text-xs sm:text-sm font-sans font-bold transition-all touch-manipulation',
                      (inputs.seedTypePreference || 'indiferente') === st.id
                        ? 'bg-[#8DDC0B] text-black'
                        : 'text-zinc-300 hover:text-white'
                    )}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Predominancia Sativa / Índica */}
            <div className={cn('pt-3 border-t border-zinc-800/60 space-y-2.5 transition-opacity', inputs.sativaRatio == null && 'opacity-65')}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm font-sans font-bold text-white">
                    Sativa / Índica
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleChange({ sativaRatio: inputs.sativaRatio == null ? 50 : null })
                    }
                    className={cn(
                      'min-h-[32px] text-xs font-sans px-2.5 py-1 rounded-lg border font-bold transition-all',
                      inputs.sativaRatio != null
                        ? 'bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/40'
                        : 'bg-zinc-900 text-zinc-400 border-zinc-700'
                    )}
                  >
                    {inputs.sativaRatio != null ? 'Activo' : 'Sin filtro'}
                  </button>
                </div>
                <span className="font-mono font-bold text-xs px-2.5 py-1 rounded-lg bg-[#080C14] border border-zinc-800 text-white flex items-center gap-1.5">
                  {inputs.sativaRatio != null ? (
                    <>
                      <span className="text-[#8DDC0B]">{inputs.sativaRatio}% Sativa</span>
                      <span className="text-zinc-500">/</span>
                      <span className="text-[#C084FC]">{100 - inputs.sativaRatio}% Índica</span>
                    </>
                  ) : (
                    <span className="text-zinc-400">Sin filtro</span>
                  )}
                </span>
              </div>

              <input
                type="range"
                aria-label="Predominancia Sativa versus Índica"
                min="0"
                max="100"
                step="5"
                value={100 - (inputs.sativaRatio ?? 50)}
                onChange={(e) => handleChange({ sativaRatio: 100 - Number(e.target.value) })}
                className="w-full touch-slider text-[#8DDC0B]"
              />

              <div className="flex justify-between text-xs font-sans font-semibold">
                <span className="text-[#8DDC0B]">100% Sativa</span>
                <span className="text-zinc-400">50/50</span>
                <span className="text-[#C084FC]">100% Índica</span>
              </div>
            </div>
          </div>
        </div>

        {/* Columna Derecha: Perfil de Terpenos y Aromas */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-lime-900/60 bg-[#04150C] p-4 sm:p-5 space-y-4 shadow-[0_0_50px_rgba(4,21,12,0.9)] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-60 h-60 bg-[#8DDC0B]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 font-sans">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D946EF]" />
                Perfil de terpenos y aromas
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-sans">
              Tocá los terpenos en el gráfico o en la lista para priorizar los aromas que más te gustan.
            </p>

            {/* Radar Chart SVG Interactivo sin recortes */}
            <TerpeneRadarChart
              selectedTerpenes={inputs.terpenes}
              onToggleTerpene={toggleTerpene}
            />

            {/* Terpenos destacados */}
            <div className="pt-3 border-t border-lime-900/40 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-sans text-lime-300 font-bold">
                  Terpenos de interés
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleChange({
                      terpenes: (inputs.terpenes || []).length > 0 ? [] : ['mirceno', 'cariofileno'],
                    })
                  }
                  className={cn(
                    'min-h-[32px] text-xs font-sans px-2.5 py-1 rounded-lg border font-bold transition-all',
                    (inputs.terpenes || []).length > 0
                      ? 'bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/40'
                      : 'bg-[#020B05] text-zinc-400 border-lime-950'
                  )}
                >
                  {(inputs.terpenes || []).length > 0
                    ? `Activos (${inputs.terpenes!.length}) · Limpiar`
                    : 'Sin filtro'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-sans">
                {terpeneList.map((t) => {
                  const isChecked = (inputs.terpenes || []).includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={isChecked}
                      onClick={() => toggleTerpene(t.id)}
                      className={cn(
                        'min-h-[54px] p-2.5 rounded-xl border text-left transition-all flex items-start justify-between gap-1.5 touch-manipulation',
                        isChecked
                          ? 'bg-[#062413] border-[#8DDC0B]/60 text-white shadow-sm'
                          : 'bg-[#020B05] border-lime-950 text-zinc-300 hover:border-lime-800'
                      )}
                    >
                      <div>
                        <span className="font-bold block text-xs sm:text-sm">{t.label}</span>
                        <span className="text-[11px] text-zinc-400 block">{t.sub}</span>
                      </div>
                      <span
                        className={cn(
                          'w-4 h-4 rounded border flex items-center justify-center shrink-0 mt-0.5',
                          isChecked ? 'bg-[#8DDC0B] border-[#8DDC0B] text-black' : 'border-zinc-600'
                        )}
                      >
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Aromas */}
            <div className="pt-3 border-t border-lime-900/40 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-sans text-lime-300 font-bold">
                  Aromas preferidos
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleChange({
                      aromas: (inputs.aromas || []).length > 0 ? [] : ['terroso'],
                    })
                  }
                  className={cn(
                    'min-h-[32px] text-xs font-sans px-2.5 py-1 rounded-lg border font-bold transition-all',
                    (inputs.aromas || []).length > 0
                      ? 'bg-[#8DDC0B]/15 text-[#8DDC0B] border-[#8DDC0B]/40'
                      : 'bg-[#020B05] text-zinc-400 border-lime-950'
                  )}
                >
                  {(inputs.aromas || []).length > 0
                    ? `Activos (${inputs.aromas!.length}) · Limpiar`
                    : 'Sin filtro'}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {aromaList.map((a) => {
                  const isChecked = (inputs.aromas || []).includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      aria-pressed={isChecked}
                      onClick={() => toggleAroma(a.id)}
                      className={cn(
                        'min-h-[38px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-sans font-bold border transition-all touch-manipulation',
                        isChecked
                          ? 'bg-[#8DDC0B] text-black border-[#8DDC0B]'
                          : 'bg-[#020B05] text-zinc-200 border-lime-950 hover:border-lime-800'
                      )}
                    >
                      {a.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
      )}

      {/* 4. Sección de Variedades Recomendadas (fondo sutilmente diferenciado de los filtros) */}
      <div
        id="resultados-genetica"
        className="space-y-4 rounded-2xl bg-[#0A1315] border border-[#8DDC0B]/20 p-4 sm:p-6 shadow-[inset_0_1px_0_rgba(132,204,22,0.06)] scroll-mt-32"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#8DDC0B] shrink-0" />
            <h2 className="text-base sm:text-lg font-extrabold text-white font-sans">
              {allFiltersDisabled
                ? `Catálogo completo (${finalResults.length} variedades)`
                : 'Variedades recomendadas'}
            </h2>
          </div>
          {allFiltersDisabled && (
            <span className="text-xs font-sans text-zinc-300">
              Mostrando todas las variedades disponibles
            </span>
          )}
        </div>

        <GeneticsResults
          results={finalResults}
          selectedBrand={selectedBrand}
          allFiltersDisabled={allFiltersDisabled}
        />
      </div>

      {/* Barra flotante mobile para saltar a los resultados */}
      <MobileLiveResultBar
        targetId="resultados-genetica"
        label={allFiltersDisabled ? 'Catálogo completo' : 'Variedades compatibles'}
        primaryValue={
          allFiltersDisabled
            ? `${finalResults.length} genéticas`
            : `${topMatchesCount} destacadas`
        }
        secondaryText={finalResults[0] ? `Top: ${finalResults[0].strain.name}` : undefined}
        status="ok"
        ctaLabel="Ver variedades"
      />

      {showSaveModal && (
        <SaveCalculationModal
          type="genetica"
          title={`Selector Genéticas (${finalResults[0]?.strain.name || 'Búsqueda'})`}
          inputs={effectiveInputs as Record<string, any>}
          outputs={{
            topMatchesCount,
            topStrains: finalResults.slice(0, 5).map((r) => ({
              id: r.strain.id,
              name: r.strain.name,
              score: r.totalScore,
            })),
          }}
          onClose={() => setShowSaveModal(false)}
        />
      )}
    </div>
  );
}
