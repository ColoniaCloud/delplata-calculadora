import { LightType } from '@/features/tools/types/agronomy';
import { LIGHT_EFFICIENCIES, getLightFactorFromPpfd } from '@/features/tools/config/light-sources';
import { estimateOutdoorPpfd } from '@/features/tools/config/seasonal-outdoor';

export interface CalculatedLightMetrics {
  ppfd: number;
  lightFactor: number;
  isOutdoorEstimate: boolean;
  confidence: 'alta' | 'media' | 'baja';
  disclaimer?: string;
}

/**
 * Calcula o estima el PPFD y el factor de luz agronómico resultante.
 * En Indoor: Potencia (W) * Eficiencia (umol/W) / Área (m2).
 * En Outdoor: Estimación estacional conservadora por horas de sol y mes de cosecha (Anexo v1.0 Sec 4).
 */
export function calculateLightMetrics(params: {
  isOutdoor: boolean;
  areaM2: number;
  lightType: LightType;
  totalWatts: number;
  manualPpfd?: number;
  outdoorDirectSunHours?: number;
  outdoorHarvestMonth?: number;
}): CalculatedLightMetrics {
  const {
    isOutdoor,
    areaM2,
    lightType,
    totalWatts,
    manualPpfd,
    outdoorDirectSunHours,
    outdoorHarvestMonth,
  } = params;

  // Si el cultivador ingresó un PPFD medido directamente con sensor quantum
  if (manualPpfd && manualPpfd > 0) {
    const factor = getLightFactorFromPpfd(manualPpfd);
    return {
      ppfd: manualPpfd,
      lightFactor: factor,
      isOutdoorEstimate: false,
      confidence: 'alta',
      disclaimer: 'Basado en lectura manual de sensor PAR/PPFD aportada por el usuario.',
    };
  }

  // Outdoor
  if (isOutdoor || lightType === 'natural') {
    const sunHours = outdoorDirectSunHours ?? 7;
    const harvestMonth = outdoorHarvestMonth ?? 4; // Por defecto Abril en Argentina
    const solarData = estimateOutdoorPpfd(sunHours, harvestMonth);
    const factor = getLightFactorFromPpfd(solarData.estimatedPpfd);

    return {
      ppfd: solarData.estimatedPpfd,
      lightFactor: factor,
      isOutdoorEstimate: true,
      confidence: solarData.confidence,
      disclaimer: solarData.disclaimer,
    };
  }

  // Indoor calculado
  const safeArea = Math.max(0.1, areaM2);
  const efficiency = LIGHT_EFFICIENCIES[lightType]?.micromolesPerWatt ?? 2.2;

  // PPFD estimado promedio sobre la superficie de cultivo
  const rawPpfd = Math.round((totalWatts * efficiency) / safeArea);
  const factor = getLightFactorFromPpfd(rawPpfd);

  return {
    ppfd: rawPpfd,
    lightFactor: factor,
    isOutdoorEstimate: false,
    confidence: 'alta',
  };
}
