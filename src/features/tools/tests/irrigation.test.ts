// Test suite para Calculadora de Riego y Fertirrigación
import { describe, it, expect } from 'vitest';
import {
  calculateIrrigation,
  calculateActiveWeekFromStartDate,
  evaluateRelativeHumidityByStage,
  PHASE_FACTORS,
  SUBSTRATE_FACTORS,
  SIZE_FACTORS,
  getTemperatureFactor,
  getHumidityFactor,
} from '@/features/tools/lib/calculations/irrigation';
import { IrrigationInputs } from '@/features/tools/types/irrigation';
import { buildIrrigationShareSummary } from '@/features/tools/lib/share-summary';

describe('Calculadora de Riego y Fertirrigación', () => {
  it('Calcula volumen base exacto en maceta de 20L en vegetativo en tierra con planta mediana', () => {
    // Litros = 20L * 0.20 (veg) * 1.0 (tierra) * 1.0 (mediana) = 4.0L
    const inputs: IrrigationInputs = {
      potVolumeLiters: 20,
      substrateType: 'tierra',
      plantSize: 'mediana',
      plantCount: 4,
      phase: 'vegetativo',
      nutrientBrand: 'biobizz',
      startDate: '2026-10-20',
      temperatureC: 24,
      relativeHumidity: 50,
    };

    const res = calculateIrrigation(inputs);
    expect(res.litersPerWateringPerPlant).toBe(4.0);
    expect(res.litersTotalBatch).toBe(16.0); // 4.0 * 4 plantas
    expect(res.wateringFrequencyDays).toBe(3.0); // Base tierra 3 días con temp 24C y HR 50%
  });

  it('Aplica factor de sustrato coco (0.8) y floración (0.25)', () => {
    // Litros = 10L * 0.25 (floracion) * 0.8 (coco) * 1.0 (mediana) = 2.0L
    const inputs: IrrigationInputs = {
      potVolumeLiters: 10,
      substrateType: 'coco',
      plantSize: 'mediana',
      plantCount: 1,
      phase: 'floracion',
      nutrientBrand: 'plagron',
      startDate: '2026-10-20',
    };

    const res = calculateIrrigation(inputs);
    expect(res.litersPerWateringPerPlant).toBe(2.0);
    // En coco, la frecuencia base es 1.5 días
    expect(res.wateringFrequencyDays).toBeLessThanOrEqual(2.0);
  });

  it('En hidroponía el volumen convencional es 0 y se genera alerta de sistema continuo', () => {
    const inputs: IrrigationInputs = {
      potVolumeLiters: 20,
      substrateType: 'hidro',
      plantSize: 'grande',
      plantCount: 2,
      phase: 'vegetativo',
      nutrientBrand: 'advanced_nutrients',
      startDate: '2026-10-20',
    };

    const res = calculateIrrigation(inputs);
    expect(res.litersPerWateringPerPlant).toBe(0);
    expect(res.isHydroponic).toBe(true);
    expect(res.alerts.some(a => a.title.includes('Hidropónico'))).toBe(true);
  });

  it('Aplica la Dosis de Seguridad (65%) sobre la dosis de fabricante', () => {
    const inputs: IrrigationInputs = {
      potVolumeLiters: 11,
      substrateType: 'tierra',
      plantSize: 'mediana',
      plantCount: 4,
      phase: 'vegetativo',
      nutrientBrand: 'plagron',
      startDate: '2026-10-20',
      currentWeek: 2,
      applySafetyDose: true,
    };

    const resSafety = calculateIrrigation(inputs);
    const resFull = calculateIrrigation({ ...inputs, applySafetyDose: false });

    // Cada producto con dosis > 0 en semana 2 debe tener dosis aplicada = fabricante * 0.65
    for (const item of resSafety.currentWeekNutrients) {
      expect(item.appliedDoseMlPerL).toBe(item.safetyDoseMlPerL);
      expect(item.appliedDoseMlPerL).toBeLessThan(item.manufacturerDoseMlPerL);
    }

    // Sin dosis de seguridad debe aplicar dosis completa de fabricante
    for (const item of resFull.currentWeekNutrients) {
      expect(item.appliedDoseMlPerL).toBe(item.manufacturerDoseMlPerL);
    }
  });

  it('Genera calendario semanal con 12 semanas y fechas reales correlativas', () => {
    const inputs: IrrigationInputs = {
      potVolumeLiters: 15,
      substrateType: 'tierra',
      plantSize: 'grande',
      plantCount: 4,
      phase: 'vegetativo',
      nutrientBrand: 'canna',
      startDate: '2026-11-01',
    };

    const res = calculateIrrigation(inputs);
    expect(res.weeklyCalendar.length).toBe(12);
    expect(res.weeklyCalendar[0].startDate).toBe('2026-11-01');
    expect(res.weeklyCalendar[0].weekNumber).toBe(1);
    
    // Semanas 11 y 12 deben ser semanas de flush (sin nutrientes añadidos)
    expect(res.weeklyCalendar[10].isFlushWeek).toBe(true);
    expect(res.weeklyCalendar[10].nutrients.length).toBe(0);
    expect(res.weeklyCalendar[11].isFlushWeek).toBe(true);
  });

  it('Modifica frecuencia por temperatura extrema y humedad relativa', () => {
    // Alta temperatura (>30°C) acelera evaporación -> factor 0.6
    expect(getTemperatureFactor(32)).toBe(0.6);
    // Baja temperatura (<20°C) ralentiza secado -> factor 1.5
    expect(getTemperatureFactor(18)).toBe(1.5);
    // Humedad baja (<40%) seca más rápido -> factor 0.7
    expect(getHumidityFactor(35)).toBe(0.7);
    // Humedad alta (>60%) seca más lento -> factor 1.3
    expect(getHumidityFactor(70)).toBe(1.3);
  });

  it('Calcula semana activa en función de la fecha de inicio (0 si es futura)', () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Fecha futura (+5 días) -> sin semana activa (0)
    const future = new Date(today);
    future.setDate(future.getDate() + 5);
    const futureStr = `${future.getFullYear()}-${String(future.getMonth() + 1).padStart(2, '0')}-${String(future.getDate()).padStart(2, '0')}`;
    expect(calculateActiveWeekFromStartDate(futureStr)).toBe(0);

    // Hoy -> semana 1
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    expect(calculateActiveWeekFromStartDate(todayStr)).toBe(1);

    // Hace 14 días -> semana 3
    const twoWeeksAgo = new Date(today);
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
    const twoWeeksAgoStr = `${twoWeeksAgo.getFullYear()}-${String(twoWeeksAgo.getMonth() + 1).padStart(2, '0')}-${String(twoWeeksAgo.getDate()).padStart(2, '0')}`;
    expect(calculateActiveWeekFromStartDate(twoWeeksAgoStr)).toBe(3);
  });

  it('Evalúa correctamente las zonas Verde, Amarillo y Rojo de Humedad Relativa por etapa', () => {
    // Vegetativo: Verde 50-70%, Amarillo 40-50% y 70-75%, Rojo <40% y >75%
    expect(evaluateRelativeHumidityByStage(60, 'vegetativo').status).toBe('verde');
    expect(evaluateRelativeHumidityByStage(45, 'vegetativo').status).toBe('amarillo');
    expect(evaluateRelativeHumidityByStage(72, 'vegetativo').status).toBe('amarillo');
    expect(evaluateRelativeHumidityByStage(35, 'vegetativo').status).toBe('rojo');
    expect(evaluateRelativeHumidityByStage(78, 'vegetativo').status).toBe('rojo');

    // Floración Temprana (semanas 1-3): Verde 45-55%, Amarillo 35-45% y 55-65%, Rojo <35% y >65%
    expect(evaluateRelativeHumidityByStage(50, 'floracion_temprana').status).toBe('verde');
    expect(evaluateRelativeHumidityByStage(40, 'floracion_temprana').status).toBe('amarillo');
    expect(evaluateRelativeHumidityByStage(60, 'floracion_temprana').status).toBe('amarillo');
    expect(evaluateRelativeHumidityByStage(30, 'floracion_temprana').status).toBe('rojo');
    expect(evaluateRelativeHumidityByStage(70, 'floracion_temprana').status).toBe('rojo');

    // Floración Media (semanas 4-6): Verde 40-50%, Amarillo 30-40% y 50-60%, Rojo <30% y >60%
    expect(evaluateRelativeHumidityByStage(45, 'floracion_media').status).toBe('verde');
    expect(evaluateRelativeHumidityByStage(35, 'floracion_media').status).toBe('amarillo');
    expect(evaluateRelativeHumidityByStage(55, 'floracion_media').status).toBe('amarillo');
    const redFloMedia = evaluateRelativeHumidityByStage(75, 'floracion_media');
    expect(redFloMedia.status).toBe('rojo');
    expect(redFloMedia.alertMessage).toContain('Botrytis');
    expect(redFloMedia.alertMessage).toContain('40 – 50%');

    // Floración Final / Pre-cosecha (semanas 7+): Verde 30-45%, Amarillo 25-30% y 45-55%, Rojo <25% y >55%
    expect(evaluateRelativeHumidityByStage(38, 'floracion_final').status).toBe('verde');
    expect(evaluateRelativeHumidityByStage(28, 'floracion_final').status).toBe('amarillo');
    expect(evaluateRelativeHumidityByStage(50, 'floracion_final').status).toBe('amarillo');
    expect(evaluateRelativeHumidityByStage(20, 'floracion_final').status).toBe('rojo');
    expect(evaluateRelativeHumidityByStage(60, 'floracion_final').status).toBe('rojo');
  });

  it('Conecta OBJETIVO SEMANAL (weekTarget) y FORMULACIÓN NUTRICIONAL (nutritionType) al cálculo', () => {
    const baseInputs: IrrigationInputs = {
      potVolumeLiters: 11,
      substrateType: 'tierra',
      plantSize: 'mediana',
      plantCount: 4,
      phase: 'floracion',
      nutrientBrand: 'plagron',
      startDate: '2026-10-01',
      currentWeek: 6,
      applySafetyDose: true,
    };

    const resMantenimiento = calculateIrrigation({ ...baseInputs, weekTarget: 'mantenimiento' });
    const resEngorde = calculateIrrigation({ ...baseInputs, weekTarget: 'engorde' });
    const resMaduracion = calculateIrrigation({ ...baseInputs, weekTarget: 'maduracion' });

    // Engorde incrementa las dosis base y booster PK respecto a mantenimiento
    expect(resEngorde.estimatedMixEc).toBeGreaterThan(resMantenimiento.estimatedMixEc);
    // Maduración reduce las sales base NPK (-20%) reduciendo la EC total respecto a mantenimiento
    expect(resMaduracion.estimatedMixEc).toBeLessThan(resMantenimiento.estimatedMixEc);

    // Formulación nutricional modifica el patrón de intercalado, el objetivo de drenaje y la EC libre
    const resOrganica = calculateIrrigation({ ...baseInputs, nutritionType: 'organica' });
    const resMixta = calculateIrrigation({ ...baseInputs, nutritionType: 'mixta' });
    const resMineral = calculateIrrigation({ ...baseInputs, nutritionType: 'mineral' });

    expect(resOrganica.wateringPattern?.nutrientWaterings).toBe(2);
    expect(resOrganica.wateringPattern?.cleanWaterings).toBe(1);
    expect(resMixta.wateringPattern?.nutrientWaterings).toBe(1);
    expect(resMixta.wateringPattern?.cleanWaterings).toBe(1);
    expect(resMineral.wateringPattern?.nutrientWaterings).toBe(1);
    expect(resMineral.wateringPattern?.cleanWaterings).toBe(2);

    expect(resOrganica.estimatedMixEc).toBeLessThan(resMixta.estimatedMixEc);
    expect(resMineral.estimatedMixEc).toBeGreaterThan(resMixta.estimatedMixEc);

    // Filtrado de productos (selectedProducts) se refleja tanto en la semana actual como en el calendario de 12 semanas
    const filtered = calculateIrrigation({
      ...baseInputs,
      selectedProducts: ['terra_bloom'],
    });
    expect(filtered.currentWeekNutrients.map((n) => n.productId)).toEqual(['terra_bloom']);
    for (const w of filtered.weeklyCalendar) {
      for (const n of w.nutrients) {
        expect(n.productId).toBe('terra_bloom');
      }
    }
  });

  it('Todas las marcas (Biobizz, Plagron, Canna, Advanced Nutrients, Genérico) tienen productos activos de S1 a S10 e ignoran IDs de otra marca', () => {
    const brands: IrrigationInputs['nutrientBrand'][] = [
      'biobizz',
      'plagron',
      'canna',
      'advanced_nutrients',
      'generico',
    ];

    for (const brand of brands) {
      const res = calculateIrrigation({
        potVolumeLiters: 11,
        substrateType: 'tierra',
        plantSize: 'mediana',
        plantCount: 4,
        phase: 'vegetativo',
        nutrientBrand: brand,
        startDate: '2026-11-01',
        // Simula IDs obsoletos de otra marca (no debe vaciar el calendario)
        selectedProducts: ['producto_inexistente_otra_marca'],
      });

      expect(res.weeklyCalendar).toHaveLength(12);
      for (let i = 0; i < 10; i++) {
        const week = res.weeklyCalendar[i];
        expect(week!.nutrients.length).toBeGreaterThan(0);
        expect(week!.litersPerPlant).toBeGreaterThan(0);
        expect(week!.wateringFrequencyDays).toBeGreaterThanOrEqual(1);
        expect(week!.wateringsPerWeek).toBeGreaterThan(0);
      }
      // Semanas 11 y 12 son lavado final
      expect(res.weeklyCalendar[10].isFlushWeek).toBe(true);
      expect(res.weeklyCalendar[10].nutrients).toHaveLength(0);
      expect(res.weeklyCalendar[11].isFlushWeek).toBe(true);
      expect(res.weeklyCalendar[11].nutrients).toHaveLength(0);
    }

    // En hidroponía el patrón de riego debe reflejar recirculación continua 24/7
    const hydroRes = calculateIrrigation({
      potVolumeLiters: 15,
      substrateType: 'hidro',
      plantSize: 'mediana',
      plantCount: 4,
      phase: 'floracion',
      nutrientBrand: 'biobizz',
      startDate: '2026-11-01',
    });
    expect(hydroRes.isHydroponic).toBe(true);
    expect(hydroRes.wateringPattern?.description).toContain('Recirculación continua 24/7');
    expect(hydroRes.weeklyCalendar[5].nutrients.length).toBeGreaterThan(0);
  });

  it('Genera resumen completo para compartir/copiar con diagnóstico, checklist, alertas y ciclo semanal completo (S1-S12)', () => {
    const inputs: IrrigationInputs = {
      potVolumeLiters: 15,
      substrateType: 'tierra',
      plantSize: 'mediana',
      plantCount: 4,
      phase: 'floracion',
      nutrientBrand: 'biobizz',
      startDate: '2026-11-01',
      currentWeek: 5,
      temperatureC: 25,
      relativeHumidity: 75, // genera alerta de HR en floración
      weekTarget: 'engorde',
      applySafetyDose: true,
    };

    const outputs = calculateIrrigation(inputs);
    const summaryMs = buildIrrigationShareSummary(inputs, outputs, 'mS/cm');

    expect(summaryMs).toContain('CONFIGURACIÓN DEL CULTIVO');
    expect(summaryMs).toContain('Biobizz Organic');
    expect(summaryMs).toContain('DIAGNÓSTICO Y RECETA ACTUAL (SEMANA 5)');
    expect(summaryMs).toContain('VERIFICACIONES PREVIAS ANTES DE REGAR');
    expect(summaryMs).toContain('Drenaje objetivo:');
    expect(summaryMs).toContain('ALERTAS Y RECOMENDACIONES AGRONÓMICAS');
    expect(summaryMs).toContain('CICLO SEMANAL COMPLETO (Biobizz Organic · 12 semanas)');
    expect(summaryMs).toContain('S1 —');
    expect(summaryMs).toContain('S5 —');
    expect(summaryMs).toContain('[ACTUAL]');
    expect(summaryMs).toContain('S12 —');
    expect(summaryMs).toContain('[LAVADO]');
    expect(summaryMs).toContain('mS/cm');

    // También respeta conversión a ppm
    const summaryPpm = buildIrrigationShareSummary(inputs, outputs, 'ppm500');
    expect(summaryPpm).toContain('ppm');
    expect(summaryPpm).not.toContain('mS/cm');
  });
});
