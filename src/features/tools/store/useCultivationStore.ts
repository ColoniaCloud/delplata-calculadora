import { create } from 'zustand';
import { YieldInputs, YieldOutputs } from '@/features/tools/types/yield';
import { EcPhInputs, EcPhOutputs } from '@/features/tools/types/ec-ph';
import { IrrigationInputs, IrrigationOutputs } from '@/features/tools/types/irrigation';
import { UiMode, EcUnit } from '@/features/tools/types/agronomy';
import { BRAND_SCHEDULES } from '@/features/tools/config/nutrient-schedules';
import { withBasePath } from '@/features/tools/lib/base-path';

// Estado inicial por defecto para Rendimiento
const initialYieldInputs: YieldInputs = {
  environment: 'indoor',
  space: 'carpa',
  areaM2: 1.0,
  plantCount: 4,
  lightType: 'led',
  totalPowerWatts: 300,
  seedType: 'feminizada',
  dominantSpecies: 'hibrida',
  cultivatorLevel: 'intermedio',
  dimensions: { widthCm: 100, lengthCm: 100, heightCm: 200 },
  potType: 'fabric_pot',
  potVolumeLiters: 11,
  substrateType: 'tierra_premium',
  geneticBaseYieldCategory: 'medio',
  floweringWeeks: 9,
  trainingTechniques: ['lst'],
  environmentalControl: {
    temperature: true,
    humidity: false,
    co2: false,
  },
  outdoorDirectSunHours: 8,
  outdoorHarvestMonth: 4,
};

// Salida inicial precalculada estática (las fórmulas reales residen únicamente en el servidor)
const initialYieldOutputs: YieldOutputs = {
  totalGramsEstimated: 186,
  gramsPerM2: 186,
  gramsPerPlant: 47,
  gramsPerWatt: 0.62,
  confidenceRange: { min: 140, max: 233 },
  appliedFactors: {
    baseGeneticsGrams: 425,
    lightFactor: 0.65,
    ppfdEstimated: 450,
    experienceFactor: 0.85,
    environmentalFactor: 0.8,
    environmentalCapHit: false,
    substrateFactor: 1,
    potFactor: 0.9,
    trainingFactor: 1.1,
    trainingCapHit: false,
    autoflowerMultiplier: 1,
    densityFactor: 1,
  },
  densityAnalysis: {
    status: 'optima',
    areaPerPlantM2: 0.25,
    recommendedMinPlants: 3,
    recommendedMaxPlants: 5,
    recommendedMinAreaM2: 0.72,
    densityFactor: 1.0,
  },
  rawGramsPerM2: 393,
  ceilingApplied: false,
  confidenceLevel: 'alta',
  disclaimers: [
    'Las estimaciones corresponden a peso seco manicurado.',
    'Resultados reales sujetos a estabilidad ambiental, sanidad vegetal y fenotipo específico.',
  ],
};

// Estado inicial por defecto para EC / pH
const initialEcPhInputs: EcPhInputs = {
  stage: 'vegetativo',
  cycleWeek: 3,
  substrateType: 'tierra',
  baseWaterType: 'red',
  baseWaterEc: 0.35,
  baseWaterPh: 7.2,
  seedType: 'feminizada',
  dominantSpecies: 'hibrida',
  feedingSensitivity: 'standard',
};

