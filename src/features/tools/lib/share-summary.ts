import { EcUnit } from '@/features/tools/types/agronomy';
import { IrrigationInputs, IrrigationOutputs } from '@/features/tools/types/irrigation';
import { convertEcToPpm } from '@/features/tools/config/ec-ph-tables';
import { BRAND_SCHEDULES } from '@/features/tools/config/nutrient-schedules';

export async function shareOrCopySummary(title: string, text: string): Promise<'shared' | 'copied' | 'failed'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return 'shared';
    } catch (err: any) {
      // Si el usuario canceló la hoja nativa de compartir, no caer al error
      if (err?.name === 'AbortError') {
        return 'failed';
      }
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return 'copied';
    } catch {
      // Fallback manual abajo
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return 'copied';
  } catch {
    return 'failed';
  }
}

const SUBSTRATE_LABELS: Record<IrrigationInputs['substrateType'], string> = {
  tierra: 'Tierra / Sustrato',
  coco: 'Fibra de Coco',
  hidro: 'Hidroponía (DWC / Recirculación 24/7)',
};

const PLANT_SIZE_LABELS: Record<IrrigationInputs['plantSize'], string> = {
  pequena: 'Pequeña',
  mediana: 'Mediana',
  grande: 'Grande',
  xl: 'XL',
};

const PHASE_LABELS: Record<IrrigationInputs['phase'], string> = {
  vegetativo: 'Vegetativo',
  floracion: 'Floración',
  flush: 'Lavado / Flush',
};

const NUTRITION_TYPE_LABELS: Record<NonNullable<IrrigationInputs['nutritionType']>, string> = {
  organica: 'Orgánica',
  mineral: 'Mineral',
  mixta: 'Mixta',
};

const WEEK_TARGET_LABELS: Record<NonNullable<IrrigationInputs['weekTarget']>, string> = {
  crecimiento_agresivo: 'Vigor +15%',
  mantenimiento: 'Mantenimiento',
  engorde: 'Engorde +25% PK',
  maduracion: 'Maduración / Resina (-20% sales)',
  limpieza: 'Lavado 0%',
};

const ALERT_LEVEL_LABELS: Record<'info' | 'warning' | 'danger', string> = {
  danger: 'ALERTA',
  warning: 'ATENCIÓN',
  info: 'INFO',
};

function formatEcValue(ecMs: number, ecUnit: EcUnit): string {
  if (ecUnit === 'mS/cm') {
    return `${ecMs} mS/cm`;
  }
  return `${convertEcToPpm(ecMs, ecUnit)} ppm`;
}

