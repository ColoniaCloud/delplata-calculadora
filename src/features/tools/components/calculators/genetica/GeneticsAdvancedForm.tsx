"use client"

import React from 'react';
import {
  GeneticsInputs,
  EffectTag,
  TerpeneTag,
  AromaTag,
  ResistanceTag,
  SeedTypePreference,
} from '@/features/tools/types/genetics';
import { Slider } from '@/features/tools/components/ui/slider';
import { cn } from '@/features/tools/lib/utils';
import { Sparkles, Activity, Compass, Wind, ShieldAlert, Clock, ArrowUpDown } from 'lucide-react';

interface GeneticsAdvancedFormProps {
  inputs: GeneticsInputs;
  onChange: (partial: Partial<GeneticsInputs>) => void;
}

export const GeneticsAdvancedForm: React.FC<GeneticsAdvancedFormProps> = ({ inputs, onChange }) => {
  const allEffects: { id: EffectTag; label: string }[] = [
    { id: 'relajante', label: 'Relajante' },
    { id: 'energizante', label: 'Energizante' },
    { id: 'creativo', label: 'Creativo' },
    { id: 'analgesico', label: 'Analgésico' },
    { id: 'ansiolitico', label: 'Ansiolítico' },
    { id: 'somnifero', label: 'Somnífero' },
    { id: 'euforico', label: 'Eufórico' },
    { id: 'social', label: 'Social' },
  ];

  const allTerpenes: { id: TerpeneTag; label: string; desc: string }[] = [
    { id: 'mirceno', label: 'Mirceno', desc: 'Terroso, sedante' },
    { id: 'limoneno', label: 'Limoneno', desc: 'Cítrico, antidepresivo' },
    { id: 'cariofileno', label: 'Cariofileno', desc: 'Pimienta, antiinflamatorio' },
    { id: 'linalool', label: 'Linalool', desc: 'Lavanda, ansiolítico' },
    { id: 'pineno', label: 'Pineno', desc: 'Pino, memoria y broncodilatador' },
    { id: 'terpinoleno', label: 'Terpinoleno', desc: 'Herbal, eufórico' },
  ];

  const allAromas: { id: AromaTag; label: string }[] = [
    { id: 'citrico', label: 'Cítrico' },
    { id: 'frutal', label: 'Frutal' },
    { id: 'diesel', label: 'Diesel / Gas' },
    { id: 'terroso', label: 'Terroso' },
    { id: 'dulce', label: 'Dulce' },
    { id: 'floral', label: 'Floral' },
    { id: 'pino', label: 'Pino / Bosque' },
  ];

  const allResistances: { id: ResistanceTag; label: string }[] = [
    { id: 'hongos', label: 'Hongos (Botrytis/Oídio)' },
    { id: 'calor', label: 'Calor Extremo' },
    { id: 'frio', label: 'Frío / Bajas Temp' },
    { id: 'plagas', label: 'Plagas (Arañuela/Trips)' },
    { id: 'sequia', label: 'Estrés Hídrico' },
  ];

  const seedTypes: { id: SeedTypePreference; label: string }[] = [
    { id: 'indiferente', label: 'Cualquiera' },
    { id: 'feminizada', label: 'Feminizada Fotoperiódica' },
    { id: 'autofloreciente', label: 'Autofloreciente' },
  ];

  const toggleEffect = (eff: EffectTag) => {
    const cur = inputs.effects || [];
    const next = cur.includes(eff) ? cur.filter(e => e !== eff) : [...cur, eff];
    onChange({ effects: next });
  };

  const toggleTerpene = (terp: TerpeneTag) => {
    const cur = inputs.terpenes || [];
    const next = cur.includes(terp) ? cur.filter(t => t !== terp) : [...cur, terp];
    onChange({ terpenes: next });
  };

  const toggleAroma = (aro: AromaTag) => {
    const cur = inputs.aromas || [];
    const next = cur.includes(aro) ? cur.filter(a => a !== aro) : [...cur, aro];
    onChange({ aromas: next });
  };

  const toggleResistance = (res: ResistanceTag) => {
    const cur = inputs.resistances || [];
    const next = cur.includes(res) ? cur.filter(r => r !== res) : [...cur, res];
    onChange({ resistances: next });
  };

  return (
    <div className="space-y-4 pt-4 border-t border-border/70">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-accent-gold" />
        <h4 className="text-xs font-bold text-accent-gold uppercase tracking-wider">
          Filtros Genéticos & Quimiotipo Avanzado
        </h4>
      </div>

      {/* 1. Chips de Efectos Específicos */}
      <div>
        <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-primary" /> Matices del Efecto Psicoactivo / Corporal
        </label>
        <div className="flex flex-wrap gap-1.5">
          {allEffects.map((eff) => {
            const isSelected = (inputs.effects || []).includes(eff.id);
            return (
              <button
                key={eff.id}
                type="button"
                onClick={() => toggleEffect(eff.id)}
                className={cn(
                  "px-2.5 py-1 rounded-full text-xs font-medium border transition-all",
                  isSelected
                    ? "bg-primary text-primary-foreground font-bold border-primary shadow-sm"
                    : "bg-surface-raised/40 border-border/70 text-muted-foreground hover:bg-surface-raised hover:text-foreground"
                )}
              >
                {eff.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Cuatro Sliders en 1 Fila Horizontal (Desktop): THC, CBD, Altura y Tiempo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* THC */}
        <div className="bg-surface-raised/30 p-3 rounded-xl border border-border/60 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              THC Objetivo
            </span>
            <span className="text-xs font-mono font-bold text-accent-gold bg-accent-gold/10 px-1.5 py-0.5 rounded border border-accent-gold/30">
              {inputs.targetThc ?? 22}%
            </span>
          </div>
          <Slider
            value={[inputs.targetThc ?? 22]}
            min={0}
            max={30}
            step={1}
            onValueChange={([val]) => onChange({ targetThc: val })}
          />
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>0%</span>
            <span>15%</span>
            <span>30%</span>
          </div>
        </div>

        {/* CBD */}
        <div className="bg-surface-raised/30 p-3 rounded-xl border border-border/60 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              CBD Objetivo
            </span>
            <span className="text-xs font-mono font-bold text-lime-400 bg-lime-500/10 px-1.5 py-0.5 rounded border border-lime-500/30">
              {inputs.targetCbd ?? 1}%
            </span>
          </div>
          <Slider
            value={[inputs.targetCbd ?? 1]}
            min={0}
            max={20}
            step={1}
            onValueChange={([val]) => onChange({ targetCbd: val })}
          />
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>0%</span>
            <span>10%</span>
            <span>20%</span>
          </div>
        </div>

        {/* Altura Máxima */}
        <div className="bg-surface-raised/30 p-3 rounded-xl border border-border/60 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              <ArrowUpDown className="w-3 h-3 text-blue-400" /> Altura Máxima
            </span>
            <span className="text-xs font-mono font-bold text-foreground bg-surface px-1.5 py-0.5 rounded border border-border">
              {inputs.maxHeightCm ? `${inputs.maxHeightCm} cm` : 'Sin lím'}
            </span>
          </div>
          <Slider
            value={[inputs.maxHeightCm ?? 200]}
            min={60}
            max={250}
            step={10}
            onValueChange={([val]) => onChange({ maxHeightCm: val })}
          />
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>60 cm</span>
            <span>150 cm</span>
            <span>250 cm</span>
          </div>
        </div>

        {/* Semanas Disponibles */}
        <div className="bg-surface-raised/30 p-3 rounded-xl border border-border/60 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              <Clock className="w-3 h-3 text-accent-gold" /> Tiempo Máximo
            </span>
            <span className="text-xs font-mono font-bold text-foreground bg-surface px-1.5 py-0.5 rounded border border-border">
              {inputs.maxAvailableWeeks ? `${inputs.maxAvailableWeeks} sem` : 'Sin lím'}
            </span>
          </div>
          <Slider
            value={[inputs.maxAvailableWeeks ?? 14]}
            min={8}
            max={18}
            step={1}
            onValueChange={([val]) => onChange({ maxAvailableWeeks: val })}
          />
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>8 sem</span>
            <span>13 sem</span>
            <span>18 sem</span>
          </div>
        </div>
      </div>

      {/* 3. Terpenos, Aromas y Preferencia de Semilla en 3 Columnas Horizontales */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-1">
        {/* Terpenos */}
        <div>
          <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-primary" /> Terpenos Deseados
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {allTerpenes.map((t) => {
              const isSelected = (inputs.terpenes || []).includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleTerpene(t.id)}
                  className={cn(
                    "p-1.5 px-2 rounded-lg border text-left transition-all text-xs",
                    isSelected
                      ? "bg-primary/15 border-primary text-foreground font-bold shadow-sm"
                      : "bg-surface-raised/40 border-border/70 text-muted-foreground hover:bg-surface-raised"
                  )}
                >
                  <div className="font-semibold text-[11px]">{t.label}</div>
                  <div className="text-[9px] text-muted-foreground truncate">{t.desc.split(',')[0]}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Aromas */}
        <div>
          <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Wind className="w-3.5 h-3.5 text-accent-gold" /> Perfil Aromático
          </label>
          <div className="flex flex-wrap gap-1.5">
            {allAromas.map((a) => {
              const isSelected = (inputs.aromas || []).includes(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => toggleAroma(a.id)}
                  className={cn(
                    "px-2.5 py-1 rounded-full text-xs font-medium border transition-all",
                    isSelected
                      ? "bg-accent-gold/20 border-accent-gold text-foreground font-bold"
                      : "bg-surface-raised/40 border-border/70 text-muted-foreground hover:bg-surface-raised"
                  )}
                >
                  {a.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tipo de Semilla */}
        <div>
          <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Preferencia de Semilla
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {seedTypes.map((st) => {
              const isSelected = (inputs.seedTypePreference || 'indiferente') === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onChange({ seedTypePreference: st.id })}
                  className={cn(
                    "p-2 rounded-xl border text-center transition-all text-xs font-semibold flex items-center justify-center",
                    isSelected
                      ? "bg-primary/15 border-primary text-primary font-bold shadow-sm"
                      : "bg-surface-raised/40 border-border/70 text-muted-foreground hover:bg-surface-raised"
                  )}
                >
                  <span className="text-[11px] leading-tight">{st.label.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