const initialEcPhOutputs: EcPhOutputs = {
  targetEc: { min: 1.0, max: 1.4, optimal: 1.2 },
  targetPh: { min: 6.0, max: 6.8, optimal: 6.3, optimalMin: 6.2, optimalMax: 6.5 },
  netNutrientEcToAdd: { min: 0.65, max: 1.05, optimal: 0.85 },
  alerts: [],
  phCorrection: {
    status: 'necesita_bajar',
    deltaPh: -1.0,
    targetPhSuggested: 6.2,
    guidanceSteps: [
      'Agregar corrector pH Down (ácido fosfórico o cítrico) en dosis progresivas.',
      'Mezclar vigorosamente, reposar 5 minutos y volver a medir el pH.',
    ],
    educationalInitialDoseMlPerLiter: 0.2,
    disclaimer: 'Orientativo: titular siempre gota a gota según alcalinidad (KH) del agua.',
  },
  weeklyCycleTable: [
    { week: 1, stageName: 'Germinación / Enraizamiento', ecMin: 0.4, ecMax: 0.6, ecOptimal: 0.5, phMin: 5.8, phMax: 6.2, phOptimal: 6.0 },
    { week: 2, stageName: 'Plántula', ecMin: 0.6, ecMax: 0.9, ecOptimal: 0.75, phMin: 5.9, phMax: 6.3, phOptimal: 6.1 },
    { week: 3, stageName: 'Vegetativo Temprano', ecMin: 1.0, ecMax: 1.3, ecOptimal: 1.15, phMin: 6.0, phMax: 6.4, phOptimal: 6.2 },
    { week: 4, stageName: 'Vegetativo Pleno', ecMin: 1.1, ecMax: 1.5, ecOptimal: 1.3, phMin: 6.0, phMax: 6.5, phOptimal: 6.2 },
    { week: 5, stageName: 'Pre-Floración / Transición', ecMin: 1.3, ecMax: 1.6, ecOptimal: 1.45, phMin: 6.1, phMax: 6.5, phOptimal: 6.3 },
    { week: 6, stageName: 'Floración Temprana', ecMin: 1.4, ecMax: 1.8, ecOptimal: 1.6, phMin: 6.2, phMax: 6.6, phOptimal: 6.4 },
    { week: 7, stageName: 'Floración Media (Engorde I)', ecMin: 1.6, ecMax: 2.0, ecOptimal: 1.8, phMin: 6.2, phMax: 6.6, phOptimal: 6.4 },
    { week: 8, stageName: 'Floración Media (Engorde II)', ecMin: 1.7, ecMax: 2.1, ecOptimal: 1.9, phMin: 6.2, phMax: 6.6, phOptimal: 6.4 },
    { week: 9, stageName: 'Floración Tardía (Maduración)', ecMin: 1.4, ecMax: 1.8, ecOptimal: 1.6, phMin: 6.2, phMax: 6.6, phOptimal: 6.4 },
    { week: 10, stageName: 'Lavado de Raíces (Flush)', ecMin: 0.2, ecMax: 0.4, ecOptimal: 0.3, phMin: 6.0, phMax: 6.5, phOptimal: 6.2 },
  ],
};

// Estado inicial por defecto para Riego / Nutrientes
const initialIrrigationInputs: IrrigationInputs = {
  potVolumeLiters: 11,
  substrateType: 'tierra',
  plantSize: 'mediana',
  plantCount: 4,
  phase: 'vegetativo',
  nutrientBrand: 'biobizz',
  startDate: new Date().toISOString().split('T')[0]!,
  temperatureC: 24,
  relativeHumidity: 50,
  nutritionType: 'organica',
  weekTarget: 'crecimiento_agresivo',
  baseWaterEc: 0.35,
  feedingSensitivity: 'standard',
  applySafetyDose: true,
};

const initialIrrigationOutputs: IrrigationOutputs = {
  litersPerWateringPerPlant: 2.2,
  litersTotalBatch: 8.8,
  wateringFrequencyDays: 3,
  wateringsPerWeekEstimated: 2.3,
  currentWeekNumber: 1,
  currentWeekNutrients: [],
  estimatedMixEc: 0.85,
  wateringPattern: {
    nutrientWaterings: 1,
    cleanWaterings: 1,
    description: '1 riego con nutrientes / 1 riego solo agua',
  },
  appliedFactors: {
    phaseFactor: 0.2,
    substrateFactor: 1.0,
    sizeFactor: 1.0,
    tempFactor: 1.0,
    humidityFactor: 1.0,
    safetyFactor: 0.65,
  },
  weeklyCalendar: [],
  alerts: [],
  observationChecklist: {
    potWeightOk: true,
    depthMoistureOk: true,
    foliarTurgorOk: true,
    drainageTargetPercent: '10-15% de escurrimiento en tierra',
  },
  confidenceLevel: 'alta',
  isHydroponic: false,
};

