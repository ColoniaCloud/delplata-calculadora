import { describe, it, expect } from 'vitest';
import { calculateYield } from '@/features/tools/lib/calculations/yield';
import { calculateEnvironmentalFactor, calculateTrainingFactor } from '@/features/tools/config/substrates';
import { YieldInputs } from '@/features/tools/types/yield';

describe('Calculadora de Rendimiento - Pruebas Agronómicas y Límites de Seguridad', () => {
  // TC-01: Techo Biológico Indoor de 800 g/m2 (Anexo v1.0 Sec 3)
  it('TC-01: Debe aplicar el techo biológico estricto de 800 g/m² si el cálculo acumulativo supera el límite', () => {
    const extremeInput: YieldInputs = {
      environment: 'indoor',
      space: 'carpa',
      areaM2: 1.0,
      plantCount: 4,
      lightType: 'led',
      totalPowerWatts: 1000, // 1000W LED en 1 m2 -> PPFD > 2000
      seedType: 'feminizada',
      dominantSpecies: 'indica',
      cultivatorLevel: 'experto', // Factor 1.0
      substrateType: 'hidro', // Factor 1.15
      potVolumeLiters: 11, // Maceta estándar 11L para 4 plantas en 1 m2
      trainingTechniques: ['scrog', 'topping'], // Factor acumulado
      environmentalControl: {
        temperature: true,
        humidity: true,
        co2: true,
      },
      geneticBaseYieldCategory: 'ultra', // 700 g/m2 base
    };

    const result = calculateYield(extremeInput);

    expect(result.rawGramsPerM2).toBeGreaterThan(800);
    expect(result.gramsPerM2).toBe(800);
    expect(result.ceilingApplied).toBe(true);
    expect(result.totalGramsEstimated).toBe(800);
    // Rango de confianza calculado sobre el resultado final limitado
    expect(result.confidenceRange.min).toBe(600); // 800 * 0.75
    expect(result.confidenceRange.max).toBe(1000); // 800 * 1.25
  });

  // TC-02: Tope Factor Ambiental de 1.00 (Anexo v1.0 Sec 3)
  it('TC-02: El Factor Ambiental debe tener un tope estricto de 1.00 (solo compensa pérdidas)', () => {
    // Base 0.70 + Temp 0.10 + HR 0.08 + CO2 0.15 = 1.03 -> Debe recortar a 1.00
    const envResult = calculateEnvironmentalFactor({
      temperature: true,
      humidity: true,
      co2: true,
    });

    expect(envResult.factor).toBe(1.00);
    expect(envResult.capHit).toBe(true);

    // Sin control debe ser 0.70
    const noControl = calculateEnvironmentalFactor();
    expect(noControl.factor).toBe(0.70);
    expect(noControl.capHit).toBe(false);
  });

  // TC-03: Tope Factor de Entrenamiento de 1.30 (Anexo v1.0 Sec 3)
  it('TC-03: El Factor de Entrenamiento acumulativo no debe exceder 1.30', () => {
    // LST (+0.05) + Topping (+0.08) + HST (+0.10) + SCROG (+0.15) = 1.38 -> Debe recortar a 1.30
    const trainingResult = calculateTrainingFactor(['lst', 'topping', 'hst', 'scrog']);

    expect(trainingResult.factor).toBe(1.30);
    expect(trainingResult.capHit).toBe(true);
  });

  // TC-04: Fabricante Realista (Specs v1.0 & Anexo v1.0)
  it('TC-04: Si el usuario ingresa rendimiento del fabricante, se aplica el factor realista de 0.75', () => {
    const input: YieldInputs = {
      environment: 'indoor',
      space: 'carpa',
      areaM2: 1.0,
      plantCount: 4,
      lightType: 'led',
      totalPowerWatts: 300,
      seedType: 'feminizada',
      dominantSpecies: 'hibrida',
      cultivatorLevel: 'experto',
      manufacturerDeclaredYield: 600, // Declarado por banco
    };

    const result = calculateYield(input);
    expect(result.appliedFactors.baseGeneticsGrams).toBe(450); // 600 * 0.75
  });

  // TC-05: Autofloreciente Standard Multiplicador 0.70 (Anexo v1.0 Sec 5)
  it('TC-05: Planta autofloreciente aplica multiplicador conservador de 0.70', () => {
    const autoInput: YieldInputs = {
      environment: 'indoor',
      space: 'carpa',
      areaM2: 1.0,
      plantCount: 4,
      lightType: 'led',
      totalPowerWatts: 300,
      seedType: 'autofloreciente',
      autoflowerClass: 'standard',
      dominantSpecies: 'indica',
      cultivatorLevel: 'intermedio',
    };

    const result = calculateYield(autoInput);
    expect(result.appliedFactors.autoflowerMultiplier).toBe(0.70);
  });

  // TC-Outdoor: Exterior con horas de sol directo y mes de cosecha (Anexo v1.0 Sec 4)
  it('TC-Outdoor: Debe calcular PPFD exterior equivalente estimado con horas de sol y mes de cosecha', () => {
    const outdoorInput: YieldInputs = {
      environment: 'outdoor',
      space: 'exterior',
      areaM2: 2.0,
      plantCount: 2,
      lightType: 'natural',
      totalPowerWatts: 0,
      seedType: 'feminizada',
      dominantSpecies: 'sativa',
      cultivatorLevel: 'avanzado',
      outdoorDirectSunHours: 8,
      outdoorHarvestMonth: 4, // Abril en Argentina
    };

    const result = calculateYield(outdoorInput);
    expect(result.appliedFactors.ppfdEstimated).toBeGreaterThan(400);
    expect(result.confidenceLevel).toBe('baja'); // Confianza reducida documentada
    expect(result.disclaimers.length).toBeGreaterThan(0);
  });

  // TC-10: Relación entre Superficie y Cantidad de Plantas (Densidad y Hacinamiento)
  it('TC-10: Debe detectar hacinamiento si se seleccionan 14 plantas en 1.00 m² con macetas de 20L', () => {
    const overcrowdedInput: YieldInputs = {
      environment: 'indoor',
      space: 'carpa',
      areaM2: 1.00,
      plantCount: 14, // 14 plantas en 1 m² con macetas de 20L
      potVolumeLiters: 20,
      lightType: 'led',
      totalPowerWatts: 300,
      seedType: 'feminizada',
      dominantSpecies: 'hibrida',
      cultivatorLevel: 'intermedio',
    };

    const result = calculateYield(overcrowdedInput);

    expect(result.densityAnalysis.status).toBe('excedida');
    expect(result.densityAnalysis.recommendedMaxPlants).toBe(4); // En 1 m2 entran hasta 4 macetas de 20L
    expect(result.appliedFactors.densityFactor).toBeLessThan(1.00); // Penalización por hacinamiento
    expect(result.densityAnalysis.alertTitle).toContain('Cantidad de plantas excedida');
    expect(result.disclaimers.some(d => d.includes('hacinamiento') || d.includes('excedida'))).toBe(true);

    // 4 macetas de 20L en 1 m2 debe ser óptimo sin penalización
    const fourPots20L = calculateYield({ ...overcrowdedInput, plantCount: 4 });
    expect(fourPots20L.densityAnalysis.status).toBe('optima');
    expect(fourPots20L.appliedFactors.densityFactor).toBe(1.00);
  });

  it('TC-11: Variar la cantidad de plantas debe modificar las métricas y el factor de densidad', () => {
    const baseConfig = {
      environment: 'indoor' as const,
      space: 'carpa' as const,
      areaM2: 1.00,
      potVolumeLiters: 11,
      lightType: 'led' as const,
      totalPowerWatts: 300,
      seedType: 'feminizada' as const,
      dominantSpecies: 'hibrida' as const,
      cultivatorLevel: 'intermedio' as const,
    };

    const fourPlants = calculateYield({ ...baseConfig, plantCount: 4 });
    const twentyPlants = calculateYield({ ...baseConfig, plantCount: 20 });

    // 4 plantas en 1 m² (11L) es óptimo
    expect(fourPlants.densityAnalysis.status).toBe('optima');
    expect(fourPlants.appliedFactors.densityFactor).toBe(1.00);

    // 20 plantas en 1 m² (11L) está excedido y recibe penalización
    expect(twentyPlants.densityAnalysis.status).toBe('excedida');
    expect(twentyPlants.appliedFactors.densityFactor).toBeLessThan(fourPlants.appliedFactors.densityFactor);
    expect(twentyPlants.gramsPerPlant).toBeLessThan(fourPlants.gramsPerPlant);
  });

  it('TC-12: En instalaciones comerciales a gran escala (50 m²), escala correctamente con alta potencia y densidad', () => {
    const commercialSetup: YieldInputs = {
      environment: 'indoor',
      space: 'cuarto',
      areaM2: 50.0,
      plantCount: 200, // 4 plantas por m2
      lightType: 'led',
      totalPowerWatts: 25000, // 25 kW (500 W/m2)
      seedType: 'feminizada',
      dominantSpecies: 'hibrida',
      cultivatorLevel: 'avanzado',
      potVolumeLiters: 11,
    };

    const result = calculateYield(commercialSetup);

    expect(result.densityAnalysis.status).toBe('optima');
    expect(result.densityAnalysis.areaPerPlantM2).toBe(0.25);
    expect(result.totalGramsEstimated).toBeGreaterThan(10000); // Más de 10 kg
    expect(result.gramsPerWatt).toBeGreaterThan(0.4);
  });

  it('TC-13: Si se incluye "ninguna" (Sin Podas), el factor de entrenamiento se resetea a 1.00 sin bonus', () => {
    const withNinguna = calculateTrainingFactor(['ninguna']);
    expect(withNinguna.factor).toBe(1.00);
    expect(withNinguna.capHit).toBe(false);

    // Si por algún motivo viniera mezclado, "ninguna" siempre tiene prioridad de reseteo
    const mixed = calculateTrainingFactor(['topping', 'scrog', 'ninguna']);
    expect(mixed.factor).toBe(1.00);
    expect(mixed.capHit).toBe(false);
  });

  it('TC-14: Con 14 m² y maceta de 11L (0.18 m²/pl), el límite es 77 plantas y ninguna opción rápida dispara el alerta rojo', () => {
    const areaM2 = 14;
    const potVolumeLiters = 11; // 0.18 m²/pl -> 14 / 0.18 = 77 plantas máx
    const potMaxPlants = Math.floor(Number((areaM2 / 0.18).toFixed(6)));
    expect(potMaxPlants).toBe(77);

    const presets = [
      { id: 'scrog', multiplier: 3, expectedSpace: 42, expectedFinal: 42, expectedLimited: false },
      { id: 'estandar', multiplier: 4.5, expectedSpace: 63, expectedFinal: 63, expectedLimited: false },
      { id: 'intensivo', multiplier: 8, expectedSpace: 112, expectedFinal: 77, expectedLimited: true },
      { id: 'sog', multiplier: 16, expectedSpace: 224, expectedFinal: 77, expectedLimited: true },
    ];

    for (const p of presets) {
      const spaceLimit = Math.round(areaM2 * p.multiplier);
      const count = Math.min(spaceLimit, potMaxPlants);
      const limitedByPot = spaceLimit > potMaxPlants;

      expect(spaceLimit).toBe(p.expectedSpace);
      expect(count).toBe(p.expectedFinal);
      expect(limitedByPot).toBe(p.expectedLimited);

      const res = calculateYield({
        environment: 'indoor',
        space: 'carpa',
        areaM2,
        plantCount: count,
        potVolumeLiters,
        lightType: 'led',
        totalPowerWatts: 6300,
        seedType: 'feminizada',
        dominantSpecies: 'hibrida',
        cultivatorLevel: 'intermedio',
      });

      expect(res.densityAnalysis.recommendedMaxPlants).toBe(77);
      expect(res.densityAnalysis.status).not.toBe('excedida');
    }

    // Si el usuario ingresa manualmente 78 plantas (> 77), sí debe aparecer el alerta rojo
    const manualExceeded = calculateYield({
      environment: 'indoor',
      space: 'carpa',
      areaM2,
      plantCount: 78,
      potVolumeLiters,
      lightType: 'led',
      totalPowerWatts: 6300,
      seedType: 'feminizada',
      dominantSpecies: 'hibrida',
      cultivatorLevel: 'intermedio',
    });
    expect(manualExceeded.densityAnalysis.status).toBe('excedida');
  });

  it('TC-15: Aplica coeficientes exactos de tamaño de maceta (7L->0.75, 11L->1.00, 18L->1.15, 25L->1.25, 50L->1.40) y semilla regular (1.05x)', () => {
    const baseInputs = {
      environment: 'indoor' as const,
      space: 'carpa' as const,
      areaM2: 1.0,
      plantCount: 4,
      lightType: 'led' as const,
      totalPowerWatts: 300,
      seedType: 'feminizada' as const,
      dominantSpecies: 'hibrida' as const,
      cultivatorLevel: 'intermedio' as const,
    };

    expect(calculateYield({ ...baseInputs, potVolumeLiters: 7 }).appliedFactors.potFactor).toBe(0.75);
    expect(calculateYield({ ...baseInputs, potVolumeLiters: 11 }).appliedFactors.potFactor).toBe(1.0);
    expect(calculateYield({ ...baseInputs, potVolumeLiters: 18 }).appliedFactors.potFactor).toBe(1.15);
    expect(calculateYield({ ...baseInputs, potVolumeLiters: 25 }).appliedFactors.potFactor).toBe(1.25);
    expect(calculateYield({ ...baseInputs, potVolumeLiters: 50 }).appliedFactors.potFactor).toBe(1.4);

    const resRegular = calculateYield({ ...baseInputs, seedType: 'regular' });
    expect(resRegular.appliedFactors.autoflowerMultiplier).toBe(1.05);

    const resStrainExact = calculateYield({ ...baseInputs, strainBaseYieldGramsM2: 535 });
    expect(resStrainExact.appliedFactors.baseGeneticsGrams).toBe(535);
  });
});
