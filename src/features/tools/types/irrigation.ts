// Tipos para Calculadora de Riego y Fertirrigación v1.0
import { GrowthStage, SubstrateType, FeedingSensitivity } from '@/features/tools/types/agronomy';

export type PlantSize = 'pequena' | 'mediana' | 'grande' | 'xl';

export type IrrigationSubstrate = 'tierra' | 'coco' | 'hidro';

export type IrrigationPhase = 'vegetativo' | 'floracion' | 'flush';

export type NutrientBrand = 
  | 'biobizz' 
  | 'plagron' 
  | 'canna' 
  | 'advanced_nutrients' 
  | 'generico';

export type NutritionType = 'organica' | 'mineral' | 'mixta';

export type WeekTarget = 
  | 'crecimiento_agresivo' 
  | 'mantenimiento' 
  | 'engorde' 
  | 'maduracion' 
  | 'limpieza';

export interface IrrigationInputs {
  // Simple Mode
  potVolumeLiters: number;          // 1L - 100L
  substrateType: IrrigationSubstrate;
  plantSize: PlantSize;
  plantCount: number;               // Stepper
  phase: IrrigationPhase;
  nutrientBrand: NutrientBrand;
  startDate: string;                // YYYY-MM-DD

  // Advanced Mode (opcionales)
  currentWeek?: number;             // Semana activa actual (1-12)
  temperatureC?: number;            // 15°C - 35°C (default 24)
  relativeHumidity?: number;        // 20% - 80% (default 50)
  nutritionType?: NutritionType;    // default dependiente de marca
  weekTarget?: WeekTarget;
  selectedProducts?: string[];      // IDs de productos seleccionados
  baseWaterEc?: number;             // mS/cm (default 0.35)
  runoffEc?: number;                // mS/cm (opcional)
  feedingSensitivity?: FeedingSensitivity;
  applySafetyDose?: boolean;        // Default true: Dosis de Seguridad (60-70%)
}

export interface NutrientDoseItem {
  productId: string;
  productName: string;
  manufacturerDoseMlPerL: number;
  safetyDoseMlPerL: number;
  appliedDoseMlPerL: number;
  totalMlPerWatering: number;       // ml totales para la mezcla (dosis * litros)
  ecContribution: number;           // aporte estimado en mS/cm
}

export interface WeeklyCalendarWeek {
  weekNumber: number;
  phase: IrrigationPhase;
  stageName: string;
  startDate: string;                // Formato ISO / legible
  endDate: string;
  litersPerPlant: number;
  litersTotalBatch: number;
  wateringFrequencyDays: number;
  wateringsPerWeek: number;
  pattern: {
    nutrientWaterings: number;      // ej: 1
    cleanWaterings: number;         // ej: 2
    description: string;
  };
  nutrients: NutrientDoseItem[];
  estimatedMixEc: number;           // EC estimada total (nutrientes + base)
  targetEcMin: number;
  targetEcMax: number;
  isFlushWeek: boolean;
  notes: string[];
}

export interface IrrigationObservationChecklist {
  potWeightOk: boolean;            // Maceta se siente liviana antes de regar
  depthMoistureOk: boolean;        // Sustrato seco a 3-5cm de profundidad
  foliarTurgorOk: boolean;         // Hojas en ángulo adecuado (sin marchitamiento ni garra)
  drainageTargetPercent: string;   // "10-20% de escurrimiento" en coco / tierra
}

export interface IrrigationOutputs {
  litersPerWateringPerPlant: number;
  litersTotalBatch: number;         // litros por planta * cantidad de plantas
  wateringFrequencyDays: number;
  wateringsPerWeekEstimated: number;
  
  // Dosis para la semana activa actual
  currentWeekNumber: number;
  currentWeekNutrients: NutrientDoseItem[];
  estimatedMixEc: number;
  wateringPattern?: {
    nutrientWaterings: number;
    cleanWaterings: number;
    description: string;
  };
  
  // Factores aplicados
  appliedFactors: {
    phaseFactor: number;
    substrateFactor: number;
    sizeFactor: number;
    tempFactor: number;
    humidityFactor: number;
    safetyFactor: number;           // 0.65
  };
  
  // Calendario completo de 10-12 semanas
  weeklyCalendar: WeeklyCalendarWeek[];
  
  // Alertas agronómicas y recomendaciones
  alerts: {
    type: 'info' | 'warning' | 'danger';
    title: string;
    message: string;
  }[];
  
  // Verificaciones agronómicas obligatorias (Anexo v1.0 Sec 9)
  observationChecklist: IrrigationObservationChecklist;
  confidenceLevel: 'alta' | 'media' | 'baja';
  isHydroponic: boolean;
}
