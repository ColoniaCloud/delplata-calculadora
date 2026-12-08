import { YieldInputs, YieldOutputs, YieldAppliedFactors } from '@/features/tools/types/yield';
import { AGRONOMY_CONFIG } from '@/features/tools/config/agronomy.constants';
import {
  SUBSTRATE_FACTORS,
  CULTIVATOR_EXPERIENCE_FACTORS,
  GENETIC_BASE_YIELD_CATEGORIES,
  getPotFactor,
  calculateTrainingFactor,
  calculateEnvironmentalFactor
} from '@/features/tools/config/substrates';
import { calculateLightMetrics } from '@/features/tools/lib/calculations/light';
import { analyzePlantDensity } from '@/features/tools/config/plant-density';

/**
 * Motor central de cálculo de rendimiento de cosecha para DelPlataSeeds Web App v1.0
 * Implementa de forma estricta las especificaciones técnicas y los techos de seguridad del Anexo v1.0.
 */
export function calculateYield(inputs: YieldInputs): YieldOutputs {
  const isOutdoor = inputs.environment === 'outdoor' || inputs.space === 'exterior' || inputs.space === 'balcon';

  // 1. Rendimiento Genético Base (g/m2)
  let baseGeneticsGrams: number;
  if (inputs.manufacturerDeclaredYield && inputs.manufacturerDeclaredYield > 0) {
    // Si el usuario introduce el valor del banco, se aplica el factor de realismo (0.75x)
    baseGeneticsGrams = Math.round(
      inputs.manufacturerDeclaredYield * AGRONOMY_CONFIG.limits.manufacturerRealisticFactor
    );
  } else if (inputs.strainBaseYieldGramsM2 && inputs.strainBaseYieldGramsM2 > 0) {
    baseGeneticsGrams = inputs.strainBaseYieldGramsM2;
  } else {
    const category = inputs.geneticBaseYieldCategory ?? 'medio';
    baseGeneticsGrams = GENETIC_BASE_YIELD_CATEGORIES[category] ?? 400;
  }

  // 2. Factor Luz y Radiación PAR/PPFD
  const lightMetrics = calculateLightMetrics({
    isOutdoor,
    areaM2: inputs.areaM2,
    lightType: inputs.lightType,
    totalWatts: inputs.totalPowerWatts,
    manualPpfd: inputs.manualPpfd,
    outdoorDirectSunHours: inputs.outdoorDirectSunHours,
    outdoorHarvestMonth: inputs.outdoorHarvestMonth,
  });

  // 3. Factor Experiencia
  const experienceFactor = CULTIVATOR_EXPERIENCE_FACTORS[inputs.cultivatorLevel] ?? 0.70;

  // 4. Factor Ambiental (Base 0.70, Bonos, TOPE 1.00 - Anexo v1.0 Sec 3)
  const envResult = calculateEnvironmentalFactor(inputs.environmentalControl);
  const environmentalFactor = envResult.factor;

  // 5. Factor Sustrato
  const substrate = inputs.substrateType ?? 'tierra_premium';
  const substrateFactor = SUBSTRATE_FACTORS[substrate] ?? 0.90;

  // 6. Factor Maceta (Volumen y material)
  const potVolume = inputs.potVolumeLiters ?? (isOutdoor ? 30 : 11);
  const potFactor = getPotFactor(potVolume, inputs.potType);

  // 7. Factor Entrenamiento (Acumulativo, TOPE 1.30 - Anexo v1.0 Sec 3)
  const trainingResult = calculateTrainingFactor(inputs.trainingTechniques);
  const trainingFactor = trainingResult.factor;

  // 8. Multiplicador por Tipo de Semilla (Autofloreciente 0.70x / 0.85x, Regular 1.05x, Feminizada 1.00x)
  let autoflowerMultiplier = 1.00;
  if (inputs.seedType === 'autofloreciente') {
    if (inputs.autoflowerClass === 'high_yield_xxl') {
      autoflowerMultiplier = AGRONOMY_CONFIG.autoflower.highYieldXxlMultiplier; // 0.85
    } else {
      autoflowerMultiplier = AGRONOMY_CONFIG.autoflower.standardMultiplier; // 0.70
    }
  } else if (inputs.seedType === 'regular') {
    autoflowerMultiplier = 1.05;
  }

  // 9. Relación Agronómica entre Superficie Efectiva y Cantidad de Plantas (Densidad Vegetal)
  const hasScrog = inputs.trainingTechniques?.includes('scrog');
  const hasSog = inputs.trainingTechniques?.includes('sog');
  const densityAnalysis = analyzePlantDensity({
    areaM2: inputs.areaM2,
    plantCount: inputs.plantCount,
    potVolumeLiters: potVolume,
    isOutdoor,
    hasScrog,
    hasSog,
  });

  // Cálculo del Rendimiento Bruto por m2 con Factor de Densidad
  const rawGramsPerM2 = 
    baseGeneticsGrams *
    lightMetrics.lightFactor *
    experienceFactor *
    environmentalFactor *
    substrateFactor *
    potFactor *
    trainingFactor *
    autoflowerMultiplier *
    densityAnalysis.densityFactor;

  // 10. Techo Biológico de Seguridad Indoor (Anexo v1.0 Sec 3)
  // Límite estricto general para el MVP: 800 g/m² en indoor.
  let gramsPerM2: number;
  let ceilingApplied = false;

  const ceilingLimit = AGRONOMY_CONFIG.limits.indoorCeilingGramsPerM2;
  if (!isOutdoor && rawGramsPerM2 > ceilingLimit) {
    gramsPerM2 = ceilingLimit;
    ceilingApplied = true;
  } else {
    gramsPerM2 = Number(rawGramsPerM2.toFixed(1));
  }

  // 11. Totales y Eficiencias
  const safeArea = Math.max(0.1, inputs.areaM2);
  const totalGramsEstimated = Math.round(gramsPerM2 * safeArea);

  const safePlantCount = Math.max(1, inputs.plantCount);
  const gramsPerPlant = Math.round(totalGramsEstimated / safePlantCount);

  // Eficiencia g/W
  const safeWatts = Math.max(1, inputs.totalPowerWatts);
  const gramsPerWatt = isOutdoor 
    ? 0 
    : Number((totalGramsEstimated / safeWatts).toFixed(2));

  // 12. Rango de Confianza (Anexo v1.0 Sec 3)
  // Calculado sobre el resultado final limitado: 0.75x a 1.25x
  const confidenceRange = {
    min: Math.round(totalGramsEstimated * AGRONOMY_CONFIG.limits.confidenceRangeMultiplierMin),
    max: Math.round(totalGramsEstimated * AGRONOMY_CONFIG.limits.confidenceRangeMultiplierMax),
  };

  // Disclaimers explicativos
  const disclaimers: string[] = [];
  if (ceilingApplied) {
    disclaimers.push(`Se aplicó el techo biológico de seguridad indoor (${ceilingLimit} g/m²). La combinación teórica de factores superó el potencial físico estándar del cultivo.`);
  }
  if (densityAnalysis.alertMessage) {
    disclaimers.push(densityAnalysis.alertMessage);
  }
  if (envResult.capHit) {
    disclaimers.push('El control ambiental alcanzó el factor de compensación máximo (100%).');
  }
  if (trainingResult.capHit) {
    disclaimers.push('Las técnicas de entrenamiento combinadas alcanzaron el tope acumulativo de seguridad (130%).');
  }
  if (lightMetrics.disclaimer) {
    disclaimers.push(lightMetrics.disclaimer);
  }

  const appliedFactors: YieldAppliedFactors = {
    baseGeneticsGrams,
    lightFactor: lightMetrics.lightFactor,
    ppfdEstimated: lightMetrics.ppfd,
    experienceFactor,
    environmentalFactor,
    environmentalCapHit: envResult.capHit,
    substrateFactor,
    potFactor,
    trainingFactor,
    trainingCapHit: trainingResult.capHit,
    autoflowerMultiplier,
    densityFactor: densityAnalysis.densityFactor,
  };

  return {
    totalGramsEstimated,
    gramsPerM2,
    gramsPerPlant,
    gramsPerWatt,
    confidenceRange,
    appliedFactors,
    densityAnalysis,
    rawGramsPerM2: Number(rawGramsPerM2.toFixed(1)),
    ceilingApplied,
    confidenceLevel: isOutdoor ? 'baja' : (inputs.manualPpfd ? 'alta' : 'media'),
    disclaimers,
  };
}
