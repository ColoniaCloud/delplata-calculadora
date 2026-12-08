import {
  GrowEnvironment,
  GrowSpace,
  LightType,
  SeedType,
  DominantSpecies,
  CultivatorLevel,
  SubstrateType,
  PotType,
  TrainingTechnique
} from '@/features/tools/types/agronomy';

export interface YieldInputs {
  // Modo Simple
  environment: GrowEnvironment;
  space: GrowSpace;
  areaM2: number;
  plantCount: number;
  lightType: LightType;
  totalPowerWatts: number;
  seedType: SeedType;
  dominantSpecies: DominantSpecies;
  cultivatorLevel: CultivatorLevel;

  // Modo Avanzado (opcionales con valores calculados o por defecto)
  dimensions?: {
    widthCm: number;
    lengthCm: number;
    heightCm: number;
  };
  manualPpfd?: number;
  photoperiodHours?: number; // 12 a 20h
  canopyDistanceCm?: number;
  hasReflector?: boolean;
  potType?: PotType;
  potVolumeLiters?: number;
  substrateType?: SubstrateType;
  geneticBaseYieldCategory?: 'bajo' | 'medio' | 'alto' | 'ultra';
  strainBaseYieldGramsM2?: number; // rendimiento base exacto de la genética seleccionada del catálogo
  manufacturerDeclaredYield?: number; // en g/m2 si el usuario carga el dato de la semilla
  floweringWeeks?: number;
  trainingTechniques?: TrainingTechnique[];
  environmentalControl?: {
    temperature: boolean;
    humidity: boolean;
    co2: boolean;
  };

  // Específico Exterior (Anexo v1.0 Sec 4)
  outdoorDirectSunHours?: number;
  outdoorHarvestMonth?: number; // 1 = Enero ... 12 = Diciembre
  
  // Específico Autoflorecientes (Anexo v1.0 Sec 5)
  autoflowerClass?: 'standard' | 'high_yield_xxl' | 'unknown';
}

export type { PlantDensityAnalysis } from '@/features/tools/config/plant-density';
import type { PlantDensityAnalysis } from '@/features/tools/config/plant-density';

export interface YieldAppliedFactors {
  baseGeneticsGrams: number;
  lightFactor: number;
  ppfdEstimated: number;
  experienceFactor: number;
  environmentalFactor: number; // Base 0.70, bonos sumables, TOPE 1.00
  environmentalCapHit: boolean;
  substrateFactor: number;
  potFactor: number;
  trainingFactor: number;      // Acumulativo, TOPE 1.30
  trainingCapHit: boolean;
  autoflowerMultiplier: number;
  densityFactor: number;       // Factor de densidad y correlación de espacio
}

export interface YieldOutputs {
  totalGramsEstimated: number;
  gramsPerM2: number;
  gramsPerPlant: number;
  gramsPerWatt: number;
  confidenceRange: {
    min: number; // 0.75x
    max: number; // 1.25x
  };
  appliedFactors: YieldAppliedFactors;
  densityAnalysis: PlantDensityAnalysis;
  rawGramsPerM2: number;        // Resultado bruto sin aplicar techo biológico
  ceilingApplied: boolean;      // true si rawGramsPerM2 superó 800 g/m2
  confidenceLevel: 'alta' | 'media' | 'baja';
  disclaimers: string[];
}
