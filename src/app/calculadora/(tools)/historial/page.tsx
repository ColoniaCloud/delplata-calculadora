"use client"

import React, { useState, useEffect } from 'react';
import { useAuth, signInWithGoogle, signOutUser } from '@/features/tools/lib/firebase/auth';
import { getUserCalculations, deleteSavedCalculation, SavedCalculation } from '@/features/tools/lib/firebase/firestore';
import { useCultivationStore } from '@/features/tools/store/useCultivationStore';
import { withBasePath } from '@/features/tools/lib/base-path';
import { encodeSharedCalculation } from '@/features/tools/lib/share-codec';
import { shareOrCopySummary } from '@/features/tools/lib/share-summary';
import { useRouter } from 'next/navigation';
import { Card } from '@/features/tools/components/ui/card';
import { Badge } from '@/features/tools/components/ui/badge';
import { Button } from '@/features/tools/components/ui/button';
import {
  Bookmark,
  Trash2,
  Share2,
  ArrowRight,
  Layers,
  Droplet,
  FlaskConical,
  Dna,
  LogIn,
  LogOut,
  User,
  Check,
} from 'lucide-react';
import { cn } from '@/features/tools/lib/utils';

export default function HistorialPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { updateYieldInputs, updateEcPhInputs, updateIrrigationInputs } = useCultivationStore();

  const [calculations, setCalculations] = useState<SavedCalculation[]>([]);
  const [filterType, setFilterType] = useState<string>('todos');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fetchCalculations = async () => {
    const list = await getUserCalculations(user?.uid);
    setCalculations(list);
  };

  useEffect(() => {
    fetchCalculations();
  }, [user]);

  const handleDelete = async (id?: string) => {
    if (!id) return;
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    setConfirmDeleteId(null);
    await deleteSavedCalculation(user?.uid, id);
    setCalculations((prev) => prev.filter((c) => c.id !== id));
  };

  const handleShare = async (calc: SavedCalculation) => {
    if (!calc.id) return;
    const encoded = encodeSharedCalculation(calc);
    const sharePath = withBasePath(`/share/${calc.id}`);
    const url = encoded
      ? `${window.location.origin}${sharePath}?d=${encoded}`
      : `${window.location.origin}${sharePath}`;
    const res = await shareOrCopySummary(calc.title, `${calc.title}\n${url}`);
    if (res === 'copied') {
      setCopiedId(calc.id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  const handleLoad = (calc: SavedCalculation) => {
    if (calc.type === 'rendimiento') {
      updateYieldInputs(calc.inputs);
      router.push('/calculadora/rendimiento');
    } else if (calc.type === 'ec_ph') {
      updateEcPhInputs(calc.inputs);
      router.push('/calculadora/ec-ph');
    } else if (calc.type === 'riego') {
      updateIrrigationInputs(calc.inputs);
      router.push('/calculadora/riego-nutrientes');
    } else if (calc.type === 'genetica') {
      router.push('/calculadora/selector-genetica');
    }
  };

  const filtered = calculations.filter((c) => {
    if (filterType === 'todos') return true;
    return c.type === filterType;
  });

  const getModuleIcon = (type: string) => {
    switch (type) {
      case 'rendimiento':
        return <Layers className="w-4 h-4 text-primary" />;
      case 'ec_ph':
        return <FlaskConical className="w-4 h-4 text-pink-400" />;
      case 'riego':
        return <Droplet className="w-4 h-4 text-sky-400" />;
      case 'genetica':
        return <Dna className="w-4 h-4 text-purple-400" />;
      default:
        return <Bookmark className="w-4 h-4 text-primary" />;
    }
  };

  const maxSlots = 20;
  const usedSlots = calculations.length;
  const slotPercent = Math.min(100, Math.round((usedSlots / maxSlots) * 100));

  return (
    <div className="space-y-6 max-w-5xl mx-auto font-sans">
      {/* Header & User Profile Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
              <Bookmark className="w-4 h-4 text-primary" />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
              Historial de cálculos guardados
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-zinc-300 mt-1">
            Volvé a cargar tus configuraciones o compartilas con un toque (hasta 20 slots).
          </p>
        </div>

        {/* User State */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2.5 bg-surface-raised px-3 py-2 rounded-xl border border-border w-full sm:w-auto justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || 'Usuario'} className="w-7 h-7 rounded-full shrink-0" />
                ) : (
                  <User className="w-5 h-5 text-primary shrink-0" />
                )}
                <div className="text-xs min-w-0">
                  <span className="font-bold text-foreground block leading-tight truncate">
                    {user.displayName || 'Cultivador Del Plata'}
                  </span>
                  <span className="text-xs text-zinc-400 truncate block">{user.email}</span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={signOutUser}
                aria-label="Cerrar sesión"
                className="min-h-[40px] min-w-[40px] text-zinc-300 hover:text-red-400 p-2 shrink-0"
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Button
              onClick={signInWithGoogle}
              className="min-h-[44px] w-full sm:w-auto bg-primary text-primary-foreground font-bold text-sm gap-2 px-4"
            >
              <LogIn className="w-4 h-4" /> Conectar con Google
            </Button>
          )}
        </div>
      </div>

      {/* Quota Progress Bar */}
      <Card className="border-border/80 bg-surface/80 p-4 sm:p-5 rounded-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-bold text-zinc-200">
              Capacidad de almacenamiento
            </span>
            <Badge variant="outline" className="text-xs font-mono font-bold border-primary/40 text-primary">
              {usedSlots} / {maxSlots}
            </Badge>
          </div>
          <span className="text-xs text-zinc-400">
            {usedSlots >= maxSlots
              ? 'Tope alcanzado: al guardar uno nuevo se reemplaza el más antiguo.'
              : `${maxSlots - usedSlots} espacios libres disponibles`}
          </span>
        </div>

        <div className="h-2.5 w-full bg-surface-raised rounded-full overflow-hidden border border-border/50">
          <div
            className={cn(
              'h-full transition-all duration-300',
              usedSlots >= maxSlots ? 'bg-pink-400' : 'bg-primary'
            )}
            style={{ width: `${slotPercent}%` }}
          />
        </div>
      </Card>

      {/* Filtros de Tipo */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'todos', label: 'Todos' },
            { id: 'rendimiento', label: 'Rendimiento' },
            { id: 'ec_ph', label: 'EC / pH' },
            { id: 'riego', label: 'Riego' },
            { id: 'genetica', label: 'Genéticas' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={filterType === tab.id}
              onClick={() => setFilterType(tab.id)}
              className={cn(
                'min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all touch-manipulation',
                filterType === tab.id
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm font-bold'
                  : 'bg-surface border-border/70 text-zinc-300 hover:bg-surface-raised hover:text-white'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-zinc-400 font-mono">
          {filtered.length} {filtered.length === 1 ? 'cálculo' : 'cálculos'}
        </span>
      </div>

      {/* Listado */}
      {filtered.length === 0 ? (
        <Card className="border-border/60 bg-surface/50 p-8 sm:p-10 text-center rounded-2xl space-y-3">
          <Bookmark className="w-8 h-8 text-zinc-400 mx-auto opacity-60" />
          <h4 className="text-base font-bold text-foreground">No hay cálculos guardados</h4>
          <p className="text-sm text-zinc-300 max-w-md mx-auto leading-relaxed">
            Podés guardar tus configuraciones desde cualquier calculadora tocando el botón &quot;Guardar&quot; en el resultado.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((calc) => {
            const isConfirmingDelete = confirmDeleteId === calc.id;
            return (
              <Card
                key={calc.id}
                className="border-border/80 bg-surface/90 hover:border-primary/50 transition-all p-4 sm:p-5 rounded-2xl flex flex-col justify-between gap-4 shadow-md"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-surface-raised border border-border">
                        {getModuleIcon(calc.type)}
                      </div>
                      <Badge variant="outline" className="text-xs font-sans capitalize">
                        {calc.type === 'ec_ph' ? 'EC / pH' : calc.type}
                      </Badge>
                    </div>
                    <span className="text-xs text-zinc-400 font-mono">
                      {typeof calc.createdAt === 'string' ? calc.createdAt.slice(0, 10) : 'Reciente'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-foreground line-clamp-2">
                    {calc.title}
                  </h3>

                  <div className="bg-surface-raised/40 p-3 rounded-xl border border-border/60 text-xs sm:text-sm font-mono text-zinc-300 flex flex-wrap gap-x-4 gap-y-1">
                    {calc.type === 'rendimiento' && (
                      <>
                        <span>Cosecha: <strong className="text-primary font-bold">{calc.outputs?.totalGramsEstimated} g</strong></span>
                        <span>Área: <strong className="text-foreground">{calc.inputs?.areaM2} m²</strong></span>
                        <span>Plantas: <strong className="text-foreground">{calc.inputs?.plantCount}</strong></span>
                      </>
                    )}
                    {calc.type === 'ec_ph' && (
                      <>
                        <span>EC: <strong className="text-primary font-bold">{calc.outputs?.targetEc?.optimal} mS</strong></span>
                        <span>pH: <strong className="text-pink-300">{calc.outputs?.targetPh?.optimal}</strong></span>
                        <span>Fase: <strong className="text-foreground capitalize">{calc.inputs?.stage}</strong></span>
                      </>
                    )}
                    {calc.type === 'riego' && (
                      <>
                        <span>Agua: <strong className="text-sky-300 font-bold">{calc.outputs?.isHydroponic ? 'Continuo' : `${calc.outputs?.litersPerWateringPerPlant} L`}</strong></span>
                        <span>{calc.outputs?.isHydroponic ? '24/7' : <>Cada <strong className="text-foreground">{calc.outputs?.wateringFrequencyDays} d</strong></>}</span>
                        <span>EC: <strong className="text-primary">{calc.outputs?.estimatedMixEc} mS</strong></span>
                      </>
                    )}
                    {calc.type === 'genetica' && (
                      <>
                        <span>Destacadas: <strong className="text-purple-300 font-bold">{calc.outputs?.topMatchesCount ?? 0}</strong></span>
                        {calc.outputs?.topStrains?.[0]?.name && (
                          <span>Top #1: <strong className="text-foreground">{calc.outputs.topStrains[0].name}</strong></span>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Acciones con confirmación en 2 toques para eliminar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border/50">
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleShare(calc)}
                      className="min-h-[40px] text-xs sm:text-sm text-zinc-300 hover:text-white px-2.5 gap-1.5"
                    >
                      {copiedId === calc.id ? (
                        <>
                          <Check className="w-4 h-4 text-primary" />
                          <span className="text-primary font-bold">¡Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-4 h-4" /> Compartir
                        </>
                      )}
                    </Button>

                    <Button
                      variant={isConfirmingDelete ? 'destructive' : 'ghost'}
                      size="sm"
                      aria-label={isConfirmingDelete ? 'Confirmar eliminación' : 'Eliminar cálculo'}
                      onClick={() => handleDelete(calc.id)}
                      onBlur={() => {
                        if (isConfirmingDelete) {
                          setTimeout(() => setConfirmDeleteId(null), 200);
                        }
                      }}
                      className={cn(
                        'min-h-[40px] text-xs px-2.5 gap-1.5',
                        !isConfirmingDelete && 'text-zinc-400 hover:text-red-400'
                      )}
                    >
                      <Trash2 className="w-4 h-4" />
                      {isConfirmingDelete && <span className="font-bold">¿Eliminar?</span>}
                    </Button>
                  </div>

                  <Button
                    size="sm"
                    onClick={() => handleLoad(calc)}
                    className="min-h-[40px] bg-primary text-primary-foreground font-bold text-xs sm:text-sm px-4 gap-1.5 shadow-sm"
                  >
                    Cargar <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
