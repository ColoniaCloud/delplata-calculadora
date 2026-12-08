// Motor de cálculo de Riego y Fertirrigación para DelPlataSeeds Web App v1.0
// Conforme a especificaciones de Doc 1 y Anexo Agronómico v1.0 (Sec 7, 8, 9, 10)

import {
  IrrigationInputs,
  IrrigationOutputs,
  IrrigationPhase,
  IrrigationSubstrate,
  NutrientDoseItem,
  NutritionType,
  WeekTarget,
  WeeklyCalendarWeek,
  IrrigationObservationChecklist,
} from '@/features/tools/types/irrigation';
import { BRAND_SCHEDULES, BrandScheduleDefinition, ProductDefinition } from '@/features/tools/config/nutrient-schedules';

// Factores de Fase
export const PHASE_FACTORS: Record<IrrigationPhase, number> = {
  vegetativo: 0.20,
  floracion: 0.25,
  flush: 0.30,
};

// Factores de Sustrato (Anexo Sec 9: tierra 1.0, coco 0.8, hidro continuo)
export const SUBSTRATE_FACTORS: Record<string, number> = {
  tierra: 1.0,
  coco: 0.8,
  hidro: 0.0,
};

// Factores de Tamaño de Planta
export const SIZE_FACTORS = {
  pequena: 0.7,
  mediana: 1.0,
  grande: 1.3,
  xl: 1.6,
};

// Factores de Frecuencia por Temperatura Ambiente
export function getTemperatureFactor(tempC: number): number {
  if (tempC < 20) return 1.5;
  if (tempC <= 25) return 1.0;
  if (tempC <= 30) return 0.8;
  return 0.6; // > 30°C evaporación rápida
}

// Factores de Frecuencia por Humedad Relativa
export function getHumidityFactor(hrPercent: number): number {
  if (hrPercent < 40) return 0.7; // Ambiente seco -> seca más rápido
  if (hrPercent <= 60) return 1.0;
  return 1.3; // Ambiente húmedo -> seca más lento
}

// Función auxiliar para calcular la semana activa del ciclo (1 a 12) según la fecha de inicio.
// Si la fecha de inicio es futura respecto a hoy, retorna 0 (sin semana activa).
export function calculateActiveWeekFromStartDate(startDateStr?: string): number {
  if (!startDateStr) return 1;
  const parts = startDateStr.split('-');
  if (parts.length !== 3) return 1;
  const year = parseInt(parts[0]!, 10);
  const month = parseInt(parts[1]!, 10) - 1;
  const day = parseInt(parts[2]!, 10);
  if (isNaN(year) || isNaN(month) || isNaN(day)) return 1;

  const start = new Date(year, month, day);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const diffMs = today.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return 0;
  }

  const week = Math.floor(diffDays / 7) + 1;
  return Math.min(12, week);
}

// Evaluación de Humedad Relativa (HR) por etapa fenológica
export {
  type HrZoneStatus,
  type HrStageKey,
  type HrStageEvaluation,
  resolveHrStageKey,
  evaluateRelativeHumidityByStage,
} from '@/features/tools/lib/hr-alerts';
import { resolveHrStageKey, evaluateRelativeHumidityByStage } from '@/features/tools/lib/hr-alerts';