let activeCalcRequestId = 0;
let calcDebounceTimer: ReturnType<typeof setTimeout> | null = null;
let activeCalcAbortController: AbortController | null = null;
let inFlightCalcPayload: {
  yieldInputs?: YieldInputs;
  ecPhInputs?: EcPhInputs;
  irrigationInputs?: IrrigationInputs;
} = {};
let pendingCalcPayload: {
  yieldInputs?: YieldInputs;
  ecPhInputs?: EcPhInputs;
  irrigationInputs?: IrrigationInputs;
} = {};

function syncServerCalculations(
  payload: {
    yieldInputs?: YieldInputs;
    ecPhInputs?: EcPhInputs;
    irrigationInputs?: IrrigationInputs;
  },
  set: (partial: Partial<CultivationStoreState>) => void,
  immediate = false
) {
  if (typeof window === 'undefined') return;

  pendingCalcPayload = {
    ...inFlightCalcPayload,
    ...pendingCalcPayload,
    ...payload,
  };

  if (calcDebounceTimer) {
    clearTimeout(calcDebounceTimer);
    calcDebounceTimer = null;
  }

  const executeFetch = async () => {
    const batchPayload = pendingCalcPayload;
    pendingCalcPayload = {};
    inFlightCalcPayload = batchPayload;

    if (activeCalcAbortController) {
      activeCalcAbortController.abort();
    }
    const controller = new AbortController();
    activeCalcAbortController = controller;
    const reqId = ++activeCalcRequestId;

    try {
      const res = await fetch(withBasePath('/api/calculate'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-delplata-client': 'v4.2',
        },
        body: JSON.stringify({
          action: 'calculateState',
          ...batchPayload,
        }),
        signal: controller.signal,
      });
      if (!res.ok || reqId !== activeCalcRequestId) return;
      const data = await res.json();
      inFlightCalcPayload = {};
      const updates: Partial<CultivationStoreState> = {};
      if (data.yieldOutputs) updates.yieldOutputs = data.yieldOutputs;
      if (data.ecPhOutputs) updates.ecPhOutputs = data.ecPhOutputs;
      if (data.irrigationOutputs) updates.irrigationOutputs = data.irrigationOutputs;
      if (Object.keys(updates).length > 0) {
        set(updates);
      }
    } catch {
      // Fallback silencioso a la última salida válida en memoria (o abort por nuevo cambio)
    }
  };

  if (immediate) {
    executeFetch();
  } else {
    calcDebounceTimer = setTimeout(executeFetch, 150);
  }
}

interface CultivationStoreState {
  // Preferencias de UI
  uiMode: UiMode;
  ecUnit: EcUnit;
  setUiMode: (mode: UiMode) => void;
  setEcUnit: (unit: EcUnit) => void;

  // Calculadora de Rendimiento
  yieldInputs: YieldInputs;
  yieldOutputs: YieldOutputs;
  updateYieldInputs: (partial: Partial<YieldInputs>) => void;

  // Calculadora de EC / pH
  ecPhInputs: EcPhInputs;
  ecPhOutputs: EcPhOutputs;
  updateEcPhInputs: (partial: Partial<EcPhInputs>) => void;

  // Calculadora de Riego / Nutrientes
  irrigationInputs: IrrigationInputs;
  irrigationOutputs: IrrigationOutputs;
  updateIrrigationInputs: (partial: Partial<IrrigationInputs>) => void;

  // Selección de Genética (cruce con Rendimiento)
  selectedStrainId: string | null;
  selectStrain: (strain: {
    id: string;
    seedType: 'feminizada' | 'autofloreciente' | 'regular';
    dominantSpecies: 'indica' | 'sativa' | 'hibrida';
    floweringWeeks: number;
    baseYieldGramsM2: number;
    feedingSensitivity?: 'low' | 'standard' | 'heavy' | 'unknown';
  }) => void;

  // Acciones de Reseteo
  resetAll: () => void;
}

