import React from 'react';
import { formatGrams } from '@/features/tools/lib/utils';
import { ShieldCheck } from 'lucide-react';

interface ConfidenceRangeBarProps {
  min: number;
  max: number;
  value: number;
  unit?: string;
}

export const ConfidenceRangeBar: React.FC<ConfidenceRangeBarProps> = ({
  min,
  max,
  value,
  unit = 'g'
}) => {
  return (
    <div className="w-full rounded-xl bg-surface-raised/40 p-3.5 border border-border/80">
      <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
        <span className="flex items-center gap-1 font-medium text-foreground/80">
          <ShieldCheck className="w-3.5 h-3.5 text-primary" />
          Rango de confianza estimado (±25%)
        </span>
        <span className="font-mono text-primary font-semibold">
          {formatGrams(value)} central
        </span>
      </div>

      {/* Visual range gradient */}
      <div className="relative h-2.5 w-full rounded-full bg-surface-raised overflow-hidden">
        <div 
          className="absolute inset-y-0 left-0 right-0 bg-gradient-to-r from-primary/30 via-primary to-primary/30 rounded-full"
        />
        <div 
          className="absolute top-0 bottom-0 w-1.5 bg-foreground rounded-full shadow-md -translate-x-1/2 left-1/2" 
          title="Valor medio calculado"
        />
      </div>

      <div className="flex justify-between items-center text-xs font-mono text-muted-foreground mt-2">
        <span>Mínimo: <strong className="text-foreground">{formatGrams(min)}</strong></span>
        <span>Máximo: <strong className="text-foreground">{formatGrams(max)}</strong></span>
      </div>
    </div>
  );
};
