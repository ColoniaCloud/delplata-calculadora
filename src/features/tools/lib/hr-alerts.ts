import { IrrigationPhase } from '@/features/tools/types/irrigation';

export type HrZoneStatus = 'verde' | 'amarillo' | 'rojo';
export type HrStageKey = 'vegetativo' | 'floracion_temprana' | 'floracion_media' | 'floracion_final';

export interface HrStageEvaluation {
  stageKey: HrStageKey;
  stageLabel: string;
  status: HrZoneStatus;
  optimalRangeText: string;
  optimalMin: number;
  optimalMax: number;
  warningMin: number;
  warningMax: number;
  alertMessage?: string;
}

export function resolveHrStageKey(phase: IrrigationPhase, currentWeekNumber: number, floweringSubStage?: HrStageKey): HrStageKey {
  if (phase === 'vegetativo') return 'vegetativo';
  if (phase === 'flush') return 'floracion_final';
  if (floweringSubStage && floweringSubStage !== 'vegetativo') {
    return floweringSubStage;
  }
  if (currentWeekNumber >= 4 && currentWeekNumber <= 6) return 'floracion_temprana';
  if (currentWeekNumber >= 7 && currentWeekNumber <= 9) return 'floracion_media';
  if (currentWeekNumber >= 10) return 'floracion_final';
  return 'floracion_media';
}

export function evaluateRelativeHumidityByStage(
  hrPercent: number,
  stageKey: HrStageKey
): HrStageEvaluation {
  const hr = Number(hrPercent);

  const stageConfigs: Record<
    HrStageKey,
    {
      stageLabel: string;
      optimalMin: number;
      optimalMax: number;
      warningMin: number;
      warningMax: number;
      highRiskText: string;
      lowRiskText: string;
    }
  > = {
    vegetativo: {
      stageLabel: 'Vegetativo',
      optimalMin: 50,
      optimalMax: 70,
      warningMin: 40,
      warningMax: 75,
      highRiskText: '⚠ Humedad elevada en vegetativo. Riesgo de proliferación fúngica (oídio) y reducción de transpiración. Rango recomendado para esta etapa: 50 – 70%.',
      lowRiskText: '⚠ Humedad baja en vegetativo. Riesgo de estrés hídrico y cierre estomático por VPD elevado. Rango recomendado para esta etapa: 50 – 70%.',
    },
    floracion_temprana: {
      stageLabel: 'Floración Temprana (semanas 1-3)',
      optimalMin: 45,
      optimalMax: 55,
      warningMin: 35,
      warningMax: 65,
      highRiskText: '⚠ Humedad elevada en floración temprana. Riesgo alto de oídio y hongos en formación floral. Rango recomendado para esta etapa: 45 – 55%.',
      lowRiskText: '⚠ Humedad baja en floración temprana. Riesgo de estrés hídrico y menor estiramiento floral. Rango recomendado para esta etapa: 45 – 55%.',
    },
    floracion_media: {
      stageLabel: 'Floración Media (semanas 4-6)',
      optimalMin: 40,
      optimalMax: 50,
      warningMin: 30,
      warningMax: 60,
      highRiskText: '⚠ Humedad elevada en floración. Riesgo alto de Botrytis. Rango recomendado para esta etapa: 40 – 50%.',
      lowRiskText: '⚠ Humedad baja en floración. Riesgo de deshidratación foliar y menor engorde de cálices. Rango recomendado para esta etapa: 40 – 50%.',
    },
    floracion_final: {
      stageLabel: 'Floración Final / Pre-cosecha (semanas 7+)',
      optimalMin: 30,
      optimalMax: 45,
      warningMin: 25,
      warningMax: 55,
      highRiskText: '⚠ Humedad elevada en floración final / pre-cosecha. Riesgo crítico de Botrytis en flores densas. Rango recomendado para esta etapa: 30 – 45%.',
      lowRiskText: '⚠ Humedad baja en pre-cosecha. Riesgo de desecación prematura y pérdida de terpenos. Rango recomendado para esta etapa: 30 – 45%.',
    },
  };

  const cfg = stageConfigs[stageKey];
  const optimalRangeText = `${cfg.optimalMin} – ${cfg.optimalMax}%`;

  if (hr >= cfg.optimalMin && hr <= cfg.optimalMax) {
    return {
      stageKey,
      stageLabel: cfg.stageLabel,
      status: 'verde',
      optimalRangeText,
      optimalMin: cfg.optimalMin,
      optimalMax: cfg.optimalMax,
      warningMin: cfg.warningMin,
      warningMax: cfg.warningMax,
    };
  }

  if (hr < cfg.warningMin) {
    return {
      stageKey,
      stageLabel: cfg.stageLabel,
      status: 'rojo',
      optimalRangeText,
      optimalMin: cfg.optimalMin,
      optimalMax: cfg.optimalMax,
      warningMin: cfg.warningMin,
      warningMax: cfg.warningMax,
      alertMessage: cfg.lowRiskText,
    };
  }

  if (hr > cfg.warningMax) {
    return {
      stageKey,
      stageLabel: cfg.stageLabel,
      status: 'rojo',
      optimalRangeText,
      optimalMin: cfg.optimalMin,
      optimalMax: cfg.optimalMax,
      warningMin: cfg.warningMin,
      warningMax: cfg.warningMax,
      alertMessage: cfg.highRiskText,
    };
  }

  return {
    stageKey,
    stageLabel: cfg.stageLabel,
    status: 'amarillo',
    optimalRangeText,
    optimalMin: cfg.optimalMin,
    optimalMax: cfg.optimalMax,
    warningMin: cfg.warningMin,
    warningMax: cfg.warningMax,
  };
}
