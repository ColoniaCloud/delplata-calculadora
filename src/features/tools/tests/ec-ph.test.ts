import { describe, it, expect } from 'vitest';
import { calculateEcPh } from '@/features/tools/lib/calculations/ec-ph';
import { EcPhInputs } from '@/features/tools/types/ec-ph';

describe('Calculadora de EC / pH - Pruebas Agronómicas y Diagnóstico', () => {
  // TC-06: Ajuste EC Autofloreciente x 0.80 (Specs v1.0 & Anexo v1.0 Sec 10)
  it('TC-06: Genética autofloreciente debe recibir una reducción automática de EC de tabla del 20%', () => {
    // Fase vegetativo coco: tabla base 1.2 a 1.6 mS/cm, óptimo 1.4 mS/cm
    const photoInput: EcPhInputs = {
      stage: 'vegetativo',
      cycleWeek: 3,
      substrateType: 'coco',
      baseWaterType: 'osmosis',
      baseWaterEc: 0.05,
      baseWaterPh: 6.0,
      seedType: 'feminizada',
      dominantSpecies: 'hibrida',
      feedingSensitivity: 'standard',
    };

    const autoInput: EcPhInputs = {
      ...photoInput,
      seedType: 'autofloreciente',
    };

    const photoResult = calculateEcPh(photoInput);
    const autoResult = calculateEcPh(autoInput);

    expect(photoResult.targetEc.optimal).toBe(1.40);
    // 1.40 * 0.80 = 1.12
    expect(autoResult.targetEc.optimal).toBe(1.12);
    expect(autoResult.targetEc.min).toBe(0.96); // 1.2 * 0.8
    expect(autoResult.targetEc.max).toBe(1.28); // 1.6 * 0.8
  });

  // TC-07: Alerta de Agua Dura (> 0.4 mS/cm)
  it('TC-07: Debe emitir alerta de agua dura si el agua base supera 0.4 mS/cm', () => {
    const hardWaterInput: EcPhInputs = {
      stage: 'floracion_media',
      cycleWeek: 8,
      substrateType: 'tierra',
      baseWaterType: 'red',
      baseWaterEc: 0.55, // Agua de red dura
      baseWaterPh: 7.6,
      seedType: 'feminizada',
      dominantSpecies: 'indica',
      feedingSensitivity: 'standard',
    };

    const result = calculateEcPh(hardWaterInput);
    const hardWaterAlert = result.alerts.find(a => a.id === 'hard_water');

    expect(hardWaterAlert).toBeDefined();
    expect(hardWaterAlert?.severity).toBe('warning');
    // La EC neta de nutrientes requerida descuenta el agua base
    expect(result.netNutrientEcToAdd.optimal).toBe(Number((result.targetEc.optimal - 0.55).toFixed(2)));
  });

  // TC-08: Diagnóstico de Runoff por Acumulación de Sales (> +0.5 mS/cm)
  it('TC-08: Debe alertar peligro de acumulación de sales si runoffEc supera en +0.5 la solución aportada', () => {
    const runoffInput: EcPhInputs = {
      stage: 'floracion_media',
      cycleWeek: 8,
      substrateType: 'coco', // target óptimo 2.0 mS/cm
      baseWaterType: 'osmosis',
      baseWaterEc: 0.1,
      baseWaterPh: 5.8,
      seedType: 'feminizada',
      dominantSpecies: 'hibrida',
      feedingSensitivity: 'standard',
      runoffEc: 2.8, // 2.8 - 2.0 = +0.8 (> 0.5)
    };

    const result = calculateEcPh(runoffInput);
    const saltAlert = result.alerts.find(a => a.id === 'salt_accumulation');

    expect(saltAlert).toBeDefined();
    expect(saltAlert?.severity).toBe('danger');
  });

  // Guía de Corrección de pH Gradual (Anexo v1.0 Sec 6)
  it('Debe guiar en ajuste de pH gradual sin prometer ml exactos deterministas', () => {
    const highPhInput: EcPhInputs = {
      stage: 'vegetativo',
      cycleWeek: 4,
      substrateType: 'hidro', // Óptimo 5.8
      baseWaterType: 'red',
      baseWaterEc: 0.2,
      baseWaterPh: 7.2, // Alto
      seedType: 'feminizada',
      dominantSpecies: 'sativa',
      feedingSensitivity: 'standard',
    };

    const result = calculateEcPh(highPhInput);

    expect(result.phCorrection.status).toBe('necesita_bajar');
    expect(result.phCorrection.deltaPh).toBe(1.4); // 7.2 - 5.8
    expect(result.phCorrection.guidanceSteps.length).toBeGreaterThan(2);
    expect(result.phCorrection.educationalInitialDoseMlPerLiter).toBe(0.2);
  });

  // Diagnóstico de Runoff pH y Compensación de Rizosfera
  it('Debe diagnosticar acidificación de rizosfera cuando el pH de drenaje es bajo y sugerir amortiguación', () => {
    const acidRunoffInput: EcPhInputs = {
      stage: 'floracion_media',
      cycleWeek: 8,
      substrateType: 'tierra', // Rango seguro: 6.0 a 7.0, óptimo 6.5, optimalMax 6.8
      baseWaterType: 'red',
      baseWaterEc: 0.3,
      baseWaterPh: 6.5,
      seedType: 'feminizada',
      dominantSpecies: 'indica',
      feedingSensitivity: 'standard',
      runoffEc: 1.8,
      runoffPh: 5.4, // Muy ácido para tierra (< 6.0)
    };

    const result = calculateEcPh(acidRunoffInput);
    const acidAlert = result.alerts.find(a => a.id === 'runoff_ph_acid');

    expect(acidAlert).toBeDefined();
    expect(acidAlert?.severity).toBe('danger'); // < 6.0 - 0.4 = 5.6
    expect(acidAlert?.recommendation).toContain('Fósforo (P), Calcio (Ca) y Magnesio (Mg)');
    // Debe sugerir compensar subiendo el pH del próximo riego al límite óptimo superior (6.8)
    expect(result.phCorrection.targetPhSuggested).toBe(6.8);
  });

  it('Debe diagnosticar alcalinización de rizosfera cuando el pH de drenaje es alto y sugerir compensación ácida', () => {
    const alkalineRunoffInput: EcPhInputs = {
      stage: 'vegetativo',
      cycleWeek: 4,
      substrateType: 'coco', // Rango seguro: 5.5 a 6.5, óptimo 5.9, optimalMin 5.8
      baseWaterType: 'red',
      baseWaterEc: 0.3,
      baseWaterPh: 6.0,
      seedType: 'feminizada',
      dominantSpecies: 'hibrida',
      feedingSensitivity: 'standard',
      runoffEc: 1.3,
      runoffPh: 6.8, // Alto para coco (> 6.5)
    };

    const result = calculateEcPh(alkalineRunoffInput);
    const alkalineAlert = result.alerts.find(a => a.id === 'runoff_ph_alkaline');

    expect(alkalineAlert).toBeDefined();
    expect(alkalineAlert?.recommendation).toContain('Hierro (Fe), Zinc (Zn) y Manganeso (Mn)');
    // Debe sugerir compensar bajando el pH del próximo riego al límite óptimo inferior (5.8)
    expect(result.phCorrection.targetPhSuggested).toBe(5.8);
  });

  it('Debe emitir alerta crítica de salinización ácida combinada cuando la EC de drenaje es excesiva y el pH es ácido', () => {
    const toxicInput: EcPhInputs = {
      stage: 'floracion_media',
      cycleWeek: 8,
      substrateType: 'coco', // target óptimo 2.0
      baseWaterType: 'osmosis',
      baseWaterEc: 0.1,
      baseWaterPh: 6.0,
      seedType: 'feminizada',
      dominantSpecies: 'hibrida',
      feedingSensitivity: 'standard',
      runoffEc: 2.9, // 2.9 - 2.0 = +0.9 (> 0.5 acumulación)
      runoffPh: 5.2, // Ácido (< 5.5)
    };

    const result = calculateEcPh(toxicInput);
    const criticalAlert = result.alerts.find(a => a.id === 'salt_acid_toxicity');

    expect(criticalAlert).toBeDefined();
    expect(criticalAlert?.severity).toBe('danger');
    expect(criticalAlert?.recommendation).toContain('lavado de raíces');
  });
});
