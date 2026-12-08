import { describe, it, expect } from 'vitest';
import { convertEcToPpm, convertPpmToEc } from '@/features/tools/config/ec-ph-tables';

describe('Conversiones de Unidades de Conductividad (EC y PPM)', () => {
  // TC-09: Conversión matemática exacta entre mS/cm, ppm-500 y ppm-700
  it('TC-09: Convierte correctamente mS/cm a ppm-500 (escala Hanna) y ppm-700 (escala Truncheon)', () => {
    const ecValue = 1.4; // mS/cm

    const ppm500 = convertEcToPpm(ecValue, 'ppm500');
    const ppm700 = convertEcToPpm(ecValue, 'ppm700');

    expect(ppm500).toBe(700); // 1.4 * 500 = 700
    expect(ppm700).toBe(980); // 1.4 * 700 = 980

    // Conversión inversa
    expect(convertPpmToEc(700, 'ppm500')).toBe(1.4);
    expect(convertPpmToEc(980, 'ppm700')).toBe(1.4);
  });
});
