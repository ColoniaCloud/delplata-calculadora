// Test suite para Selector de Genética Del Plata Seeds
import { describe, it, expect } from 'vitest';
import { scoreGenetics } from '@/features/tools/lib/calculations/genetic-scoring';
import { GeneticsInputs } from '@/features/tools/types/genetics';
import { DEL_PLATA_STRAINS } from '@/features/tools/config/genetics-catalog';

describe('Selector de Genética - Motor de Scoring', () => {
  it('Recomienda Patagonia Kush como top match para objetivo Relax e Indoor', () => {
    const inputs: GeneticsInputs = {
      goal: 'relax',
      usage: 'recreativo',
      environment: 'indoor',
      experience: 'intermedio',
    };

    const results = scoreGenetics(inputs);
    expect(results.length).toBeGreaterThan(0);
    // Patagonia Kush es índica con efectos relajantes y sedantes
    const patagonia = results.find(r => r.strain.id === 'patagonia_kush');
    expect(patagonia).toBeDefined();
    expect(patagonia!.totalScore).toBeGreaterThanOrEqual(80);
    expect(patagonia!.breakdown.effectMatchScore).toBeGreaterThanOrEqual(80);
    expect(results[0].totalScore).toBeGreaterThanOrEqual(80);
  });

  it('Recomienda Gala CBD como top match para uso Medicinal con alto CBD', () => {
    const inputs: GeneticsInputs = {
      goal: 'medicinal',
      usage: 'medicinal',
      environment: 'indoor',
      experience: 'principiante',
      targetCbd: 18,
      targetThc: 1,
    };

    const results = scoreGenetics(inputs);
    const gala = results.find(r => r.strain.id === 'gala_cbd');
    expect(gala).toBeDefined();
    expect(gala!.breakdown.cannabinoidMatchScore).toBeGreaterThanOrEqual(90);
    expect(gala!.totalScore).toBeGreaterThanOrEqual(85);
    expect(results[0].totalScore).toBeGreaterThanOrEqual(85);
  });

  it('Aplica penalización de altura (-30 pts en condiciones) si la planta excede el espacio', () => {
    // River Haze (Silver River Seeds) mide 140cm en indoor. Con espacio de 80cm debe penalizarse.
    const inputsWithHeightLimit: GeneticsInputs = {
      goal: 'euforia',
      usage: 'recreativo',
      environment: 'indoor',
      experience: 'intermedio',
      maxHeightCm: 80,
    };

    const results = scoreGenetics(inputsWithHeightLimit);
    const haze = results.find(r => r.strain.id === 'river_haze')!;
    expect(haze.penalties.some(p => p.includes('supera tu espacio'))).toBe(true);
    expect(haze.breakdown.conditionsMatchScore).toBeLessThanOrEqual(70);
  });

  it('Aplica penalización por ciclo (-40 pts en tiempo) si el ciclo excede las semanas disponibles', () => {
    // Si el usuario solo tiene 8 semanas disponibles, River Haze (14 semanas) debe penalizarse
    const inputsWithShortTime: GeneticsInputs = {
      goal: 'produccion',
      usage: 'recreativo',
      environment: 'indoor',
      experience: 'avanzado',
      maxAvailableWeeks: 8,
    };

    const results = scoreGenetics(inputsWithShortTime);
    const haze = results.find(r => r.strain.id === 'river_haze')!;
    expect(haze.penalties.some(p => p.includes('supera tu límite'))).toBe(true);
    expect(haze.breakdown.timeDifficultyMatchScore).toBeLessThanOrEqual(60);
  });

  it('Calcula desglose de 5 categorías ponderadas que suman el score total', () => {
    const inputs: GeneticsInputs = {
      goal: 'equilibrio',
      usage: 'ambos',
      environment: 'indoor',
      experience: 'intermedio',
    };

    const results = scoreGenetics(inputs);
    const first = results[0];
    const b = first!.breakdown;

    const reconstructed = Math.round(
      b.effectMatchScore * 0.30 +
      b.conditionsMatchScore * 0.25 +
      b.cannabinoidMatchScore * 0.20 +
      b.timeDifficultyMatchScore * 0.15 +
      b.terpenesMatchScore * 0.10
    );

    expect(Math.abs(first!.totalScore - reconstructed)).toBeLessThanOrEqual(1);
  });

  it('Prioriza cepas de CBD y penaliza cepas de alto THC cuando se selecciona uso medicinal', () => {
    const inputs: GeneticsInputs = {
      goal: 'medicinal',
      usage: 'medicinal',
      environment: 'indoor',
      experience: 'intermedio',
    };

    const results = scoreGenetics(inputs);

    // Las variedades con alto CBD deben estar en el top con score >= 90%
    const topStrains = results.slice(0, 5);
    for (const res of topStrains) {
      expect(res.strain.cbdPercentage).toBeGreaterThanOrEqual(8.0);
      expect(res.totalScore).toBeGreaterThanOrEqual(90);
    }

    // Una variedad recreativa de alto THC puro (ej. OG Kush) debe tener score bajo (< 50%)
    const ogKush = results.find(r => r.strain.id === 'og_kush');
    expect(ogKush).toBeDefined();
    expect(ogKush!.totalScore).toBeLessThanOrEqual(45);
    expect(ogKush!.penalties.some(p => p.includes('alto THC'))).toBe(true);
  });

  it('Diferencia nítidamente Euforia (Sativas) de Relax (Índicas), evitando que Rainbows aparezca en el top de ambos', () => {
    // 1. Búsqueda por Euforia
    const euforiaInputs: GeneticsInputs = {
      goal: 'euforia',
      usage: 'recreativo',
      environment: 'indoor',
      experience: 'intermedio',
    };
    const euforiaResults = scoreGenetics(euforiaInputs);
    const topEuforia = euforiaResults.slice(0, 5);

    // El top de euforia debe estar compuesto por sativas o híbridas sativas
    expect(topEuforia.some(r => r.strain.id === 'river_haze' || r.strain.id === 'tangie_bsf')).toBe(true);

    // Rainbows BSF (índica 80%) NO debe estar en el top 5 de euforia
    const rainbowsInEuforia = topEuforia.find(r => r.strain.id === 'rainbows_bsf');
    expect(rainbowsInEuforia).toBeUndefined();

    // 2. Búsqueda por Relax
    const relaxInputs: GeneticsInputs = {
      goal: 'relax',
      usage: 'recreativo',
      environment: 'indoor',
      experience: 'intermedio',
    };
    const relaxResults = scoreGenetics(relaxInputs);
    const rainbowsRelax = relaxResults.find(r => r.strain.id === 'rainbows_bsf');
    const riverHazeRelax = relaxResults.find(r => r.strain.id === 'river_haze');

    // En relax, Rainbows BSF (índica) debe puntuar alto (>= 85%)
    expect(rainbowsRelax).toBeDefined();
    expect(rainbowsRelax!.totalScore).toBeGreaterThanOrEqual(85);

    // River Haze (sativa pura) debe recibir penalización en relax
    expect(riverHazeRelax).toBeDefined();
    expect(riverHazeRelax!.penalties.some(p => p.includes('efecto cerebral estimulante'))).toBe(true);
  });

  it('El catálogo no contiene cepas con efectos contradictorios (ej. somnífero y energizante juntos)', () => {
    const contradictory = DEL_PLATA_STRAINS.filter(
      (s: any) => s.effects.includes('somnifero') && s.effects.includes('energizante')
    );
    expect(contradictory.length).toBe(0);
  });

  it('Selector de tipo de semilla (Autofloreciente vs Feminizada) define las cepas líderes', () => {
    // 1. Si el usuario pide autoflorecientes
    const autoResults = scoreGenetics({
      goal: 'relax',
      usage: 'recreativo',
      environment: 'indoor',
      experience: 'intermedio',
      seedTypePreference: 'autofloreciente',
    });

    const topAutos = autoResults.slice(0, 5);
    for (const res of topAutos) {
      expect(res.strain.seedType).toBe('autofloreciente');
    }

    // 2. Si el usuario pide feminizadas
    const femResults = scoreGenetics({
      goal: 'relax',
      usage: 'recreativo',
      environment: 'indoor',
      experience: 'intermedio',
      seedTypePreference: 'feminizada',
    });

    const topFems = femResults.slice(0, 5);
    for (const res of topFems) {
      expect(res.strain.seedType).toBe('feminizada');
    }
  });

  it('Selector de aroma influye positivamente en el puntaje de terpenos y aromas', () => {
    const baseline = scoreGenetics({
      goal: 'euforia',
      usage: 'recreativo',
      environment: 'indoor',
      experience: 'intermedio',
      aromas: ['diesel'],
    });

    // Cepa con aroma diesel debe tener tag de aroma y buen score en terpenos
    const dieselStrain = baseline.find(r => r.strain.aromas.includes('diesel'));
    expect(dieselStrain).toBeDefined();
    expect(dieselStrain!.breakdown.terpenesMatchScore).toBeGreaterThanOrEqual(40);
    expect(dieselStrain!.matchTags.some(t => t.text.includes('Aroma:'))).toBe(true);
  });

  it('Combinación de selectores múltiples (Euforia + Auto + Cítrico) refina con precisión', () => {
    const combinedResults = scoreGenetics({
      goal: 'euforia',
      usage: 'recreativo',
      environment: 'indoor',
      experience: 'intermedio',
      seedTypePreference: 'autofloreciente',
      aromas: ['citrico'],
      effects: ['euforico', 'energizante'],
    });

    const first = combinedResults[0];
    expect(first).toBeDefined();
    expect(first!.strain.seedType).toBe('autofloreciente');
    expect(first!.strain.dominantSpecies).toBe('sativa');
    expect(first!.strain.effects.some(e => e === 'euforico' || e === 'energizante')).toBe(true);
  });

  it('Filtro Sativa/Índica tiene máxima prioridad sobre el orden y no queda relegado por el THC', () => {
    // Caso 1: Usuario busca 80% Sativa (targetThc = 24%)
    // Variedades sativas auténticas (sat >= 75%) deben encabezar los resultados frente a índicas con 24% THC
    const sativaPreference = scoreGenetics({
      goal: 'euforia',
      usage: 'recreativo',
      environment: 'indoor',
      experience: 'intermedio',
      sativaRatio: 80,
      targetThc: 24,
    });

    const top5Sativa = sativaPreference.slice(0, 5);
    for (const r of top5Sativa) {
      expect(r.strain.sativaPercent).toBeGreaterThanOrEqual(70);
    }

    // Rainbows BSF (índica 80%) con 24% THC NO debe aparecer en el top 5 sativas
    const rainbowsInTopSativa = top5Sativa.find(r => r.strain.id === 'rainbows_bsf');
    expect(rainbowsInTopSativa).toBeUndefined();

    // Caso 2: Usuario busca 80% Índica (sativaRatio = 20, targetThc = 24%)
    const indicaPreference = scoreGenetics({
      goal: 'relax',
      usage: 'recreativo',
      environment: 'indoor',
      experience: 'intermedio',
      sativaRatio: 20,
      targetThc: 24,
    });

    const top5Indica = indicaPreference.slice(0, 5);
    for (const r of top5Indica) {
      expect(r.strain.indicaPercent).toBeGreaterThanOrEqual(70);
    }

    // River Haze (sativa 80%) NO debe aparecer en el top 5 índicas
    const riverHazeInTopIndica = top5Indica.find(r => r.strain.id === 'river_haze');
    expect(riverHazeInTopIndica).toBeUndefined();
  });

  it('100% Sativa ubica a Desfrán primero, Malvina segundo y todas las 80% sobre las 70%', () => {
    const res = scoreGenetics({
      goal: 'euforia',
      usage: 'recreativo',
      environment: 'indoor',
      experience: 'intermedio',
      effects: ['euforico', 'energizante'],
      terpenes: ['limoneno', 'pineno'],
      aromas: ['citrico', 'frutal'],
      targetThc: 24,
      targetCbd: 0.5,
      maxHeightCm: 150,
      maxAvailableWeeks: 9,
      seedTypePreference: 'indiferente',
      sativaRatio: 100,
    });

    // 1. Todas las cepas 100% Sativa (ej. Desfrán, Destro) deben ocupar los primeros puestos
    const pureSativasCount = res.filter(r => r.strain.sativaPercent === 100).length;
    expect(pureSativasCount).toBeGreaterThanOrEqual(1);
    for (let i = 0; i < pureSativasCount; i++) {
      expect(res[i].strain.sativaPercent).toBe(100);
    }
    expect(res.slice(0, pureSativasCount).some(r => r.strain.id === 'desfran')).toBe(true);

    // 2. Inmediatamente después de las 100% Sativa debe aparecer el tier 90% (ej. Malvina - CONICET)
    expect(res[pureSativasCount].strain.sativaPercent).toBe(90);

    // 3. Después del tier 90% aparecen las 85%/80% Sativa antes que cualquier 70%
    const last90Index = res.map(r => r.strain.sativaPercent).lastIndexOf(90);
    const first80Index = res.findIndex(r => r.strain.sativaPercent === 80);
    expect(first80Index).toBeGreaterThan(last90Index);

    // 4. Ninguna cepa del 70% o 60% puede superar a una del 80%
    const last80Index = res.map(r => r.strain.sativaPercent).lastIndexOf(80);
    const first70Index = res.findIndex(r => r.strain.sativaPercent === 70);
    expect(first70Index).toBeGreaterThan(last80Index);
  });

  it('Uso Medicinal + CBD al máximo (25%) + THC en 0% devuelve exclusivamente genéticas de CBD en el top (incluso con sativaRatio definido)', () => {
    const res = scoreGenetics({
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
      sativaRatio: 40,
    });

    // Las primeras 10 variedades feminizadas deben ser TODAS genéticas de CBD puro (CBD >= 7% y THC <= 2%)
    const top10 = res.slice(0, 10);
    for (const item of top10) {
      expect(item.strain.cbdPercentage).toBeGreaterThanOrEqual(7);
      expect(item.strain.thcPercentage).toBeLessThanOrEqual(2);
    }

    // La número 1 debe ser Bubble Gum CBD (25% CBD, 0.3% THC)
    expect(res[0].strain.id).toBe('bubble_gum_cbd');
  });

  it('Mayor Producción prioriza genéticas de alto rendimiento (>= 550 g/m²) sin bloquearse por sativaRatio=45', () => {
    const res = scoreGenetics({
      goal: 'produccion',
      usage: 'recreativo',
      environment: 'indoor',
      experience: 'intermedio',
      effects: ['euforico', 'relajante'],
      terpenes: ['mirceno', 'limoneno', 'cariofileno'],
      aromas: ['frutal', 'dulce'],
      targetThc: 23,
      targetCbd: 1.0,
      maxHeightCm: 120,
      maxAvailableWeeks: 9,
      seedTypePreference: 'feminizada',
      sativaRatio: 45,
    });

    const top5 = res.slice(0, 5);
    for (const item of top5) {
      expect(item.strain.baseYieldGramsM2).toBeGreaterThanOrEqual(550);
    }
  });

  it('Al deshabilitar todos los filtros devuelve el total de genéticas del catálogo sin penalizaciones', () => {
    const res = scoreGenetics({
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
    });

    expect(res.length).toBe(DEL_PLATA_STRAINS.length);
    for (const item of res) {
      expect(item.totalScore).toBe(100);
      expect(item.penalties.length).toBe(0);
    }
  });
});
