import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import { POST as calculatePost } from '@/app/calculadora/api/calculate/route';
import { GET as geneticsGet } from '@/app/calculadora/api/genetics/route';
import { middleware } from '@/middleware';
import { DEL_PLATA_STRAINS } from '@/features/tools/config/genetics-catalog';

describe('Chequeo Integral del Sistema (Cálculos, Resultados, Endpoints y Seguridad)', () => {
  it('1. Bloquea peticiones a /api/calculate sin cabecera oficial x-delplata-client (403)', async () => {
    const req = new NextRequest('http://localhost:3001/api/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'calculateState' }),
    });
    const res = await calculatePost(req);
    expect(res.status).toBe(403);
  });

  it('2. Calcula Rendimiento, EC/pH y Riego simultáneamente vía /api/calculate (calculateState)', async () => {
    const req = new NextRequest('http://localhost:3001/api/calculate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-delplata-client': 'v4.2',
      },
      body: JSON.stringify({
        action: 'calculateState',
        yieldInputs: {
          environment: 'indoor',
          space: 'carpa',
          areaM2: 1.0,
          plantCount: 4,
          lightType: 'led',
          totalPowerWatts: 300,
          seedType: 'feminizada',
          dominantSpecies: 'hibrida',
          cultivatorLevel: 'intermedio',
          potVolumeLiters: 11,
          substrateType: 'tierra_premium',
          trainingTechniques: ['lst'],
          environmentalControl: { temperature: true, humidity: true, co2: false },
        },
        ecPhInputs: {
          stage: 'floracion_media',
          cycleWeek: 8,
          substrateType: 'coco',
          baseWaterType: 'osmosis',
          baseWaterEc: 0.1,
          baseWaterPh: 6.8,
          seedType: 'feminizada',
          dominantSpecies: 'hibrida',
          feedingSensitivity: 'standard',
        },
        irrigationInputs: {
          potVolumeLiters: 11,
          substrateType: 'coco',
          plantSize: 'grande',
          plantCount: 4,
          phase: 'floracion',
          nutrientBrand: 'biobizz',
          startDate: '2026-10-01',
          temperatureC: 25,
          relativeHumidity: 48,
          nutritionType: 'organica',
          weekTarget: 'engorde',
          baseWaterEc: 0.2,
          feedingSensitivity: 'standard',
          applySafetyDose: true,
        },
      }),
    });

    const res = await calculatePost(req);
    expect(res.status).toBe(200);
    const data = await res.json();

    // Validar Rendimiento
    expect(data.yieldOutputs).toBeDefined();
    expect(data.yieldOutputs.totalGramsEstimated).toBe(198);
    expect(data.yieldOutputs.gramsPerWatt).toBeGreaterThan(0.6);
    expect(data.yieldOutputs.densityAnalysis.status).toBe('optima');

    // Validar EC/pH
    expect(data.ecPhOutputs).toBeDefined();
    expect(data.ecPhOutputs.targetEc.optimal).toBeGreaterThan(1.2);
    expect(data.ecPhOutputs.targetPh.optimal).toBeGreaterThanOrEqual(5.5);
    expect(data.ecPhOutputs.weeklyCycleTable.length).toBe(7);

    // Validar Riego & Fertirrigación
    expect(data.irrigationOutputs).toBeDefined();
    expect(data.irrigationOutputs.litersPerWateringPerPlant).toBeGreaterThan(1.5);
    expect(data.irrigationOutputs.weeklyCalendar.length).toBe(12);
    expect(data.irrigationOutputs.observationChecklist.drainageTargetPercent).toContain('%');
  });

  it('3. Evalúa Selector de Genéticas vía /api/calculate (scoreGenetics): Sin filtros devuelve todo el catálogo', async () => {
    const req = new NextRequest('http://localhost:3001/api/calculate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-delplata-client': 'v4.2',
      },
      body: JSON.stringify({
        action: 'scoreGenetics',
        inputs: {
          goal: null,
          usage: null,
          environment: null,
          experience: null,
          effects: [],
          terpenes: [],
          aromas: [],
          targetThc: null,
          targetCbd: null,
          maxHeightCm: null,
          maxAvailableWeeks: null,
          seedTypePreference: 'indiferente',
          sativaRatio: null,
          expectedYield: 'indiferente',
        },
        searchQuery: '',
        selectedBrand: 'todos',
      }),
    });

    const res = await calculatePost(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.results.length).toBe(DEL_PLATA_STRAINS.length);
    expect(data.results.length).toBeGreaterThanOrEqual(240);
  });

  it('4. Evalúa Selector de Genéticas vía /api/calculate: Uso Medicinal + CBD 25% + THC 0% devuelve cepas CBD al tope', async () => {
    const req = new NextRequest('http://localhost:3001/api/calculate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-delplata-client': 'v4.2',
      },
      body: JSON.stringify({
        action: 'scoreGenetics',
        inputs: {
          goal: 'medicinal',
          usage: 'medicinal',
          environment: 'indoor',
          experience: 'intermedio',
          effects: ['analgesico', 'ansiolitico', 'relajante'],
          terpenes: ['mirceno', 'cariofileno', 'pineno'],
          aromas: ['floral', 'citrico'],
          targetThc: 0,
          targetCbd: 25,
          maxHeightCm: 120,
          maxAvailableWeeks: 9,
          seedTypePreference: 'feminizada',
          sativaRatio: 20,
        },
        searchQuery: '',
        selectedBrand: 'todos',
      }),
    });

    const res = await calculatePost(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    const top5 = data.results.slice(0, 5);
    for (const item of top5) {
      expect(item.strain.cbdPercentage).toBeGreaterThanOrEqual(8);
      expect(item.strain.thcPercentage).toBeLessThanOrEqual(2);
    }
  });

  it('5. Protege /api/genetics contra scraping directo y oculta URL de sitemap fuente', async () => {
    const unauthReq = new NextRequest('http://localhost:3001/api/genetics');
    const unauthRes = await geneticsGet(unauthReq);
    expect(unauthRes.status).toBe(403);

    const authReq = new NextRequest('http://localhost:3001/api/genetics?brand=del%20plata&limit=10', {
      headers: { 'x-delplata-client': 'v4.2' },
    });
    const authRes = await geneticsGet(authReq);
    expect(authRes.status).toBe(200);
    const body = await authRes.json();
    expect(body.source).toBeUndefined();
    expect(body.strains.length).toBeLessThanOrEqual(10);
  });

  it('6. Middleware bloquea herramientas de clonado (HTTrack, Wget, python-requests) y diferencia X-Robots-Tag entre portada pública y rutas privadas', () => {
    const httrackReq = new NextRequest('http://localhost:3001/calculadora/selector-genetica', {
      headers: { 'user-agent': 'Mozilla/4.5 (compatible; HTTrack 3.0x; Windows 98)' },
    });
    const httrackRes = middleware(httrackReq);
    expect(httrackRes.status).toBe(403);

    const homeReq = new NextRequest('http://localhost:3001/calculadora', {
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
    });
    const homeRes = middleware(homeReq);
    expect(homeRes.status).toBe(200);
    expect(homeRes.headers.get('X-Robots-Tag')).toBe(
      'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
    );

    const browserReq = new NextRequest('http://localhost:3001/calculadora/selector-genetica', {
      headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36' },
    });
    const browserRes = middleware(browserReq);
    expect(browserRes.status).toBe(200);
    expect(browserRes.headers.get('X-Robots-Tag')).toBe('noindex, nofollow, noarchive, noimageindex');
  });
});
