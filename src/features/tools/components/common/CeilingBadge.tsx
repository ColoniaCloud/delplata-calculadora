import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@radix-ui/react-tooltip';

interface CeilingBadgeProps {
  limitGrams: number;
}

export const CeilingBadge: React.FC<CeilingBadgeProps> = ({ limitGrams }) => {
  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gold/15 text-gold border border-gold/40 shadow-sm animate-pulse-glow">
      <AlertTriangle className="w-3.5 h-3.5 text-gold" />
      <span>Techo Biológico Indoor Aplicado ({limitGrams} g/m²)</span>
    </div>
  );
};
