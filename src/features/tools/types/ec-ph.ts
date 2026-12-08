import {
  GrowthStage,
  BaseWaterType,
  SeedType,
  DominantSpecies,
  FeedingSensitivity
} from '@/features/tools/types/agronomy';

export interface EcPhInputs {
  // Modo Simple
  stage: GrowthStage;
  cycleWeek: number;
  substrateType: 'tierra' | 'coco' | 'hidro' | 'aeroponico';
  baseWaterType: BaseWaterType;
  baseWaterEc: number; // en mS/cm
  baseWaterPh: number;
  seedType: SeedType;
  dominantSpecies: DominantSpecies;
  feedingSensitivity: FeedingSensitivity;

  // Modo Avanzado
  runoffEc?: number;
  runoffPh?: number;
}

export type AlertSeverity = 'info' | 'warning' | 'danger';

export interface EcPhAlert {
  id: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  recommendation: string;
}

export interface WeeklyEcPhTarget {
  week: number;
  stageName: string;
  ecMin: number;
  ecMax: number;
  ecOptimal: number;
  phMin: number;
  phMax: number;
  phOptimal: number;
}

export interface EcPhOutputs {
  targetEc: {
    min: number;
    max: number;
    optimal: number;
  };
  targetPh: {
    min: number;
    max: number;
    optimal: number;
    optimalMin: number;
    optimalMax: number;
  };
  netNutrientEcToAdd: {
    min: number;
    max: number;
    optimal: number;
  };
  alerts: EcPhAlert[];
  phCorrection: {
    status: 'optimo' | 'necesita_bajar' | 'necesita_subir';
    deltaPh: number;
    targetPhSuggested: number;
    guidanceSteps: string[];
    educationalInitialDoseMlPerLiter?: number; // Punto de partida orientativo 0.2 ml/L (Anexo v1.0 Sec 6)
    disclaimer: string;
  };
  weeklyCycleTable: WeeklyEcPhTarget[];
}