export function buildIrrigationShareSummary(
  inputs: IrrigationInputs,
  outputs: IrrigationOutputs,
  ecUnit: EcUnit
): string {
  const brand = BRAND_SCHEDULES[inputs.nutrientBrand] || BRAND_SCHEDULES.generico;
  const nutritionType = inputs.nutritionType || brand.defaultNutritionType;
  const safetyEnabled = inputs.applySafetyDose !== false;
  const baseWaterEc = inputs.baseWaterEc ?? 0.35;
  const {
    litersPerWateringPerPlant,
    litersTotalBatch,
    wateringFrequencyDays,
    wateringsPerWeekEstimated,
    currentWeekNumber,
    currentWeekNutrients,
    estimatedMixEc,
    wateringPattern,
    alerts,
    observationChecklist,
    weeklyCalendar,
    isHydroponic,
  } = outputs;

  const activeWeekLabel =
    currentWeekNumber > 0 ? `Semana ${currentWeekNumber}` : 'Ciclo programado';

  const currentEcText = isHydroponic
    ? ecUnit === 'mS/cm'
      ? '1.4–1.8 mS/cm'
      : `${convertEcToPpm(1.4, ecUnit)}–${convertEcToPpm(1.8, ecUnit)} ppm`
    : formatEcValue(estimatedMixEc, ecUnit);

  const lines: string[] = [
    'DEL PLATA SEEDS — PLAN COMPLETO DE RIEGO Y NUTRIENTES',
    '====================================================',
    '',
    'CONFIGURACIÓN DEL CULTIVO',
    `• Marca / Línea: ${brand.brandName} (${NUTRITION_TYPE_LABELS[nutritionType]} · ${
      safetyEnabled ? 'Dosis segura 65%' : 'Dosis fabricante 100%'
    })`,
    isHydroponic
      ? `• Sustrato: ${SUBSTRATE_LABELS[inputs.substrateType]} | Plantas: ${inputs.plantCount} (${PLANT_SIZE_LABELS[inputs.plantSize]})`
      : `• Sustrato: ${SUBSTRATE_LABELS[inputs.substrateType]} | Maceta: ${inputs.potVolumeLiters} L | Plantas: ${inputs.plantCount} (${PLANT_SIZE_LABELS[inputs.plantSize]})`,
    `• Fase: ${PHASE_LABELS[inputs.phase]} | Estado del ciclo: ${activeWeekLabel}`,
  ];

  if (inputs.weekTarget) {
    lines.push(`• Objetivo semanal: ${WEEK_TARGET_LABELS[inputs.weekTarget] || inputs.weekTarget}`);
  }
  if (inputs.temperatureC !== undefined || inputs.relativeHumidity !== undefined) {
    const climateParts = [
      inputs.temperatureC !== undefined ? `${inputs.temperatureC}°C` : null,
      inputs.relativeHumidity !== undefined ? `${inputs.relativeHumidity}% HR` : null,
    ].filter(Boolean);
    if (climateParts.length > 0) {
      lines.push(`• Clima: ${climateParts.join(' · ')}`);
    }
  }
  lines.push(
    inputs.runoffEc !== undefined
      ? `• Agua base: ${formatEcValue(baseWaterEc, ecUnit)} | Runoff medido: ${formatEcValue(inputs.runoffEc, ecUnit)}`
      : `• Agua base: ${formatEcValue(baseWaterEc, ecUnit)}`
  );
  if (inputs.startDate) {
    lines.push(`• Fecha de inicio del ciclo: ${inputs.startDate}`);
  }

  lines.push(
    '',
    `DIAGNÓSTICO Y RECETA ACTUAL (${activeWeekLabel.toUpperCase()})`,
    isHydroponic
      ? '• Sistema: Hidroponía continua 24/7 (dosis en ml/L · total calculado para depósito de 10 L)'
      : `• Agua por planta: ${litersPerWateringPerPlant} L (Total lote ${inputs.plantCount} plantas: ${litersTotalBatch} L)`,
    isHydroponic
      ? '• Frecuencia: Recirculación 24/7 · Cambio semanal de depósito'
      : `• Frecuencia estimada: Cada ${wateringFrequencyDays} días (~${wateringsPerWeekEstimated} riegos/semana)`
  );

  if (wateringPattern) {
    lines.push(`• Pauta de intercalado: ${wateringPattern.description}`);
  }

  lines.push(`• EC estimada de la mezcla: ${currentEcText} (Base: ${formatEcValue(baseWaterEc, ecUnit)})`);
  lines.push('• Nutrientes de esta semana:');

  if (currentWeekNutrients.length > 0) {
    for (const item of currentWeekNutrients) {
      lines.push(
        `  - ${item.productName}: ${item.appliedDoseMlPerL} ml/L (Total ${item.totalMlPerWatering} ml · +${formatEcValue(
          item.ecContribution,
          ecUnit
        )})`
      );
    }
  } else {
    lines.push(
      inputs.phase === 'flush' || inputs.weekTarget === 'limpieza'
        ? '  - Solo agua limpia declorada (Lavado / Flush)'
        : '  - Solo agua declorada (sin fertilizantes activos esta semana)'
    );
  }

  lines.push(
    '',
    'VERIFICACIONES PREVIAS ANTES DE REGAR',
    '• Peso de maceta: que esté liviana antes de volver a regar.',
    '• Humedad a 3–5 cm: sustrato seco al tacto en la superficie.',
    '• Hojas firmes: evitar exceso si las hojas se ven caídas.',
    `• Drenaje objetivo: ${observationChecklist.drainageTargetPercent}.`
  );

  if (alerts.length > 0) {
    lines.push('', 'ALERTAS Y RECOMENDACIONES AGRONÓMICAS');
    for (const al of alerts) {
      lines.push(`• [${ALERT_LEVEL_LABELS[al.type]}] ${al.title}: ${al.message}`);
    }
  }

  if (weeklyCalendar.length > 0) {
    lines.push(
      '',
      `CICLO SEMANAL COMPLETO (${brand.brandName} · ${weeklyCalendar.length} semanas)`,
      '----------------------------------------------------'
    );

    for (const week of weeklyCalendar) {
      const tags: string[] = [];
      if (currentWeekNumber === week.weekNumber) tags.push('ACTUAL');
      if (week.isFlushWeek) tags.push('LAVADO');
      const tagText = tags.length > 0 ? ` [${tags.join(' · ')}]` : '';

      const weekEcText = formatEcValue(week.estimatedMixEc, ecUnit);
      const targetRangeText =
        ecUnit === 'mS/cm'
          ? `${week.targetEcMin}–${week.targetEcMax} mS/cm`
          : `${convertEcToPpm(week.targetEcMin, ecUnit)}–${convertEcToPpm(week.targetEcMax, ecUnit)} ppm`;

      lines.push(`S${week.weekNumber} — ${week.stageName}${tagText} (${week.startDate} → ${week.endDate})`);
      lines.push(
        isHydroponic
          ? '  • Sistema: Continuo 24/7 (depósito ref. 10 L) · Cambio semanal de depósito'
          : `  • Riego: ${week.litersPerPlant} L/pl (Total ${week.litersTotalBatch} L) · Cada ${week.wateringFrequencyDays} d (~${week.wateringsPerWeek} riegos/sem)`
      );
      lines.push(`  • Pauta: ${week.pattern.description}`);
      lines.push(`  • EC estimada: ${weekEcText} (rango objetivo: ${targetRangeText})`);

      if (week.nutrients.length > 0) {
        lines.push('  • Nutrientes:');
        for (const n of week.nutrients) {
          lines.push(
            `    - ${n.productName}: ${n.appliedDoseMlPerL} ml/L (Total ${n.totalMlPerWatering} ml · +${formatEcValue(
              n.ecContribution,
              ecUnit
            )})`
          );
        }
      } else {
        const isFlushLike = week.isFlushWeek || inputs.weekTarget === 'limpieza';
        lines.push(
          isFlushLike
            ? '  • Nutrientes: Solo agua limpia declorada (Fase de lavado / Flush)'
            : '  • Nutrientes: Solo agua (sin fertilizantes activos esta semana)'
        );
      }

      if (week.notes.length > 0) {
        lines.push(`  • Notas: ${week.notes.join(' | ')}`);
      }
      lines.push('');
    }
  }

  lines.push('Del Plata Seeds — Suite Agronómica (calculadora.delplataseeds.com)');

  return lines.join('\n').trim();
}
