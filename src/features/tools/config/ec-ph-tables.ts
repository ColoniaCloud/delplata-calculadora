import { GrowthStage } from '@/features/tools/types/agronomy';

export interface StageEcRange {
  min: number;
  max: number;
  optimal: number;
}

export interface SubstratePhRange {
  min: number;
  max: number;
  optimalMin: number;
  optimalMax: number;
  ideal: number;
}

export type SupportedSubstrate = 'tierra' | 'coco' | 'hidro' | 'aeroponico';

// Tablas base de EC (mS/cm) por fase y sustrato (Specs v1.0)
export const EC_BASE_TABLES: Record<SupportedSubstrate, Record<GrowthStage, StageEcRange>> = {
  tierra: {
    germinacion: { min: 0.4, max: 0.6, optimal: 0.5 },
    plantula: { min: 0.6, max: 0.8, optimal: 0.7 },
    vegetativo: { min: 1.0, max: 1.4, optimal: 1.2 },
    floracion_temprana: { min: 1.4, max: 1.8, optimal: 1.6 },
    floracion_media: { min: 1.6, max: 2.0, optimal: 1.8 },
    floracion_tardia: { min: 1.4, max: 1.8, optimal: 1.6 },
    flush: { min: 0.0, max: 0.4, optimal: 0.2 },
  },
  coco: {
    germinacion: { min: 0.4, max: 0.6, optimal: 0.5 },
    plantula: { min: 0.6, max: 0.8, optimal: 0.7 },
    vegetativo: { min: 1.2, max: 1.6, optimal: 1.4 },
    floracion_temprana: { min: 1.6, max: 2.0, optimal: 1.8 },
    floracion_media: { min: 1.8, max: 2.2, optimal: 2.0 },
    floracion_tardia: { min: 1.6, max: 2.0, optimal: 1.8 },
    flush: { min: 0.0, max: 0.4, optimal: 0.2 },
  },
  hidro: {
    germinacion: { min: 0.4, max: 0.6, optimal: 0.5 },
    plantula: { min: 0.6, max: 0.8, optimal: 0.7 },
    vegetativo: { min: 1.2, max: 1.8, optimal: 1.5 },
    floracion_temprana: { min: 1.6, max: 2.2, optimal: 1.9 },
    floracion_media: { min: 1.8, max: 2.4, optimal: 2.1 },
    floracion_tardia: { min: 1.6, max: 2.0, optimal: 1.8 },
    flush: { min: 0.0, max: 0.4, optimal: 0.2 },
  },
  aeroponico: {
    germinacion: { min: 0.4, max: 0.6, optimal: 0.5 },
    plantula: { min: 0.6, max: 0.8, optimal: 0.7 },
    vegetativo: { min: 1.2, max: 1.8, optimal: 1.5 },
    floracion_temprana: { min: 1.6, max: 2.2, optimal: 1.9 },
    floracion_media: { min: 1.8, max: 2.4, optimal: 2.1 },
    floracion_tardia: { min: 1.6, max: 2.0, optimal: 1.8 },
    flush: { min: 0.0, max: 0.4, optimal: 0.2 },
  },
};

// Tablas base de pH por sustrato (Specs v1.0)
export const PH_BASE_TABLES: Record<SupportedSubstrate, SubstratePhRange> = {
  tierra: {
    min: 6.0,
    max: 7.0,
    optimalMin: 6.2,
    optimalMax: 6.8,
    ideal: 6.5,
  },
  coco: {
    min: 5.5,
    max: 6.5,
    optimalMin: 5.8,
    optimalMax: 6.2,
    ideal: 6.0,
  },
  hidro: {
    min: 5.5,
    max: 6.5,
    optimalMin: 5.8,
    optimalMax: 6.0,
    ideal: 5.8,
  },
  aeroponico: {
    min: 5.5,
    max: 6.0,
    optimalMin: 5.7,
    optimalMax: 5.9,
    ideal: 5.8,
  },
};

// Conversiones de conductividad eléctrica (EC) a sólidos disueltos (TDS PPM)
export function convertEcToPpm(ecMsCm: number, unit: 'mS/cm' | 'ppm500' | 'ppm700'): number {
  if (unit === 'mS/cm') return Number(ecMsCm.toFixed(2));
  if (unit === 'ppm500') return Math.round(ecMsCm * 500);
  return Math.round(ecMsCm * 700);
}

export function convertPpmToEc(value: number, unit: 'mS/cm' | 'ppm500' | 'ppm700'): number {
  if (unit === 'mS/cm') return value;
  if (unit === 'ppm500') return Number((value / 500).toFixed(2));
  return Number((value / 700).toFixed(2));
}
