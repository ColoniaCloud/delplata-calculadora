// Coeficientes estacionales para cultivo exterior en Argentina (Hemisferio Sur)
// Anexo v1.0 Sec 4: Conversión de luz solar exterior a PPFD equivalente

export interface SeasonalSolarCoefficient {
  monthName: string;
  season: 'verano' | 'otonio' | 'invierno' | 'primavera';
  coefficient: number; // Factor multiplicador estacional
  avgDailySunHoursReference: number;
}

// Meses 1 a 12 (Enero = 1, Diciembre = 12)
export const ARGENTINA_SEASONAL_COEFFICIENTS: Record<number, SeasonalSolarCoefficient> = {
  1: { monthName: 'Enero', season: 'verano', coefficient: 1.25, avgDailySunHoursReference: 10 },
  2: { monthName: 'Febrero', season: 'verano', coefficient: 1.20, avgDailySunHoursReference: 9 },
  3: { monthName: 'Marzo', season: 'otonio', coefficient: 1.05, avgDailySunHoursReference: 8 },
  4: { monthName: 'Abril', season: 'otonio', coefficient: 0.90, avgDailySunHoursReference: 7 }, // Cosecha clásica exterior
  5: { monthName: 'Mayo', season: 'otonio', coefficient: 0.75, avgDailySunHoursReference: 6 },
  6: { monthName: 'Junio', season: 'invierno', coefficient: 0.60, avgDailySunHoursReference: 5 },
  7: { monthName: 'Julio', season: 'invierno', coefficient: 0.60, avgDailySunHoursReference: 5 },
  8: { monthName: 'Agosto', season: 'invierno', coefficient: 0.70, avgDailySunHoursReference: 6 },
  9: { monthName: 'Septiembre', season: 'primavera', coefficient: 0.85, avgDailySunHoursReference: 7 },
  10: { monthName: 'Octubre', season: 'primavera', coefficient: 1.00, avgDailySunHoursReference: 8 },
  11: { monthName: 'Noviembre', season: 'primavera', coefficient: 1.10, avgDailySunHoursReference: 9 },
  12: { monthName: 'Diciembre', season: 'verano', coefficient: 1.25, avgDailySunHoursReference: 10 },
};

/**
 * Calcula el PPFD exterior equivalente estimado según horas de sol directo y mes de cosecha.
 * No es una medición de laboratorio; es un modelo orientativo para el hemisferio sur (Argentina).
 */
export function estimateOutdoorPpfd(directSunHours: number, harvestMonth: number = 4): {
  estimatedPpfd: number;
  confidence: 'baja' | 'media';
  disclaimer: string;
} {
  const monthData = ARGENTINA_SEASONAL_COEFFICIENTS[harvestMonth] || ARGENTINA_SEASONAL_COEFFICIENTS[4];
  
  // Base: 7 horas de sol pleno en otoño templado aportan aprox ~550 umol/m2/s equivalente medio diurno
  const normalizedSunHours = Math.max(2, Math.min(14, directSunHours));
  const baseEquivPpfd = (normalizedSunHours / 7.5) * 550;
  const rawPpfd = Math.round(baseEquivPpfd * monthData!.coefficient);
  const estimatedPpfd = Math.max(150, Math.min(1300, rawPpfd));

  return {
    estimatedPpfd,
    confidence: 'baja', // Anexo v1.0 Sec 4: siempre confianza reducida en outdoor
    disclaimer: `Estimación conservadora para ${monthData!.monthName} (${monthData!.season}) con ${normalizedSunHours}h de sol directo. Factores como nubosidad, orientación, sombras urbanas y microclima pueden alterar la radiación real.`,
  };
}
