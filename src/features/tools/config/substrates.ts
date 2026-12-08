import {
  SubstrateType,
  PotType,
  CultivatorLevel,
  TrainingTechnique
} from '@/features/tools/types/agronomy';
import { AGRONOMY_CONFIG } from '@/features/tools/config/agronomy.constants';

export const SUBSTRATE_FACTORS: Record<SubstrateType, number> = {
  tierra_basica: 0.75,
  tierra_premium: 0.90,
  coco: 1.00,
  hidro: 1.15,
  mix: 0.85,
};

export const CULTIVATOR_EXPERIENCE_FACTORS: Record<CultivatorLevel, number> = {
  principiante: 0.50,
  intermedio: 0.70,
  avanzado: 0.90,
  experto: 1.00,
};

export const TRAINING_TECHNIQUE_BONUSES: Record<TrainingTechnique, number> = {
  ninguna: 0.00,
  lst: 0.05,
  topping: 0.08,
  hst: 0.10,
  scrog: 0.15,
  sog: 0.12,
};

export const GENETIC_BASE_YIELD_CATEGORIES: Record<'bajo' | 'medio' | 'alto' | 'ultra', number> = {
  bajo: 250,
  medio: 400,
  alto: 550,
  ultra: 700,
};

/**
 * Calcula el factor de maceta según volumen en litros y tipo de contenedor
 * Coeficientes multiplicadores sobre rendimiento base:
 *   7 L  -> 0.75
 *   11 L -> 1.00 (referencia base, sin cambio)
 *   18 L -> 1.15
 *   25 L -> 1.25
 *   50 L -> 1.40
 */
export function getPotFactor(volumeLiters: number, potType?: PotType): number {
  let baseFactor = 1.00;
  if (volumeLiters <= 7) {
    baseFactor = 0.75;
  } else if (volumeLiters <= 11) {
    baseFactor = 1.00;
  } else if (volumeLiters <= 18) {
    baseFactor = 1.15;
  } else if (volumeLiters <= 25) {
    baseFactor = 1.25;
  } else {
    baseFactor = 1.40;
  }

  // Bonus de oxigenación radicular para geotextiles o macetas de poda radicular
  if (potType === 'air_pot' || potType === 'fabric_pot') {
    baseFactor += 0.05;
  }

  return Number(baseFactor.toFixed(2));
}

/**
 * Calcula el factor de entrenamiento acumulativo con TOPE estricto de 1.30 (Anexo v1.0 Sec 3)
 */
export function calculateTrainingFactor(techniques: TrainingTechnique[] = []): {
  factor: number;
  capHit: boolean;
} {
  if (techniques.length === 0 || techniques.includes('ninguna')) {
    return { factor: 1.00, capHit: false };
  }

  const rawSum = 1.00 + techniques.reduce((acc, t) => acc + (TRAINING_TECHNIQUE_BONUSES[t] || 0), 0);
  const cap = AGRONOMY_CONFIG.limits.trainingFactorCap;

  if (rawSum >= cap) {
    return { factor: cap, capHit: true };
  }

  return { factor: Number(rawSum.toFixed(2)), capHit: false };
}

/**
 * Calcula el factor ambiental sumando bonos con TOPE estricto de 1.00 (Anexo v1.0 Sec 3)
 * Base sin control = 0.70. Bonos: Temp +0.10, HR +0.08, CO2 +0.15.
 */
export function calculateEnvironmentalFactor(controls?: {
  temperature?: boolean;
  humidity?: boolean;
  co2?: boolean;
}): {
  factor: number;
  capHit: boolean;
} {
  const base = AGRONOMY_CONFIG.limits.environmentalBaseWithoutControl; // 0.70
  let bonus = 0;

  if (controls?.temperature) bonus += 0.10;
  if (controls?.humidity) bonus += 0.08;
  if (controls?.co2) bonus += 0.15;

  const raw = base + bonus;
  const cap = AGRONOMY_CONFIG.limits.environmentalFactorCap; // 1.00

  if (raw >= cap) {
    return { factor: cap, capHit: true };
  }

  return { factor: Number(raw.toFixed(2)), capHit: false };
}
