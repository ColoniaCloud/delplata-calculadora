import { LightType } from '@/features/tools/types/agronomy';

export interface LightEfficiencyConfig {
  micromolesPerWatt: number; // umol/J o umol/W
  name: string;
  description: string;
}

export const LIGHT_EFFICIENCIES: Record<Exclude<LightType, 'natural'>, LightEfficiencyConfig> = {
  led: {
    micromolesPerWatt: 2.5,
    name: 'LED Quantum Board / Bar',
    description: 'Tecnología LED de alta eficiencia moderna (Samsung LM301H o similar)',
  },
  hps: {
    micromolesPerWatt: 1.7,
    name: 'Sodio Alta Presión (HPS)',
    description: 'Lámparas de descarga clásicas con emisión térmica elevada',
  },
  cmh_lec: {
    micromolesPerWatt: 1.9,
    name: 'Halogenuro Metálico Cerámico (LEC / CMH)',
    description: 'Espectro completo de alta penetración',
  },
};

// Brackets de Factor Luz basados en PPFD (umol/m2/s)
// PPFD <200->0.3 | 200-400->0.5 | 400-600->0.7 | 600-800->0.85 | 800-1000->1.0 | 1000-1200->1.1 | >1200->1.15
export function getLightFactorFromPpfd(ppfd: number): number {
  if (ppfd < 200) return 0.30;
  if (ppfd < 400) return 0.50;
  if (ppfd < 600) return 0.70;
  if (ppfd < 800) return 0.85;
  if (ppfd < 1000) return 1.00;
  if (ppfd <= 1200) return 1.10;
  return 1.15; // > 1200 umol/m2/s
}