export const useCultivationStore = create<CultivationStoreState>((set, get) => {
  // Hidratación inicial desde el motor servidor al montar en cliente
  if (typeof window !== 'undefined') {
    setTimeout(() => {
      syncServerCalculations(
        {
          yieldInputs: initialYieldInputs,
          ecPhInputs: initialEcPhInputs,
          irrigationInputs: initialIrrigationInputs,
        },
        set,
        true
      );
    }, 0);
  }

  return {
    uiMode: 'simple',
    ecUnit: 'mS/cm',

    setUiMode: (uiMode) => set({ uiMode }),
    setEcUnit: (ecUnit) => set({ ecUnit }),

    // 1. Rendimiento
    yieldInputs: initialYieldInputs,
    yieldOutputs: initialYieldOutputs,

    updateYieldInputs: (partial) => {
      const currentInputs = get().yieldInputs;
      const newInputs = { ...currentInputs, ...partial };

      const currentEcPh = get().ecPhInputs;
      const currentIrrigation = get().irrigationInputs;

      let propagatedSubstrate: 'tierra' | 'coco' | 'hidro' | 'aeroponico' = currentEcPh.substrateType;
      let irrigationSubstrate: 'tierra' | 'coco' | 'hidro' = currentIrrigation.substrateType;

      if (newInputs.substrateType) {
        if (newInputs.substrateType.includes('tierra') || newInputs.substrateType === 'mix') {
          propagatedSubstrate = 'tierra';
          irrigationSubstrate = 'tierra';
        } else if (newInputs.substrateType === 'coco') {
          propagatedSubstrate = 'coco';
          irrigationSubstrate = 'coco';
        } else if (newInputs.substrateType === 'hidro') {
          propagatedSubstrate = 'hidro';
          irrigationSubstrate = 'hidro';
        }
      }

      const ecPhChanged =
        currentEcPh.seedType !== newInputs.seedType ||
        currentEcPh.dominantSpecies !== newInputs.dominantSpecies ||
        currentEcPh.substrateType !== propagatedSubstrate;

      const updatedEcPhInputs: EcPhInputs = ecPhChanged
        ? {
            ...currentEcPh,
            seedType: newInputs.seedType,
            dominantSpecies: newInputs.dominantSpecies,
            substrateType: propagatedSubstrate,
          }
        : currentEcPh;

      const nextPotVol = newInputs.potVolumeLiters || currentIrrigation.potVolumeLiters;
      const nextPlantCount = Math.min(100, newInputs.plantCount || currentIrrigation.plantCount);
      const irrigationChanged =
        currentIrrigation.potVolumeLiters !== nextPotVol ||
        currentIrrigation.plantCount !== nextPlantCount ||
        currentIrrigation.substrateType !== irrigationSubstrate;

      const updatedIrrigationInputs: IrrigationInputs = irrigationChanged
        ? {
            ...currentIrrigation,
            potVolumeLiters: nextPotVol,
            plantCount: nextPlantCount,
            substrateType: irrigationSubstrate,
          }
        : currentIrrigation;

      set({
        yieldInputs: newInputs,
        ecPhInputs: updatedEcPhInputs,
        irrigationInputs: updatedIrrigationInputs,
      });

      syncServerCalculations(
        {
          yieldInputs: newInputs,
          ...(ecPhChanged ? { ecPhInputs: updatedEcPhInputs } : {}),
          ...(irrigationChanged ? { irrigationInputs: updatedIrrigationInputs } : {}),
        },
        set
      );
    },

    // 2. EC / pH
    ecPhInputs: initialEcPhInputs,
    ecPhOutputs: initialEcPhOutputs,

    updateEcPhInputs: (partial) => {
      const current = get().ecPhInputs;
      const stageWeekMap: Record<string, number> = {
        germinacion: 1,
        plantula: 2,
        vegetativo: 4,
        floracion_temprana: 7,
        floracion_media: 9,
        floracion_tardia: 11,
        flush: 12,
      };
      const nextStage = partial.stage ?? current.stage;
      const nextCycleWeek =
        partial.cycleWeek ?? (partial.stage ? stageWeekMap[nextStage] ?? current.cycleWeek : current.cycleWeek);

      const newInputs: EcPhInputs = { ...current, ...partial, cycleWeek: nextCycleWeek };

      const currentIrr = get().irrigationInputs;
      let updatedIrr = currentIrr;
      const irrChanged = newInputs.baseWaterEc !== currentIrr.baseWaterEc;

      if (irrChanged) {
        updatedIrr = { ...currentIrr, baseWaterEc: newInputs.baseWaterEc };
      }

      set({
        ecPhInputs: newInputs,
        irrigationInputs: updatedIrr,
      });

      syncServerCalculations(
        {
          ecPhInputs: newInputs,
          ...(irrChanged ? { irrigationInputs: updatedIrr } : {}),
        },
        set
      );
    },

    // 3. Riego / Nutrientes
    irrigationInputs: initialIrrigationInputs,
    irrigationOutputs: initialIrrigationOutputs,

    updateIrrigationInputs: (partial) => {
      const current = get().irrigationInputs;
      const newInputs: IrrigationInputs = { ...current, ...partial };
      if (partial.nutrientBrand && partial.nutrientBrand !== current.nutrientBrand) {
        const brandDef = BRAND_SCHEDULES[partial.nutrientBrand];
        if (brandDef && !partial.nutritionType) {
          newInputs.nutritionType = brandDef.defaultNutritionType;
        }
        // Al cambiar de marca, reiniciar los productos activos para evitar IDs obsoletos de la marca anterior
        if (!partial.selectedProducts) {
          newInputs.selectedProducts = undefined;
        }
      }

      set({
        irrigationInputs: newInputs,
      });

      syncServerCalculations({ irrigationInputs: newInputs }, set);
    },

    // 4. Selector de Genética
    selectedStrainId: null,
    selectStrain: (strain) => {
      const currentYield = get().yieldInputs;
      const currentEcPh = get().ecPhInputs;
      const currentIrr = get().irrigationInputs;

      let baseYieldCategory: 'bajo' | 'medio' | 'alto' | 'ultra' = 'medio';
      if (strain.baseYieldGramsM2 >= 650) baseYieldCategory = 'ultra';
      else if (strain.baseYieldGramsM2 >= 550) baseYieldCategory = 'alto';
      else if (strain.baseYieldGramsM2 >= 450) baseYieldCategory = 'medio';
      else baseYieldCategory = 'bajo';

      const newYieldInputs: YieldInputs = {
        ...currentYield,
        seedType: strain.seedType,
        dominantSpecies: strain.dominantSpecies,
        floweringWeeks: strain.floweringWeeks,
        geneticBaseYieldCategory: baseYieldCategory,
        strainBaseYieldGramsM2: strain.baseYieldGramsM2,
        manufacturerDeclaredYield: undefined,
      };

      const newEcPhInputs: EcPhInputs = {
        ...currentEcPh,
        seedType: strain.seedType,
        dominantSpecies: strain.dominantSpecies,
        feedingSensitivity: strain.feedingSensitivity || 'standard',
      };

      const newIrrInputs: IrrigationInputs = {
        ...currentIrr,
        feedingSensitivity: strain.feedingSensitivity || 'standard',
      };

      set({
        selectedStrainId: strain.id,
        yieldInputs: newYieldInputs,
        ecPhInputs: newEcPhInputs,
        irrigationInputs: newIrrInputs,
      });

      syncServerCalculations(
        {
          yieldInputs: newYieldInputs,
          ecPhInputs: newEcPhInputs,
          irrigationInputs: newIrrInputs,
        },
        set,
        true
      );
    },

    // Reset total
    resetAll: () => {
      set({
        selectedStrainId: null,
        yieldInputs: initialYieldInputs,
        yieldOutputs: initialYieldOutputs,
        ecPhInputs: initialEcPhInputs,
        ecPhOutputs: initialEcPhOutputs,
        irrigationInputs: initialIrrigationInputs,
        irrigationOutputs: initialIrrigationOutputs,
      });

      syncServerCalculations(
        {
          yieldInputs: initialYieldInputs,
          ecPhInputs: initialEcPhInputs,
          irrigationInputs: initialIrrigationInputs,
        },
        set,
        true
      );
    },
  };
});
