"use client"

import React from 'react';
import { UserGoal, UserUsage, GeneticsInputs } from '@/features/tools/types/genetics';
import { GrowEnvironment, CultivatorLevel } from '@/features/tools/types/agronomy';
import { cn } from '@/features/tools/lib/utils';
import { Sparkles, Moon, HeartPulse, Zap, Scale, Layers, Home, Sun, Sprout } from 'lucide-react';

interface GeneticsSimpleFormProps {
  inputs: GeneticsInputs;
  onChange: (partial: Partial<GeneticsInputs>) => void;
}

export const GeneticsSimpleForm: React.FC<GeneticsSimpleFormProps> = ({ inputs, onChange }) => {
  const goals: { id: UserGoal; title: string; desc: string; icon: any; color: string }[] = [
    {
      id: 'relax',
      title: 'RELAJACIÓN Y DESCANSO',
      desc: 'Para quienes buscan relajarse y descansar.',
      icon: Moon,
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
    },
    {
      id: 'medicinal',
      title: 'USO MEDICINAL / CBD',
      desc: 'Para quienes buscan variedades con un perfil orientado al uso medicinal.',
      icon: HeartPulse,
      color: 'text-lime-400 bg-lime-500/10 border-lime-500/30',
    },
    {
      id: 'euforia',
      title: 'ENERGÍA Y BUEN ÁNIMO',
      desc: 'Para quienes buscan una experiencia más activa y creativa.',
      icon: Zap,
      color: 'text-pink-400 bg-pink-500/10 border-pink-500/30',
    },
    {
      id: 'produccion',
      title: 'MAYOR PRODUCCIÓN',
      desc: 'Para quienes priorizan el rendimiento del cultivo.',
      icon: Layers,
      color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
    },
    {
      id: 'equilibrio',
      title: 'EXPERIENCIA EQUILIBRADA',
      desc: 'Para quienes buscan un equilibrio en la experiencia.',
      icon: Scale,
      color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
    },
  ];

  const usages: { id: UserUsage; label: string }[] = [
    { id: 'recreativo', label: 'Recreativo' },
    { id: 'medicinal', label: 'Medicinal' },
    { id: 'ambos', label: 'Ambos' },
  ];

  const environments: { id: GrowEnvironment; label: string; icon: any }[] = [
    { id: 'indoor', label: 'Indoor / Carpa', icon: Home },
    { id: 'outdoor', label: 'Exterior / Huerto', icon: Sun },
    { id: 'greenhouse', label: 'Invernadero', icon: Sprout },
  ];

  const experiences: { id: CultivatorLevel; label: string; desc: string }[] = [
    { id: 'principiante', label: 'Principiante', desc: 'Primeros cultivos' },
    { id: 'intermedio', label: 'Intermedio', desc: 'Conozco fertilizantes y podas' },
    { id: 'avanzado', label: 'Avanzado', desc: 'Control ambiental y SCROG' },
  ];

  return (
    <div className="space-y-4">
      {/* 1. ¿Qué buscás principalmente? (5 tarjetas en 1 fila en desktop) */}
      <div>
        <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          1. ¿Qué experiencia o efecto principal buscás?
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {goals.map((g) => {
            const isSelected = inputs.goal === g.id;
            const Icon = g.icon;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onChange({ goal: g.id })}
                className={cn(
                  "p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-2",
                  isSelected
                    ? "bg-primary/15 border-primary shadow-md shadow-primary/10 ring-1 ring-primary"
                    : "bg-surface-raised/40 border-border/70 hover:bg-surface-raised"
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <span className={cn("p-1.5 rounded-lg border", g.color)}>
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  {isSelected && (
                    <span className="text-[9px] font-bold uppercase tracking-wider text-primary bg-primary/20 px-1.5 py-0.5 rounded-full">
                      Elegido
                    </span>
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold text-foreground leading-tight">{g.title}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5 leading-snug line-clamp-2">{g.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2, 3 y 4. Uso, Entorno y Experiencia en 3 Columnas Horizontales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
        {/* Uso */}
        <div>
          <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            2. Tipo de Uso
          </label>
          <div className="grid grid-cols-3 gap-2">
            {usages.map((u) => {
              const isSelected = inputs.usage === u.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => onChange({ usage: u.id })}
                  className={cn(
                    "p-2.5 rounded-xl border text-center transition-all text-xs font-bold",
                    isSelected
                      ? "bg-primary/15 border-primary text-primary shadow-sm"
                      : "bg-surface-raised/40 border-border/70 text-muted-foreground hover:bg-surface-raised"
                  )}
                >
                  {u.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Entorno */}
        <div>
          <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            3. Entorno de Cultivo
          </label>
          <div className="grid grid-cols-3 gap-2">
            {environments.map((env) => {
              const isSelected = inputs.environment === env.id;
              const Icon = env.icon;
              return (
                <button
                  key={env.id}
                  type="button"
                  onClick={() => onChange({ environment: env.id })}
                  className={cn(
                    "p-2 rounded-xl border text-center transition-all text-xs font-semibold flex flex-col items-center justify-center gap-1",
                    isSelected
                      ? "bg-accent-gold/15 border-accent-gold text-foreground font-bold shadow-sm"
                      : "bg-surface-raised/40 border-border/70 text-muted-foreground hover:bg-surface-raised"
                  )}
                >
                  <Icon className={cn("w-3.5 h-3.5", isSelected ? "text-accent-gold" : "text-muted-foreground")} />
                  <span className="truncate w-full text-[11px]">{env.label.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Experiencia */}
        <div>
          <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            4. Tu Nivel de Experiencia
          </label>
          <div className="grid grid-cols-3 gap-2">
            {experiences.map((exp) => {
              const isSelected = inputs.experience === exp.id;
              return (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => onChange({ experience: exp.id })}
                  className={cn(
                    "p-2 rounded-xl border text-center transition-all text-xs flex flex-col items-center justify-center",
                    isSelected
                      ? "bg-primary/15 border-primary text-foreground font-bold shadow-sm"
                      : "bg-surface-raised/40 border-border/70 text-muted-foreground hover:bg-surface-raised"
                  )}
                >
                  <span className="font-bold text-[11px]">{exp.label}</span>
                  <span className="text-[9px] text-muted-foreground truncate w-full">{exp.desc.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