function addDaysToDate(dateString: string, daysToAdd: number): string {
  try {
    const parts = dateString.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0]!, 10);
      const month = parseInt(parts[1]!, 10) - 1;
      const day = parseInt(parts[2]!, 10);
      const d = new Date(year, month, day);
      d.setDate(d.getDate() + daysToAdd);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const dayStr = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${dayStr}`;
    }
  } catch {
    // fallback
  }
  return dateString;
}

/**
 * Multiplicador de dosis según el Objetivo Semanal (weekTarget) y el rol del producto.
 * - mantenimiento (o no definido): 1.00x (dosis estándar de referencia)
 * - crecimiento_agresivo: 1.15x en bases de crecimiento/raíces, 1.10x en estimuladores (+10% a +15% vigor)
 * - engorde: 1.25x en boosters PK, 1.15x en bases de floración, 1.10x resto (+15% a +25% P-K)
 * - maduracion: 0.80x en bases NPK (-20% sales) y 1.20x en estimuladores/enzimas (+20% terpenos/resina)
 * - limpieza: 0.00x (solo agua limpia)
 */
export function getWeekTargetDoseMultiplier(
  weekTarget?: WeekTarget,
  role?: ProductDefinition['role']
): number {
  if (!weekTarget || weekTarget === 'mantenimiento') return 1.0;
  if (weekTarget === 'limpieza') return 0.0;

  if (weekTarget === 'crecimiento_agresivo') {
    if (role === 'base_grow' || role === 'base_micro' || role === 'roots') return 1.15;
    return 1.10;
  }

  if (weekTarget === 'engorde') {
    if (role === 'booster_pk') return 1.25;
    if (role === 'base_bloom') return 1.15;
    return 1.10;
  }

  if (weekTarget === 'maduracion') {
    if (role === 'stimulator' || role === 'enzymes') return 1.20;
    return 0.80;
  }

  return 1.0;
}

/**
 * Configuración agronómica según la Formulación Nutricional (nutritionType):
 * - Ajusta el factor de impacto en EC (conductividad iónica libre en solución)
 * - Define el patrón de intercalado Agua vs. Nutrientes
 * - Define el porcentaje objetivo de drenaje (runoff) y umbral de EC seguro
 */
export function getNutritionTypeConfig(
  nutritionType: NutritionType | undefined,
  defaultBrandType: NutritionType,
  substrateType: IrrigationSubstrate,
  wateringsPerWeek: number,
  isFlush: boolean
): {
  effectiveType: NutritionType;
  ecFactor: number;
  pattern: {
    nutrientWaterings: number;
    cleanWaterings: number;
    description: string;
  };
  drainageTargetPercent: string;
  maxSafeEc: number;
} {
  const effectiveType: NutritionType = nutritionType || defaultBrandType;

  // Si el usuario seleccionó explícitamente el tipo de formulación, aplicamos su factor de disociación iónica
  const ecFactor =
    nutritionType === 'organica'
      ? 0.85
      : nutritionType === 'mineral'
      ? 1.15
      : 1.0;

  let pattern: { nutrientWaterings: number; cleanWaterings: number; description: string };

  if (isFlush) {
    pattern = {
      nutrientWaterings: 0,
      cleanWaterings: substrateType === 'hidro' ? 1 : Math.max(1, Math.round(wateringsPerWeek)),
      description:
        substrateType === 'hidro'
          ? '100% Agua limpia declorada / ósmosis en depósito (lavado final)'
          : '100% Agua limpia declorada / ósmosis sin fertilizantes',
    };
  } else if (substrateType === 'hidro') {
    pattern = {
      nutrientWaterings: 7,
      cleanWaterings: 0,
      description: 'Recirculación continua 24/7 en depósito (renovación completa cada 7 días)',
    };
  } else if (substrateType === 'coco') {
    if (effectiveType === 'organica') {
      pattern = {
        nutrientWaterings: Math.max(1, Math.round(wateringsPerWeek) - 1),
        cleanWaterings: 1,
        description: 'Coco Orgánico: Fertirrigación continua con 1 riego semanal de agua/enzimas (5-10% drenaje)',
      };
    } else if (effectiveType === 'mixta') {
      pattern = {
        nutrientWaterings: Math.max(1, Math.round(wateringsPerWeek) - 1),
        cleanWaterings: 1,
        description: 'Coco Bio-Mineral: Fertirrigación casi continua intercalando 1 riego ligero de agua (10-15% drenaje)',
      };
    } else {
      pattern = {
        nutrientWaterings: Math.max(1, Math.round(wateringsPerWeek)),
        cleanWaterings: 0,
        description: 'Coco Mineral: Fertirrigación en cada riego con 15-20% de drenaje obligatorio para evitar sales',
      };
    }
  } else {
    if (effectiveType === 'organica') {
      pattern = {
        nutrientWaterings: 2,
        cleanWaterings: 1,
        description: '2 riegos con nutrientes por cada 1 riego con agua limpia (liberación orgánica progresiva)',
      };
    } else if (effectiveType === 'mixta') {
      pattern = {
        nutrientWaterings: 1,
        cleanWaterings: 1,
        description: '1 riego con nutrientes intercalado con 1 riego con agua limpia (equilibrio bio-mineral)',
      };
    } else {
      pattern = {
        nutrientWaterings: 1,
        cleanWaterings: 2,
        description: '1 riego con nutrientes cada 2 riegos con agua limpia (prevención de bloqueo por sales)',
      };
    }
  }

  const drainageTargetPercent =
    substrateType === 'hidro'
      ? 'Sin drenaje (recirculación en depósito — controlar nivel, EC y pH a diario)'
      : effectiveType === 'organica'
      ? substrateType === 'coco'
        ? '5-10% de drenaje moderado'
        : '0-5% de drenaje mínimo (preservar microbiota)'
      : effectiveType === 'mixta'
      ? '10-15% de drenaje equilibrado por riego'
      : '15-20% de drenaje obligatorio para arrastrar sales';

  const maxSafeEc = effectiveType === 'organica' ? 2.4 : effectiveType === 'mixta' ? 2.2 : 2.0;

  return {
    effectiveType,
    ecFactor,
    pattern,
    drainageTargetPercent,
    maxSafeEc,
  };
}

export function calculateIrrigation(inputs: IrrigationInputs): IrrigationOutputs {
  const isHydro = inputs.substrateType === 'hidro';
  const applySafety = inputs.applySafetyDose !== false;
  const safetyFactor = applySafety ? 0.65 : 1.0;

  // 1. Factores de cálculo de volumen
  const phaseFactor = PHASE_FACTORS[inputs.phase] || 0.20;
  const substrateFactor = SUBSTRATE_FACTORS[inputs.substrateType] ?? 1.0;
  const sizeFactor = SIZE_FACTORS[inputs.plantSize] || 1.0;

  // Litros por riego = Volumen maceta × Factor fase × Factor sustrato × Factor tamaño planta
  let litersPerWateringPerPlant = inputs.potVolumeLiters * phaseFactor * substrateFactor * sizeFactor;
  litersPerWateringPerPlant = Math.round(litersPerWateringPerPlant * 100) / 100;

  // Si es hidroponía, no aplica riego convencional
  if (isHydro) {
    litersPerWateringPerPlant = 0;
  }

  const plantCount = Math.max(1, inputs.plantCount || 1);
  const litersTotalBatch = Math.round(litersPerWateringPerPlant * plantCount * 100) / 100;

  // 2. Frecuencia de riego (días entre riegos)
  const baseFreq = inputs.substrateType === 'tierra' ? 3.0 : inputs.substrateType === 'coco' ? 1.5 : 0;
  const temp = inputs.temperatureC ?? 24;
  const hr = inputs.relativeHumidity ?? 50;

  const tempFactor = getTemperatureFactor(temp);
  const humidityFactor = getHumidityFactor(hr);

  let wateringFrequencyDays = 0;
  let wateringsPerWeekEstimated = 0;

  if (!isHydro) {
    const rawFreq = baseFreq * tempFactor * humidityFactor;
    wateringFrequencyDays = Math.max(1.0, Math.round(rawFreq * 10) / 10);
    wateringsPerWeekEstimated = Math.round((7 / wateringFrequencyDays) * 10) / 10;
  }

  // 3. Marca de nutrientes y schedule
  const scheduleDef: BrandScheduleDefinition = BRAND_SCHEDULES[inputs.nutrientBrand] || BRAND_SCHEDULES.generico;
  // Filtrar selectedProducts solo a IDs válidos de la marca actual (evita vaciar el calendario al cambiar de marca)
  const validBrandProductIds = new Set(scheduleDef.products.map((p) => p.id));
  const validSelectedProducts =
    inputs.selectedProducts && inputs.selectedProducts.length > 0
      ? inputs.selectedProducts.filter((id) => validBrandProductIds.has(id))
      : [];

  // Semana activa actual determinada por la Fecha de Inicio del Ciclo (0 si es fecha futura)
  let currentWeekNumber: number;
  if (typeof inputs.currentWeek === 'number') {
    currentWeekNumber = inputs.currentWeek;
  } else if (inputs.startDate) {
    currentWeekNumber = calculateActiveWeekFromStartDate(inputs.startDate);
  } else {
    if (inputs.phase === 'vegetativo') currentWeekNumber = 2;
    else if (inputs.phase === 'floracion') currentWeekNumber = 6;
    else currentWeekNumber = 11;
  }

  // 4. Calcular dosis para la semana/fase actual
  // Si el usuario seleccionó una fase (vegetativo / floracion / flush) cuya ventana de semanas no coincide
  // con la semana calendario de startDate, usamos la semana representativa de esa fase para la receta actual.
  const currentWeekNutrients: NutrientDoseItem[] = [];
  let totalNutrientEcContribution = 0;
  const baseWaterEc = inputs.baseWaterEc ?? 0.35;
  let recipeWeek: number;
  if (typeof inputs.currentWeek === 'number') {
    recipeWeek = inputs.currentWeek;
  } else if (inputs.phase === 'vegetativo') {
    recipeWeek = currentWeekNumber >= 1 && currentWeekNumber <= 3 ? currentWeekNumber : 2;
  } else if (inputs.phase === 'floracion') {
    recipeWeek = currentWeekNumber >= 4 && currentWeekNumber <= 10 ? currentWeekNumber : 6;
  } else {
    recipeWeek = 11;
  }

  const isCurrentFlush =
    inputs.phase === 'flush' || recipeWeek >= 11 || inputs.weekTarget === 'limpieza';

  const currentNutritionCfg = getNutritionTypeConfig(
    inputs.nutritionType,
    scheduleDef.defaultNutritionType,
    inputs.substrateType,
    wateringsPerWeekEstimated,
    isCurrentFlush
  );

  if (!isCurrentFlush) {
    for (const product of scheduleDef.products) {
      // Filtrar si el usuario seleccionó productos específicos válidos de esta marca en modo avanzado
      if (validSelectedProducts.length > 0) {
        if (!validSelectedProducts.includes(product.id)) {
          continue;
        }
      }

      const weekIdx = Math.max(0, Math.min(11, recipeWeek - 1));
      const mfgDose = product.weeklyDosesManufacturer[weekIdx] || 0;

      if (mfgDose > 0) {
        const targetMult = getWeekTargetDoseMultiplier(inputs.weekTarget, product.role);
        const safetyDose = Math.round(mfgDose * scheduleDef.safetyDoseMultiplier * 100) / 100;
        const baseApplied = applySafety ? safetyDose : mfgDose;
        const appliedDose = Math.round(baseApplied * targetMult * 100) / 100;
        const totalMl = Math.round(appliedDose * (litersTotalBatch || 10) * 10) / 10;
        const ecContrib =
          Math.round(appliedDose * product.ecContributionPerMl * currentNutritionCfg.ecFactor * 100) / 100;

        totalNutrientEcContribution += ecContrib;

        currentWeekNutrients.push({
          productId: product.id,
          productName: product.name,
          manufacturerDoseMlPerL: mfgDose,
          safetyDoseMlPerL: safetyDose,
          appliedDoseMlPerL: appliedDose,
          totalMlPerWatering: totalMl,
          ecContribution: ecContrib,
        });
      }
    }
  }

  const estimatedMixEc = Math.round((baseWaterEc + totalNutrientEcContribution) * 100) / 100;

  // 5. Generar calendario completo de 12 semanas con fechas reales
  const baseDate = inputs.startDate || new Date().toISOString().split('T')[0]!;
  const weeklyCalendar: WeeklyCalendarWeek[] = [];

  for (let w = 1; w <= 12; w++) {
    const weekStartDate = addDaysToDate(baseDate, (w - 1) * 7);
    const weekEndDate = addDaysToDate(baseDate, w * 7 - 1);

    let weekPhase: IrrigationPhase = 'vegetativo';
    let stageName = `Semana ${w} - Vegetativo`;
    if (w >= 4 && w <= 10) {
      weekPhase = 'floracion';
      stageName = `Semana ${w} - Floración (Semana ${w - 3} de floración)`;
    } else if (w >= 11) {
      weekPhase = 'flush';
      stageName = `Semana ${w} - Lavado final / Flush`;
    }

    const isFlushWeek = w >= 11;
    const wPhaseFactor = PHASE_FACTORS[weekPhase];
    let wLitersPerPlant = isHydro ? 0 : Math.round(inputs.potVolumeLiters * wPhaseFactor * substrateFactor * sizeFactor * 100) / 100;
    let wLitersTotal = Math.round(wLitersPerPlant * plantCount * 100) / 100;

    // Patrón de riego según formulación nutricional (Orgánica / Mixta / Mineral)
    const wNutritionCfg = getNutritionTypeConfig(
      inputs.nutritionType,
      scheduleDef.defaultNutritionType,
      inputs.substrateType,
      wateringsPerWeekEstimated,
      isFlushWeek
    );
    const patternDescription = wNutritionCfg.pattern.description;
    const nutWaterings = wNutritionCfg.pattern.nutrientWaterings;
    const cleanWaterings = wNutritionCfg.pattern.cleanWaterings;

    // Nutrientes de la semana (aplicando todos los filtros activos: productos seleccionados, objetivo semanal, formulación y dosis de seguridad)
    const weekNutrients: NutrientDoseItem[] = [];
    let weekNutrientEc = 0;
    const isWeekFlushEffective = isFlushWeek || inputs.weekTarget === 'limpieza';

    if (!isWeekFlushEffective) {
      for (const prod of scheduleDef.products) {
        if (validSelectedProducts.length > 0) {
          if (!validSelectedProducts.includes(prod.id)) {
            continue;
          }
        }

        const mfgDose = prod.weeklyDosesManufacturer[w - 1] || 0;
        if (mfgDose > 0) {
          const wTargetMult = getWeekTargetDoseMultiplier(inputs.weekTarget, prod.role);
          const sDose = Math.round(mfgDose * scheduleDef.safetyDoseMultiplier * 100) / 100;
          const baseADose = applySafety ? sDose : mfgDose;
          const aDose = Math.round(baseADose * wTargetMult * 100) / 100;
          const totMl = Math.round(aDose * (wLitersTotal || 10) * 10) / 10;
          const ecC = Math.round(aDose * prod.ecContributionPerMl * wNutritionCfg.ecFactor * 100) / 100;
          weekNutrientEc += ecC;

          weekNutrients.push({
            productId: prod.id,
            productName: prod.name,
            manufacturerDoseMlPerL: mfgDose,
            safetyDoseMlPerL: sDose,
            appliedDoseMlPerL: aDose,
            totalMlPerWatering: totMl,
            ecContribution: ecC,
          });
        }
      }
    }

    const wEstimatedMixEc = isWeekFlushEffective ? baseWaterEc : Math.round((baseWaterEc + weekNutrientEc) * 100) / 100;

    // Rango target orientativo según fase
    let targetMin = 1.0;
    let targetMax = 1.4;
    if (weekPhase === 'floracion') {
      if (w <= 6) {
        targetMin = 1.3;
        targetMax = 1.7;
      } else {
        targetMin = 1.6;
        targetMax = 2.1;
      }
    } else if (isFlushWeek) {
      targetMin = 0.0;
      targetMax = 0.4;
    }

    const notes: string[] = [];
    if (isFlushWeek) {
      notes.push('Lavado de raíces: solo agua pura para favorecer la senescencia y quema de nutrientes residuales.');
    } else if (w === 4) {
      notes.push('Inicio de floración: cambio de espectro/fotoperiodo y transición a nutrientes ricos en fósforo.');
    } else if (w === 7 || w === 8) {
      notes.push('Pico de engorde floral: máxima demanda de fósforo y potasio.');
    }

    weeklyCalendar.push({
      weekNumber: w,
      phase: weekPhase,
      stageName,
      startDate: weekStartDate,
      endDate: weekEndDate,
      litersPerPlant: wLitersPerPlant,
      litersTotalBatch: wLitersTotal,
      wateringFrequencyDays,
      wateringsPerWeek: wateringsPerWeekEstimated,
      pattern: {
        nutrientWaterings: nutWaterings,
        cleanWaterings: cleanWaterings,
        description: patternDescription,
      },
      nutrients: weekNutrients,
      estimatedMixEc: wEstimatedMixEc,
      targetEcMin: targetMin,
      targetEcMax: targetMax,
      isFlushWeek,
      notes,
    });
  }

  // 6. Alertas agronómicas
  const alerts: IrrigationOutputs['alerts'] = [];

  if (isHydro) {
    alerts.push({
      type: 'info',
      title: 'Sistema Hidropónico Continuo',
      message: 'En hidroponía no aplica volumen de riego por maceta. Monitoree diariamente el nivel del depósito, temperatura de solución (18-20°C) y oxigenación.',
    });
  }

  if (applySafety) {
    alerts.push({
      type: 'info',
      title: 'Dosis de Seguridad Activa (65%)',
      message: 'Se aplica el 65% de la dosis máxima de fabricante para prevenir sobrefertilización y bloqueos de raíces.',
    });
  }

  // Alerta informativa cuando el usuario selecciona un Objetivo Semanal específico distinto a mantenimiento
  if (inputs.weekTarget && inputs.weekTarget !== 'mantenimiento') {
    const targetLabels: Record<WeekTarget, { title: string; message: string }> = {
      crecimiento_agresivo: {
        title: 'Objetivo Semanal: Crecimiento Vigoroso (+15% N / Raíces)',
        message: 'Se incrementan +15% las bases vegetativas y estimuladores radiculares (+10% complementos) para acelerar el desarrollo estructural.',
      },
      mantenimiento: {
        title: 'Objetivo Semanal: Mantenimiento (100%)',
        message: 'Dosis estándar equilibrada según tabla.',
      },
      engorde: {
        title: 'Objetivo Semanal: Engorde Floral (+25% Booster PK / +15% Bloom)',
        message: 'Se potencian +25% los boosters de fósforo-potasio y +15% las bases de floración para maximizar calibre y densidad floral.',
      },
      maduracion: {
        title: 'Objetivo Semanal: Maduración & Resina (-20% Bases / +20% Terpenos)',
        message: 'Se reducen -20% las sales base (menor EC) y se potencian +20% los bio-estimuladores para estimular tricomas y síntesis de terpenos.',
      },
      limpieza: {
        title: 'Objetivo Semanal: Lavado / Limpieza (0% Nutrientes)',
        message: 'Prescripción de lavado activo: solo agua limpia declorada u ósmosis para arrastrar sales residuales.',
      },
    };
    const tInfo = targetLabels[inputs.weekTarget];
    if (tInfo) {
      alerts.push({
        type: 'info',
        title: tInfo.title,
        message: tInfo.message,
      });
    }
  }

  if (estimatedMixEc > currentNutritionCfg.maxSafeEc && !isCurrentFlush) {
    alerts.push({
      type: 'danger',
      title: 'Riesgo Alto de Sobrefertilización',
      message: `La EC estimada (${estimatedMixEc} mS/cm) supera el umbral seguro (${currentNutritionCfg.maxSafeEc} mS/cm) para formulación ${currentNutritionCfg.effectiveType}. Reduzca la dosis o intercale agua limpia.`,
    });
  }

  if (currentNutritionCfg.effectiveType === 'organica') {
    alerts.push({
      type: 'info',
      title: 'Formulación 100% Orgánica (Patrón 2 Nutrientes : 1 Agua)',
      message: 'La EC de fertilizantes orgánicos no representa disponibilidad iónica inmediata. Evite drenajes excesivos (0-5% máx) para no lavar la vida microbiana del sustrato.',
    });
  } else if (currentNutritionCfg.effectiveType === 'mineral') {
    alerts.push({
      type: 'warning',
      title: 'Formulación Mineral Quelatada (Riesgo de Acumulación de Sales)',
      message: 'Absorción iónica inmediata. En tierra intercale 1 riego con nutrientes cada 2 de agua limpia; garantice 15-20% de drenaje (runoff) y controle la EC de salida.',
    });
  } else if (currentNutritionCfg.effectiveType === 'mixta') {
    alerts.push({
      type: 'info',
      title: 'Formulación Bio-Mineral / Mixta (Patrón 1 Nutriente : 1 Agua)',
      message: 'Combina base orgánica con quelatos minerales de rápida asimilación. Intercale 1 riego fertilizado con 1 riego de agua limpia y mantenga 10-15% de drenaje.',
    });
  }

  if (temp > 30) {
    alerts.push({
      type: 'warning',
      title: 'Temperatura Elevada (>30°C)',
      message: 'El sustrato se secará mucho más rápido. Verifique el peso de la maceta a diario para evitar deshidratación radicular.',
    });
  }

  if (hr > 70 && inputs.phase !== 'vegetativo') {
    alerts.push({
      type: 'warning',
      title: 'Humedad Ambiental Alta (>70% en Floración)',
      message: 'Riesgo elevado de hongos (botrytis/oídio) en cogollos densos. Espacie los riegos y maximice la extracción de aire.',
    });
  }

  // Checklist agronómico obligatorio (Anexo Sec 9)
  const observationChecklist: IrrigationObservationChecklist = {
    potWeightOk: true,
    depthMoistureOk: true,
    foliarTurgorOk: true,
    drainageTargetPercent: currentNutritionCfg.drainageTargetPercent,
  };

  // Nivel de confianza
  let confidenceLevel: 'alta' | 'media' | 'baja' = 'alta';
  if (temp < 18 || temp > 32 || hr < 30 || hr > 75) {
    confidenceLevel = 'media';
  }

  return {
    litersPerWateringPerPlant,
    litersTotalBatch,
    wateringFrequencyDays,
    wateringsPerWeekEstimated,
    currentWeekNumber,
    currentWeekNutrients,
    estimatedMixEc,
    wateringPattern: currentNutritionCfg.pattern,
    appliedFactors: {
      phaseFactor,
      substrateFactor,
      sizeFactor,
      tempFactor,
      humidityFactor,
      safetyFactor,
    },
    weeklyCalendar,
    alerts,
    observationChecklist,
    confidenceLevel,
    isHydroponic: isHydro,
  };
}
