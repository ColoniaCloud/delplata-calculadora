"use client"

import React, { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { getUserCalculations, SavedCalculation } from '@/features/tools/lib/firebase/firestore';
import { useAuth } from '@/features/tools/lib/firebase/auth';
import { decodeSharedCalculation } from '@/features/tools/lib/share-codec';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { Card } from '@/features/tools/components/ui/card';
import { Badge } from '@/features/tools/components/ui/badge';
import { Button } from '@/features/tools/components/ui/button';
import {
  Share2,
  ArrowRight,
  Droplet,
  Layers,
  FlaskConical,
  Dna,
  Calendar,
} from 'lucide-react';
import Link from 'next/link';

function ShareCalculationContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const id = params?.id as string;
  const encodedData = searchParams?.get('d') || '';
  const { updateYieldInputs, updateEcPhInputs, updateIrrigationInputs } = useCultivationStore();

  const [calculation, setCalculation] = useState<SavedCalculation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadShared() {
      if (!id) return;
      // 1. Primero intentar decodificar los datos autocontenidos del link (?d=...) — funciona en cualquier celular
      if (encodedData) {
        const decoded = decodeSharedCalculation(encodedData, id);
        if (decoded) {
          setCalculation(decoded);
          setLoading(false);
          return;
        }
      }
      // 2. Fallback: buscar en el historial del usuario / localStorage
      const all = await getUserCalculations(user?.uid);
      const found = all.find((c) => c.id === id);
      if (found) {
        setCalculation(found);
      }
      setLoading(false);
    }
    loadShared();
  }, [id, encodedData, user?.uid]);

  const handleOpenInApp = () => {
    if (!calculation) return;
    if (calculation.type === 'rendimiento') {
      updateYieldInputs(calculation.inputs);
      router.push('/calculadora/rendimiento');
    } else if (calculation.type === 'ec_ph') {
      updateEcPhInputs(calculation.inputs);
      router.push('/calculadora/ec-ph');
    } else if (calculation.type === 'riego') {
      updateIrrigationInputs(calculation.inputs);
      router.push('/calculadora/riego-nutrientes');
    } else if (calculation.type === 'genetica') {
      router.push('/calculadora/selector-genetica');
    } else {
      router.push('/calculadora');
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-zinc-300 text-sm font-sans">
        Cargando cálculo compartido...
      </div>
    );
  }

  if (!calculation) {
    return (
      <div className="py-16 max-w-md mx-auto text-center space-y-4 font-sans">
        <h2 className="text-xl font-extrabold text-white">Cálculo no encontrado</h2>
        <p className="text-sm text-zinc-300 leading-relaxed">
          El enlace compartido puede estar incompleto o haber sido eliminado por su autor.
        </p>
        <Button asChild className="min-h-[44px] bg-primary text-primary-foreground font-bold text-sm px-5">
          <Link href="/calculadora">Ir a las calculadoras</Link>
        </Button>
      </div>
    );
  }

  const getModuleInfo = (type: string) => {
    switch (type) {
      case 'rendimiento':
        return { label: 'Rendimiento', icon: <Layers className="w-5 h-5 text-primary" /> };
      case 'ec_ph':
        return { label: 'EC y pH', icon: <FlaskConical className="w-5 h-5 text-pink-400" /> };
      case 'riego':
        return { label: 'Riego y Nutrientes', icon: <Droplet className="w-5 h-5 text-sky-400" /> };
      case 'genetica':
        return { label: 'Selector de Genéticas', icon: <Dna className="w-5 h-5 text-purple-400" /> };
      default:
        return { label: 'Cálculo', icon: <Share2 className="w-5 h-5 text-primary" /> };
    }
  };

  const mod = getModuleInfo(calculation.type);

  return (
    <div className="max-w-3xl mx-auto space-y-5 font-sans">
      <div className="bg-primary/10 border border-primary/30 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-sm text-primary font-bold">
          <Share2 className="w-4 h-4 shrink-0" />
          <span>Cálculo compartido desde Del Plata Seeds</span>
        </div>
        <Button
          onClick={handleOpenInApp}
          className="min-h-[44px] bg-primary text-primary-foreground font-bold text-sm gap-1.5 shadow-sm"
        >
          Abrir en la calculadora <ArrowRight className="w-4 h-4" />
        </Button>
      </div>

      <Card className="border-border/80 bg-surface-raised/90 p-5 sm:p-7 rounded-2xl space-y-5 shadow-xl">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-border/60">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-surface border border-border flex items-center justify-center shrink-0">
              {mod.icon}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="text-xs font-sans">
                  {mod.label}
                </Badge>
                <span className="text-xs text-zinc-400 font-mono flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {typeof calculation.createdAt === 'string'
                    ? calculation.createdAt.slice(0, 10)
                    : 'Reciente'}
                </span>
              </div>
              <h1 className="text-lg sm:text-2xl font-extrabold text-white mt-1">
                {calculation.title}
              </h1>
            </div>
          </div>
        </div>

        {/* Resumen de Resultados */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            Resultados estimados
          </h3>

          {calculation.type === 'rendimiento' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
              <div className="p-3.5 bg-surface rounded-xl border border-border">
                <span className="text-xs text-zinc-400 block font-sans">Cosecha total</span>
                <span className="text-xl font-extrabold text-primary">
                  {calculation.outputs?.totalGramsEstimated} g
                </span>
              </div>
              <div className="p-3.5 bg-surface rounded-xl border border-border">
                <span className="text-xs text-zinc-400 block font-sans">Por m²</span>
                <span className="text-lg font-bold text-white">
                  {calculation.outputs?.gramsPerM2} g/m²
                </span>
              </div>
              <div className="p-3.5 bg-surface rounded-xl border border-border">
                <span className="text-xs text-zinc-400 block font-sans">Por planta</span>
                <span className="text-lg font-bold text-white">
                  {calculation.outputs?.gramsPerPlant} g
                </span>
              </div>
              <div className="p-3.5 bg-surface rounded-xl border border-border">
                <span className="text-xs text-zinc-400 block font-sans">Eficiencia</span>
                <span className="text-lg font-bold text-pink-400">
                  {calculation.outputs?.gramsPerWatt} g/W
                </span>
              </div>
            </div>
          )}

          {calculation.type === 'ec_ph' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
              <div className="p-3.5 bg-surface rounded-xl border border-border">
                <span className="text-xs text-zinc-400 block font-sans">EC objetivo</span>
                <span className="text-xl font-extrabold text-primary">
                  {calculation.outputs?.targetEc?.optimal} mS/cm
                </span>
              </div>
              <div className="p-3.5 bg-surface rounded-xl border border-border">
                <span className="text-xs text-zinc-400 block font-sans">pH objetivo</span>
                <span className="text-xl font-extrabold text-pink-400">
                  {calculation.outputs?.targetPh?.optimal}
                </span>
              </div>
              <div className="p-3.5 bg-surface rounded-xl border border-border col-span-2 sm:col-span-1">
                <span className="text-xs text-zinc-400 block font-sans">EC neta nutrientes</span>
                <span className="text-lg font-bold text-white">
                  +{calculation.outputs?.netNutrientEcToAdd?.optimal} mS/cm
                </span>
              </div>
            </div>
          )}

          {calculation.type === 'riego' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono">
              <div className="p-3.5 bg-surface rounded-xl border border-border">
                <span className="text-xs text-zinc-400 block font-sans">Agua por planta</span>
                <span className="text-xl font-extrabold text-sky-400">
                  {calculation.outputs?.isHydroponic ? 'Continuo' : `${calculation.outputs?.litersPerWateringPerPlant} L`}
                </span>
              </div>
              <div className="p-3.5 bg-surface rounded-xl border border-border">
                <span className="text-xs text-zinc-400 block font-sans">Frecuencia</span>
                <span className="text-lg font-bold text-white">
                  {calculation.outputs?.isHydroponic ? '24/7' : `Cada ${calculation.outputs?.wateringFrequencyDays} d`}
                </span>
              </div>
              <div className="p-3.5 bg-surface rounded-xl border border-border col-span-2 sm:col-span-1">
                <span className="text-xs text-zinc-400 block font-sans">EC mezcla</span>
                <span className="text-lg font-bold text-primary">
                  {calculation.outputs?.estimatedMixEc} mS/cm
                </span>
              </div>
            </div>
          )}

          {calculation.type === 'genetica' && (
            <div className="space-y-2">
              {Array.isArray(calculation.outputs?.topStrains) && calculation.outputs.topStrains.length > 0 ? (
                calculation.outputs.topStrains.map((st: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-3 bg-surface rounded-xl border border-border flex items-center justify-between gap-2 text-sm"
                  >
                    <span className="font-bold text-white">
                      {idx + 1}. {st.name}
                    </span>
                    <span className="font-mono font-bold text-primary shrink-0">
                      {st.score}% match
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-zinc-300">
                  Búsqueda guardada en Selector de Genéticas ({calculation.outputs?.topMatchesCount ?? 0} destacadas).
                </p>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

export default function ShareCalculationPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-zinc-300 text-sm font-sans">
          Cargando cálculo compartido...
        </div>
      }
    >
      <ShareCalculationContent />
    </Suspense>
  );
}
