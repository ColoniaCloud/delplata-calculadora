import { EcPhInputs, EcPhOutputs, EcPhAlert, AlertSeverity, WeeklyEcPhTarget } from '@/features/tools/types/ec-ph';
import { GrowthStage } from '@/features/tools/types/agronomy';
import { EC_BASE_TABLES, PH_BASE_TABLES, SupportedSubstrate } from '@/features/tools/config/ec-ph-tables';
import { AGRONOMY_CONFIG } from '@/features/tools/config/agronomy.constants';

/**
 * Motor puro de cálculo agronómico de Electroconductividad (EC) y pH
 * Cumple rigurosamente las tablas de Especificaciones Técnicas v1.0 y las directrices
 * de seguridad y ajuste gradual del Anexo v1.0 (Sec 6, 7 y 10).
 */
export function calculateEcPh(inputs: EcPhInputs): EcPhOutputs {
  const substrate = inputs.substrateType as SupportedSubstrate;
  const stage = inputs.stage as GrowthStage;

  // 1. Obtención de rango base de tabla
  const baseEcRange = EC_BASE_TABLES[substrate]?.[stage] ?? EC_BASE_TABLES.tierra.vegetativo;
  const basePhRange = PH_BASE_TABLES[substrate] ?? PH_BASE_TABLES.tierra;

  // 2. Modificador por Autofloreciente (Anexo v1.0 Sec 10: reducción x 0.80)
  let autoMultiplier = 1.00;
  if (inputs.seedType === 'autofloreciente') {
    autoMultiplier = AGRONOMY_CONFIG.autoflower.ecReductionMultiplier; // 0.80
  }

  // 3. Modificador por Sensibilidad Nutricional (Anexo v1.0 Sec 10)
  const sensitivityAdjustment = AGRONOMY_CONFIG.feedingSensitivity[inputs.feedingSensitivity] ?? 0.00;
  const combinedMultiplier = autoMultiplier * (1 + sensitivityAdjustment);

  const targetEc = {
    min: Number((baseEcRange.min * combinedMultiplier).toFixed(2)),
    max: Number((baseEcRange.max * combinedMultiplier).toFixed(2)),
    optimal: Number((baseEcRange.optimal * combinedMultiplier).toFixed(2)),
  };

  const targetPh = {
    min: basePhRange.min,
    max: basePhRange.max,
    optimal: basePhRange.ideal,
    optimalMin: basePhRange.optimalMin,
    optimalMax: basePhRange.optimalMax,
  };

  // 4. EC Neta de Nutrientes a incorporar (restando la EC del agua de base)
  const baseWaterEc = Math.max(0, inputs.baseWaterEc);
  const netNutrientEcToAdd = {
    min: Number(Math.max(0, targetEc.min - baseWaterEc).toFixed(2)),
    max: Number(Math.max(0, targetEc.max - baseWaterEc).toFixed(2)),
    optimal: Number(Math.max(0, targetEc.optimal - baseWaterEc).toFixed(2)),
  };

  // 5. Sistema de Detección de Alertas Agronómicas
  const alerts: EcPhAlert[] = [];

  // Alerta de Agua Dura
  if (baseWaterEc > AGRONOMY_CONFIG.phCorrection.hardWaterThresholdEc) {
    alerts.push({
      id: 'hard_water',
      severity: 'warning',
      title: 'Agua de base dura detectada (> 0.4 mS/cm)',
      message: `El agua base contiene ${baseWaterEc.toFixed(2)} mS/cm en sales disueltas (probablemente carbonatos de calcio y magnesio).`,
      recommendation: 'Recomendamos filtrar con ósmosis inversa o mezclar 50/50 con agua desmineralizada para evitar bloqueos y desbalances nutricionales.',
    });
  }

  // Alerta de Acumulación de Sales en Sustrato (Runoff EC)
  if (inputs.runoffEc !== undefined && inputs.runoffEc > 0) {
    const saltDiff = inputs.runoffEc - targetEc.optimal;
    if (saltDiff > 0.5) {
      alerts.push({
        id: 'salt_accumulation',
        severity: 'danger',
        title: 'Acumulación peligrosa de sales en el sustrato',
        message: `La EC del drenaje (${inputs.runoffEc.toFixed(2)} mS/cm) supera ampliamente la solución aportada (+${saltDiff.toFixed(2)} mS/cm).`,
        recommendation: 'Realizar un riego exclusivo con agua pura pH regulado o un lavado parcial de raíces (flush) hasta que el drenaje descienda a valores seguros.',
      });
    }
  }

  // Diagnóstico de pH del Drenaje (Runoff pH - Salud de la Rizosfera)
  let runoffCompensatedTargetPh = targetPh.optimal;
  if (inputs.runoffPh !== undefined && inputs.runoffPh > 0) {
    const isSaltToxicity = inputs.runoffEc !== undefined && (inputs.runoffEc - targetEc.optimal) > 0.5;

    if (inputs.runoffPh < targetPh.min) {
      runoffCompensatedTargetPh = targetPh.optimalMax; // Acidificación: regar más alto para amortiguar
      if (isSaltToxicity) {
        alerts.push({
          id: 'salt_acid_toxicity',
          severity: 'danger',
          title: 'Alerta Crítica: Salinización Ácida del Sustrato',
          message: `Coinciden una EC de drenaje muy alta (+${(inputs.runoffEc! - targetEc.optimal).toFixed(2)} mS/cm) con un pH de drenaje ácido (${inputs.runoffPh.toFixed(1)}). Diagnóstico claro de sobrefertilización con acumulación de sales no asimiladas en las raíces.`,
          recommendation: `Realizar un lavado de raíces urgente (flush) con agua pura equilibrada a pH ${targetPh.optimalMax} para disolver y arrastrar las sales residuales.`,
        });
      } else {
        const severity: AlertSeverity = inputs.runoffPh < targetPh.min - 0.4 ? 'danger' : 'warning';
        alerts.push({
          id: 'runoff_ph_acid',
          severity,
          title: `Rizosfera Ácida en el Sustrato (Drenaje a pH ${inputs.runoffPh.toFixed(1)})`,
          message: `El pH del agua que drena (${inputs.runoffPh.toFixed(1)}) está por debajo del rango seguro para ${substrate} (${targetPh.min} - ${targetPh.max}). Indica acumulación de sales ácidas o falta de oxigenación radicular.`,
          recommendation: `Riesgo de bloqueo de Fósforo (P), Calcio (Ca) y Magnesio (Mg). Para corregir, en el próximo riego prepará la solución nutricia apuntando a pH ${targetPh.optimalMax} para amortiguar el sustrato.`,
        });
      }
    } else if (inputs.runoffPh > targetPh.max) {
      runoffCompensatedTargetPh = targetPh.optimalMin; // Alcalinización: regar más bajo para neutralizar
      const severity: AlertSeverity = inputs.runoffPh > targetPh.max + 0.4 ? 'danger' : 'warning';
      alerts.push({
        id: 'runoff_ph_alkaline',
        severity,
        title: `Rizosfera Alcalina en el Sustrato (Drenaje a pH ${inputs.runoffPh.toFixed(1)})`,
        message: `El pH del agua que drena (${inputs.runoffPh.toFixed(1)}) supera el límite superior para ${substrate} (${targetPh.max}). Frecuente por acumulación de carbonatos de agua de red dura o exceso de cal.`,
        recommendation: `Inmoviliza el Hierro (Fe), Zinc (Zn) y Manganeso (Mn), generando clorosis intervenal en brotes nuevos. En el próximo riego calibrá la solución a pH ${targetPh.optimalMin} para neutralizar la alcalinidad residual.`,
      });
    } else {
      alerts.push({
        id: 'runoff_ph_optimal',
        severity: 'info',
        title: `Rizosfera Saludable (Drenaje a pH ${inputs.runoffPh.toFixed(1)})`,
        message: `El pH del agua que escurre de la maceta está en perfecto equilibrio con la absorción radicular para ${substrate} (${targetPh.min} - ${targetPh.max}).`,
        recommendation: 'El sustrato tiene un buffer químico y microbiológico óptimo. Mantener la rutina actual.',
      });
    }
  }

  // Alertas de pH del Agua Base o Solución
  const currentPh = inputs.baseWaterPh;
  if (currentPh > 0) {
    if (currentPh > targetPh.max + 0.3) {
      alerts.push({
        id: 'ph_high_block',
        severity: 'danger',
        title: 'Riesgo de bloqueo de micronutrientes (pH alto)',
        message: `El pH actual (${currentPh.toFixed(1)}) se encuentra por encima del rango superior (${targetPh.max}).`,
        recommendation: 'Se impedirá la correcta absorción de fósforo, hierro, zinc y manganeso. Se debe corregir con pH Down.',
      });
    } else if (currentPh < targetPh.min - 0.3) {
      alerts.push({
        id: 'ph_low_toxicity',
        severity: 'danger',
        title: 'Riesgo de toxicidad radicular (pH bajo)',
        message: `El pH actual (${currentPh.toFixed(1)}) se encuentra por debajo del límite seguro (${targetPh.min}).`,
        recommendation: 'La acidez excesiva puede dañar los pelos radiculares y bloquear calcio, magnesio y potasio. Se debe corregir con pH Up.',
      });
    }
  }

  // 6. Guía de Corrección de pH Paso a Paso (Anexo v1.0 Sec 6)
  // Sin promesas de ml exactos: procedimiento gradual y seguro
  let phStatus: 'optimo' | 'necesita_bajar' | 'necesita_subir' = 'optimo';
  let deltaPh = 0;
  const guidanceSteps: string[] = [];
  const effectiveTargetPh = runoffCompensatedTargetPh;

  if (inputs.runoffPh !== undefined && inputs.runoffPh > 0 && runoffCompensatedTargetPh !== targetPh.optimal) {
    guidanceSteps.push(`Compensación de rizosfera activa: pH objetivo ajustado a ${effectiveTargetPh} para contrarrestar el desvío en el drenaje (${inputs.runoffPh.toFixed(1)}).`);
  }

  if (currentPh > effectiveTargetPh + 0.1) {
    phStatus = 'necesita_bajar';
    deltaPh = Number((currentPh - effectiveTargetPh).toFixed(2));
    guidanceSteps.push(`El pH del agua/solución está ${deltaPh} unidades por encima del objetivo (${effectiveTargetPh}).`);
    guidanceSteps.push(`Dosificar una cantidad pequeña inicial de pH Down (referencia orientativa: ${AGRONOMY_CONFIG.phCorrection.educationalInitialDoseMlPerLiter} ml/L).`);
    guidanceSteps.push(`Homogeneizar vigorosamente la mezcla y aguardar ${AGRONOMY_CONFIG.phCorrection.stabilizationMinutes} minutos para que el buffer del agua se estabilice.`);
    guidanceSteps.push('Volver a medir con el instrumento calibrado antes de aplicar más corrector.');
  } else if (currentPh < effectiveTargetPh - 0.1 && currentPh > 0) {
    phStatus = 'necesita_subir';
    deltaPh = Number((effectiveTargetPh - currentPh).toFixed(2));
    guidanceSteps.push(`El pH del agua/solución está ${deltaPh} unidades por debajo del objetivo (${effectiveTargetPh}).`);
    guidanceSteps.push(`Dosificar una cantidad mínima de pH Up (${AGRONOMY_CONFIG.phCorrection.educationalInitialDoseMlPerLiter} ml/L orientativo).`);
    guidanceSteps.push(`Mezclar y reposar ${AGRONOMY_CONFIG.phCorrection.stabilizationMinutes} minutos antes de realizar una nueva lectura.`);
  } else {
    guidanceSteps.push(`El pH se encuentra dentro de la franja ideal para ${substrate} (${basePhRange.optimalMin} - ${basePhRange.optimalMax}). No requiere corrección química.`);
  }

  // 7. Generación de Tabla Semanal Completa del Ciclo
  const stagesOrder: GrowthStage[] = [
    'germinacion',
    'plantula',
    'vegetativo',
    'floracion_temprana',
    'floracion_media',
    'floracion_tardia',
    'flush',
  ];

  const stageDisplayNames: Record<GrowthStage, string> = {
    germinacion: 'Semana 1: Germinación',
    plantula: 'Semana 2: Plántula',
    vegetativo: 'Semana 3-5: Vegetativo',
    floracion_temprana: 'Semana 6-7: Prefloración',
    floracion_media: 'Semana 8-9: Engorde Floral',
    floracion_tardia: 'Semana 10-11: Maduración',
    flush: 'Semana 12: Lavado / Flush',
  };

  const weeklyCycleTable: WeeklyEcPhTarget[] = stagesOrder.map((st, idx) => {
    const rawRange = EC_BASE_TABLES[substrate][st];
    return {
      week: idx + 1,
      stageName: stageDisplayNames[st],
      ecMin: Number((rawRange.min * combinedMultiplier).toFixed(2)),
      ecMax: Number((rawRange.max * combinedMultiplier).toFixed(2)),
      ecOptimal: Number((rawRange.optimal * combinedMultiplier).toFixed(2)),
      phMin: basePhRange.min,
      phMax: basePhRange.max,
      phOptimal: basePhRange.ideal,
    };
  });

  return {
    targetEc,
    targetPh,
    netNutrientEcToAdd,
    alerts,
    phCorrection: {
      status: phStatus,
      deltaPh,
      targetPhSuggested: runoffCompensatedTargetPh,
      guidanceSteps,
      educationalInitialDoseMlPerLiter: AGRONOMY_CONFIG.phCorrection.educationalInitialDoseMlPerLiter,
      disclaimer: 'La respuesta del pH varía drásticamente según la alcalinidad (KH) del agua y la marca comercial del reductor. Ajuste en pequeñas dosis graduales.',
    },
    weeklyCycleTable,
  };
}
