// Reglas agronómicas de densidad vegetal y relación entre superficie efectiva, volumen de maceta y cantidad de plantas.
// Basado en Especificaciones Técnicas v1.0 y recomendaciones Del Plata Seeds.

export interface DensityRecommendation {
  minAreaPerPlant: number;   // Espacio vital mínimo (m²) por planta
  idealAreaPerPlant: number; // Espacio óptimo recomendado (m²)
  typicalPlantsPerM2: string;// Rango típico
}

export interface PotSizeOption {
  id: string;
  label: string;
  volumeLiters: number;
  minAreaPerPlant: number;
}

export const POT_SIZE_OPTIONS: PotSizeOption[] = [
  { id: 'pequena', label: 'Pequeña (maceta)', volumeLiters: 7, minAreaPerPlant: 0.09 },
  { id: 'estandar', label: 'Estándar', volumeLiters: 11, minAreaPerPlant: 0.18 },
  { id: 'mediana', label: 'Mediana', volumeLiters: 18, minAreaPerPlant: 0.25 },
  { id: 'grande', label: 'Grande', volumeLiters: 25, minAreaPerPlant: 0.36 },
  { id: 'contenedor', label: 'Contenedor', volumeLiters: 50, minAreaPerPlant: 0.64 },
];

/**
 * Retorna los requerimientos de superficie por planta según la tabla unificada de volumen de maceta:
 * - 7L  → 0.09 m²/pl
 * - 11L → 0.18 m²/pl
 * - 18L → 0.25 m²/pl
 * - 25L → 0.36 m²/pl
 * - 50L → 0.64 m²/pl
 */
export function getPotFootprintRecommendation(potVolumeLiters: number, _isOutdoor?: boolean): DensityRecommendation {
  if (potVolumeLiters <= 7) {
    return { minAreaPerPlant: 0.09, idealAreaPerPlant: 0.14, typicalPlantsPerM2: '8 a 11 plantas/m²' };
  } else if (potVolumeLiters <= 11) {
    return { minAreaPerPlant: 0.18, idealAreaPerPlant: 0.25, typicalPlantsPerM2: '4 a 5 plantas/m²' };
  } else if (potVolumeLiters <= 20) {
    return { minAreaPerPlant: 0.25, idealAreaPerPlant: 0.35, typicalPlantsPerM2: '3 a 4 plantas/m²' };
  } else if (potVolumeLiters <= 25) {
    return { minAreaPerPlant: 0.36, idealAreaPerPlant: 0.50, typicalPlantsPerM2: '2 a 3 plantas/m²' };
  } else {
    return { minAreaPerPlant: 0.64, idealAreaPerPlant: 0.90, typicalPlantsPerM2: '1 a 2 plantas/m²' };
  }
}

export interface PlantDensityAnalysis {
  status: 'optima' | 'excedida' | 'baja';
  areaPerPlantM2: number;
  recommendedMinPlants: number;
  recommendedMaxPlants: number;
  recommendedMinAreaM2: number;
  densityFactor: number; // Factor multiplicador agronómico sobre el rendimiento
  alertTitle?: string;
  alertMessage?: string;
}

/**
 * Analiza la relación agronómica entre la superficie efectiva (m2), la cantidad de plantas y el volumen de maceta.
 */
export function analyzePlantDensity(params: {
  areaM2: number;
  plantCount: number;
  potVolumeLiters: number;
  isOutdoor: boolean;
  hasScrog?: boolean;
  hasSog?: boolean;
}): PlantDensityAnalysis {
  const { areaM2, plantCount, potVolumeLiters, isOutdoor, hasScrog, hasSog } = params;

  const safeArea = Math.max(0.1, areaM2);
  const safeCount = Math.max(1, plantCount);
  const areaPerPlantM2 = Number((safeArea / safeCount).toFixed(2));

  const footprint = getPotFootprintRecommendation(potVolumeLiters, isOutdoor);

  // Superficie mínima requerida para la cantidad de plantas seleccionadas
  const recommendedMinAreaM2 = Number((safeCount * footprint.minAreaPerPlant).toFixed(2));

  // Cantidad de plantas máxima y mínima recomendadas para el espacio
  const recommendedMaxPlants = Math.max(1, Math.floor(Number((safeArea / footprint.minAreaPerPlant).toFixed(6))));
  const recommendedMinPlants = Math.max(1, Math.ceil(safeArea / (footprint.idealAreaPerPlant * 1.5)));

  // Hacinamiento / Sobrepoblación
  // Si la cantidad de plantas excede lo que la superficie y el tamaño de maceta permiten
  if (safeCount > recommendedMaxPlants) {
    const crowdingRatio = (safeCount * footprint.minAreaPerPlant) / safeArea;
    // Penalización por competencia lumínica, falta de ventilación y microclimas
    // Si tiene SOG con macetas pequeñas la penalización es menor
    const basePenalty = hasSog && potVolumeLiters <= 7 ? 0.90 : Math.max(0.70, Number((1 / Math.sqrt(crowdingRatio)).toFixed(2)));

    return {
      status: 'excedida',
      areaPerPlantM2,
      recommendedMinPlants,
      recommendedMaxPlants,
      recommendedMinAreaM2,
      densityFactor: basePenalty,
      alertTitle: 'Cantidad de plantas excedida para la superficie',
      alertMessage: `Has seleccionado ${safeCount} plantas en ${safeArea.toFixed(2)} m² (${areaPerPlantM2} m²/planta). Con macetas de ${potVolumeLiters}L, la cantidad máxima recomendada para este espacio es de ${recommendedMaxPlants} plantas (espacio mínimo de ${footprint.minAreaPerPlant} m² por maceta). El hacinamiento causará sombreamiento mutuo, tallos espigados, cogollos inferiores poco densos y alto riesgo de hongos (botrytis/oídio).`,
    };
  }

  // Baja densidad (muy pocas plantas para un espacio grande)
  if (safeCount < recommendedMinPlants && !hasScrog && safeArea >= 1.0) {
    // Si no tiene SCROG para guiar el dosel, una sola planta no cubre 2 o 3 m2 en un ciclo estándar
    const coverageRatio = (safeCount * footprint.idealAreaPerPlant) / safeArea;
    const coverageFactor = Math.max(0.65, Number(Math.min(1.0, coverageRatio + 0.20).toFixed(2)));

    return {
      status: 'baja',
      areaPerPlantM2,
      recommendedMinPlants,
      recommendedMaxPlants,
      recommendedMinAreaM2,
      densityFactor: coverageFactor,
      alertTitle: 'Baja densidad de plantas para la superficie',
      alertMessage: `Has seleccionado ${safeCount} planta(s) en ${safeArea.toFixed(2)} m². Sin técnicas de guiado intensivo como SCROG o un periodo vegetativo muy prolongado, quedará espacio sin cubrir y se desperdiciará radiación lumínica. Rango sugerido: ${recommendedMinPlants} a ${recommendedMaxPlants} plantas.`,
    };
  }

  // Densidad equilibrada / óptima
  return {
    status: 'optima',
    areaPerPlantM2,
    recommendedMinPlants,
    recommendedMaxPlants,
    recommendedMinAreaM2,
    densityFactor: 1.00,
  };
}
