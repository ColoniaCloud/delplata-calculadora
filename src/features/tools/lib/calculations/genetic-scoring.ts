// Motor de Scoring para Selector de Genética Del Plata Seeds v1.0
// Conforme a fórmulas matemáticas de precisión agronómica

import {
  GeneticsInputs,
  GeneticsMatchResult,
  Strain,
  EffectTag,
} from '@/features/tools/types/genetics';
import { DEL_PLATA_STRAINS } from '@/features/tools/config/genetics-catalog';

export function scoreGenetics(
  inputs: GeneticsInputs,
  catalog: Strain[] = DEL_PLATA_STRAINS
): GeneticsMatchResult[] {
  const results: GeneticsMatchResult[] = [];

  // 1. Mapeo de objetivo y uso hacia etiquetas de efecto esperadas
  const targetEffects: EffectTag[] = [];
  if (inputs.effects && inputs.effects.length > 0) {
    targetEffects.push(...inputs.effects);
  } else if (inputs.goal) {
    if (inputs.goal === 'relax') {
      targetEffects.push('relajante', 'somnifero');
    } else if (inputs.goal === 'medicinal') {
      targetEffects.push('analgesico', 'ansiolitico', 'relajante');
    } else if (inputs.goal === 'euforia') {
      targetEffects.push('euforico', 'energizante', 'social');
    } else if (inputs.goal === 'produccion') {
      targetEffects.push('euforico', 'relajante');
    } else if (inputs.goal === 'equilibrio') {
      targetEffects.push('euforico', 'relajante', 'creativo');
    }
  }

  // Cannabinoides objetivo:
  // - Si es null, el usuario deshabilitó explícitamente ese slider en la UI.
  // - Si es undefined, solo inferir un valor por defecto cuando goal o usage estén activos.
  let targetThc: number | null = inputs.targetThc ?? null;
  let targetCbd: number | null = inputs.targetCbd ?? null;

  const isMedicinalSelected =
    inputs.goal === 'medicinal' ||
    inputs.usage === 'medicinal' ||
    (typeof targetCbd === 'number' && targetCbd >= 5.0);

  if (inputs.targetThc === undefined && (inputs.goal || inputs.usage)) {
    if (isMedicinalSelected) {
      targetThc = 1.0;
    } else if (inputs.usage === 'recreativo' || inputs.goal === 'euforia') {
      targetThc = 24.0;
    } else {
      targetThc = 18.0;
    }
  }

  if (inputs.targetCbd === undefined && (inputs.goal || inputs.usage)) {
    if (isMedicinalSelected) {
      targetCbd = 16.0;
    } else if (inputs.usage === 'recreativo' || inputs.goal === 'euforia') {
      targetCbd = 0.5;
    } else {
      targetCbd = 3.0;
    }
  }

  const isLowThcRequested = typeof targetThc === 'number' && targetThc <= 5.0;
  const hasSativaFilter = typeof inputs.sativaRatio === 'number';

  for (const strain of catalog) {
    const matchTags: { text: string; positive: boolean }[] = [];
    const penalties: string[] = [];

    // --- CATEGORÍA 1: EFECTO / OBJETIVO (30%) ---
    let effectScore = 100;
    if (targetEffects.length > 0) {
      const matched = strain.effects.filter(e => targetEffects.includes(e));
      effectScore = Math.min(100, Math.round((matched.length / targetEffects.length) * 100));
      if (matched.length > 0) {
        matchTags.push({ text: `Efecto: ${matched.join(', ')}`, positive: true });
      }
    } else if (inputs.goal) {
      effectScore = 80;
    }

    // Alineación botánica especie vs objetivo de efecto
    if (inputs.goal === 'euforia' && !isMedicinalSelected) {
      if (strain.dominantSpecies === 'sativa') {
        effectScore = Math.min(100, effectScore + 15);
      } else if (strain.dominantSpecies === 'indica') {
        effectScore = Math.max(10, effectScore - 35);
      }
    } else if (inputs.goal === 'relax' && !isMedicinalSelected) {
      if (strain.dominantSpecies === 'indica') {
        effectScore = Math.min(100, effectScore + 15);
      } else if (strain.dominantSpecies === 'sativa') {
        effectScore = Math.max(10, effectScore - 35);
      }
    } else if (inputs.goal === 'equilibrio') {
      if (strain.dominantSpecies === 'hibrida') {
        effectScore = Math.min(100, effectScore + 15);
      }
    }

    if (inputs.goal === 'produccion' || inputs.expectedYield === 'maximo') {
      if (strain.baseYieldGramsM2 >= 550) {
        effectScore = Math.min(100, effectScore + 25);
        matchTags.push({ text: `Alta producción: ${strain.baseYieldGramsM2} g/m²`, positive: true });
      } else if (strain.baseYieldGramsM2 >= 500) {
        effectScore = Math.min(100, effectScore + 15);
        matchTags.push({ text: `Buena producción: ${strain.baseYieldGramsM2} g/m²`, positive: true });
      } else if (strain.baseYieldGramsM2 < 450) {
        effectScore = Math.max(20, effectScore - 25);
      }
    }

    // Alineación por predominancia Sativa / Índica solicitada (solo si el filtro está habilitado)
    let ratioPenalty = 0;
    let ratioBonus = 0;
    let lineageDiscrepancyDeduction = 0;
    const isLineageSecondary = isMedicinalSelected || inputs.goal === 'produccion';

    if (hasSativaFilter) {
      const ratioDiff = Math.abs((inputs.sativaRatio as number) - strain.sativaPercent);
      if (ratioDiff === 0) {
        effectScore = Math.min(100, effectScore + 25);
        ratioBonus = isLineageSecondary ? 4 : 12;
        matchTags.push({
          text: `Linaje 100% exacto (${strain.sativaPercent}% Sat / ${strain.indicaPercent}% Ind)`,
          positive: true,
        });
      } else if (ratioDiff <= 5) {
        effectScore = Math.min(100, effectScore + 20);
        ratioBonus = isLineageSecondary ? 3 : 8;
        matchTags.push({
          text: `Linaje exacto (${strain.sativaPercent}% Sat / ${strain.indicaPercent}% Ind)`,
          positive: true,
        });
      } else if (ratioDiff <= 15) {
        effectScore = Math.min(100, effectScore + 15);
        ratioBonus = isLineageSecondary ? 2 : 4;
        matchTags.push({
          text: `Linaje altamente compatible (${strain.sativaPercent}% Sat / ${strain.indicaPercent}% Ind)`,
          positive: true,
        });
      } else if (ratioDiff <= 25) {
        effectScore = Math.min(100, effectScore + 5);
        matchTags.push({
          text: `Linaje compatible (${strain.sativaPercent}% Sat / ${strain.indicaPercent}% Ind)`,
          positive: true,
        });
      } else if (!isLineageSecondary) {
        const excess = ratioDiff - 25;
        effectScore = Math.max(10, effectScore - Math.min(50, Math.round(excess * 0.9)));
        ratioPenalty = Math.min(40, Math.round(excess * 0.5));
        penalties.push(`Predominancia (${strain.sativaPercent}% Sativa / ${strain.indicaPercent}% Índica) difiere de tu objetivo`);
        matchTags.push({
          text: `Linaje divergente (${strain.sativaPercent}% Sat / ${strain.indicaPercent}% Ind)`,
          positive: false,
        });
      }

      lineageDiscrepancyDeduction = isLineageSecondary
        ? Math.round(ratioDiff * 0.05)
        : Math.round(ratioDiff * 0.28);
    }

    // --- CATEGORÍA 2: CONDICIONES DE CULTIVO (25%) ---
    let conditionsScore = 100;
    const isIndoor = inputs.environment === 'indoor';
    const isOutdoor = inputs.environment === 'outdoor';

    if (inputs.environment) {
      if (strain.environment !== 'both') {
        if (isIndoor && strain.environment !== 'indoor') {
          conditionsScore -= 30;
          penalties.push('Variedad no ideal para indoor');
        } else if (isOutdoor && strain.environment !== 'outdoor') {
          conditionsScore -= 30;
          penalties.push('Variedad sensible a la intemperie');
        }
      } else {
        matchTags.push({ text: `Apta para ${inputs.environment}`, positive: true });
      }
    }

    // Altura máxima proporcional si supera el espacio (solo si el filtro de altura está activo)
    const strainHeight = isOuterEnvironment(inputs.environment) ? strain.heightCmOutdoor : strain.heightCmIndoor;
    let heightExcess = 0;
    if (typeof inputs.maxHeightCm === 'number' && inputs.maxHeightCm > 0) {
      if (strainHeight > inputs.maxHeightCm) {
        heightExcess = strainHeight - inputs.maxHeightCm;
        const penaltyAmount = Math.min(60, Math.round(20 + heightExcess * 0.8));
        conditionsScore = Math.max(0, conditionsScore - penaltyAmount);
        penalties.push(`Altura estimada (${strainHeight}cm) supera tu espacio (${inputs.maxHeightCm}cm)`);
        matchTags.push({ text: `Excede altura máxima (${strainHeight}cm)`, positive: false });
      } else {
        matchTags.push({ text: `Altura compatible (${strainHeight}cm)`, positive: true });
      }
    }

    // Resistencias
    if (inputs.resistances && inputs.resistances.length > 0) {
      const matchedRes = strain.resistances.filter(r => inputs.resistances!.includes(r));
      if (matchedRes.length > 0) {
        matchTags.push({ text: `Resistente a: ${matchedRes.join(', ')}`, positive: true });
      }
    }

    conditionsScore = Math.max(0, Math.min(100, conditionsScore));

    // --- CATEGORÍA 3: PERFIL THC / CBD (20%) ---
    let thcPenalty = 0;
    if (typeof targetThc === 'number') {
      const thcDiff = Math.abs(targetThc - strain.thcPercentage);
      if (isLowThcRequested) {
        const effectiveLowThcDiff = Math.max(0, strain.thcPercentage - Math.max(1.0, targetThc));
        thcPenalty = effectiveLowThcDiff * 2.5;
      } else if (targetThc >= 26) {
        // Prioridad "Que sea potente": premiar >= 24% THC y penalizar cepas suaves
        const deficit = Math.max(0, 24 - strain.thcPercentage);
        thcPenalty = deficit * 4.5;
      } else {
        const effectiveThcDiff = Math.max(0, thcDiff - 4);
        thcPenalty = effectiveThcDiff * 0.75;
      }
    }

    let cbdPenalty = 0;
    if (typeof targetCbd === 'number') {
      const cbdDiff = Math.abs(targetCbd - strain.cbdPercentage);
      if (isMedicinalSelected) {
        if (strain.cbdPercentage >= 10.0 && targetCbd >= 10.0) {
          cbdPenalty = cbdDiff * 1.2;
        } else if (strain.cbdPercentage >= 4.0) {
          cbdPenalty = cbdDiff * 2.5;
        } else {
          cbdPenalty = Math.max(55, cbdDiff * 5);
        }
      } else {
        const effectiveCbdDiff = Math.max(0, cbdDiff - 1.5);
        cbdPenalty = effectiveCbdDiff * 2;
      }
    }

    const cannabinoidScore = Math.max(0, Math.min(100, Math.round(100 - (thcPenalty + cbdPenalty))));

    matchTags.push({
      text: `THC ${strain.thcPercentage}% | CBD ${strain.cbdPercentage}%`,
      positive: cannabinoidScore >= 70,
    });

    // --- CATEGORÍA 4: TIEMPO Y DIFICULTAD (15%) ---
    let timeDifficultyScore = 100;

    // Dificultad (solo si el filtro de experiencia está habilitado)
    if (inputs.experience) {
      const difficultyLevelMap: Record<string, number> = { facil: 1, media: 2, dificil: 3 };
      const expLevelMap: Record<string, number> = { principiante: 1, intermedio: 2, avanzado: 3, experto: 3 };

      const strainDiffVal = difficultyLevelMap[strain.difficulty] || 2;
      const userExpVal = expLevelMap[inputs.experience] || 2;

      if (strainDiffVal <= userExpVal) {
        timeDifficultyScore = 100;
        matchTags.push({ text: `Dificultad ${strain.difficulty} adecuada a tu nivel`, positive: true });
      } else if (strainDiffVal - userExpVal === 1) {
        timeDifficultyScore = 70;
        matchTags.push({ text: `Dificultad ${strain.difficulty} (requiere atención)`, positive: true });
      } else {
        timeDifficultyScore = 40;
        penalties.push(`Dificultad ${strain.difficulty} puede ser desafiante para principiantes`);
        matchTags.push({ text: `Dificultad avanzada para tu nivel`, positive: false });
      }
    }

    // Tiempo de floración (solo si el filtro de semanas máximas está activo)
    if (typeof inputs.maxAvailableWeeks === 'number' && inputs.maxAvailableWeeks > 0) {
      const flowering = strain.floweringWeeks || 9;
      if (flowering > inputs.maxAvailableWeeks) {
        const weeksExceeded = flowering - inputs.maxAvailableWeeks;
        const penalty = Math.min(50, Math.round(20 + weeksExceeded * 15));
        timeDifficultyScore = Math.max(0, timeDifficultyScore - penalty);
        penalties.push(`Floración (${flowering} sem) supera tu límite (${inputs.maxAvailableWeeks} sem)`);
        matchTags.push({ text: `Floración excede límite (${flowering} sem)`, positive: false });
      } else {
        matchTags.push({ text: `Floración dentro de tu límite (${flowering} sem)`, positive: true });
      }
    }

    // Preferencia explícita de semilla (Auto / Feminizada Fotoperiódica)
    let isSeedTypeMismatch = false;
    if (inputs.seedTypePreference && inputs.seedTypePreference !== 'indiferente') {
      if (strain.seedType !== inputs.seedTypePreference) {
        isSeedTypeMismatch = true;
        timeDifficultyScore = Math.max(0, timeDifficultyScore - 60);
        const mismatchLabel =
          inputs.seedTypePreference === 'feminizada' && strain.seedType === 'autofloreciente'
            ? 'fotoperiódica'
            : inputs.seedTypePreference;
        penalties.push(`Semilla ${strain.seedType}, no es ${mismatchLabel}`);
        matchTags.push({ text: `No es ${mismatchLabel}`, positive: false });
      } else {
        matchTags.push({ text: `Semilla ${strain.seedType} confirmada`, positive: true });
      }
    }

    // --- CATEGORÍA 5: AROMA / TERPENOS (10%) ---
    let terpeneRatio = 1;
    if (inputs.terpenes && inputs.terpenes.length > 0) {
      const matchedTerpenes = strain.terpenes.filter(t => inputs.terpenes!.includes(t));
      terpeneRatio = matchedTerpenes.length / inputs.terpenes.length;
      if (matchedTerpenes.length > 0) {
        matchTags.push({ text: `Terpenos: ${matchedTerpenes.join(', ')}`, positive: true });
      }
    }

    let aromaRatio = 1;
    if (inputs.aromas && inputs.aromas.length > 0) {
      const matchedAromas = strain.aromas.filter(a => inputs.aromas!.includes(a));
      aromaRatio = matchedAromas.length / inputs.aromas.length;
      if (matchedAromas.length > 0) {
        matchTags.push({ text: `Aroma: ${matchedAromas.join(', ')}`, positive: true });
      }
    }

    // Terpenos 60% + Aromas 40% dentro de la categoría
    const terpenesScore = Math.round((terpeneRatio * 0.6 + aromaRatio * 0.4) * 100);

    // --- SCORE FINAL PONDERADO ---
    // Objetivo: 30% | Condiciones: 25% | Cannabinoides: 20% | Tiempo/Dificultad: 15% | Terpenos: 10%
    const totalWeighted =
      effectScore * 0.30 +
      conditionsScore * 0.25 +
      cannabinoidScore * 0.20 +
      timeDifficultyScore * 0.15 +
      terpenesScore * 0.10;

    let finalWeighted = totalWeighted;

    if (isSeedTypeMismatch) {
      finalWeighted = Math.max(10, finalWeighted - 35);
    }

    if (heightExcess > 40) {
      finalWeighted = Math.max(10, finalWeighted - 20);
    }

    if (ratioBonus > 0) {
      finalWeighted = Math.min(100, finalWeighted + ratioBonus);
    }
    if (ratioPenalty > 0) {
      finalWeighted = Math.max(10, finalWeighted - ratioPenalty);
    }
    if (lineageDiscrepancyDeduction > 0) {
      finalWeighted = Math.max(10, finalWeighted - lineageDiscrepancyDeduction);
    }

    // Regla agronómica médica (cuando uso medicinal o CBD alto está activo)
    if (isMedicinalSelected) {
      if (strain.cbdPercentage >= 7.0) {
        if (isLowThcRequested && strain.thcPercentage > 5.0) {
          finalWeighted = Math.max(25, finalWeighted - Math.round((strain.thcPercentage - (targetThc ?? 0)) * 1.1));
          penalties.push(
            `Contiene ${strain.thcPercentage}% THC (ratio balanceado THC:CBD), superior al THC de ${targetThc}% solicitado`
          );
        } else {
          finalWeighted = Math.min(100, finalWeighted + 12);
          matchTags.unshift({
            text: `Perfil Medicinal Óptimo: CBD ${strain.cbdPercentage}% (THC ${strain.thcPercentage}%)`,
            positive: true,
          });
        }
      } else if (strain.cbdPercentage >= 2.5) {
        if (isLowThcRequested && strain.thcPercentage > 5.0) {
          finalWeighted = Math.max(20, finalWeighted - 20);
        }
        matchTags.unshift({
          text: `Contenido Moderado de CBD: ${strain.cbdPercentage}%`,
          positive: true,
        });
      } else {
        finalWeighted = Math.max(10, finalWeighted - 50);
        penalties.push(
          `Variedad recreativa con alto THC (${strain.thcPercentage}%) y bajo CBD (${strain.cbdPercentage}%), no recomendada para búsqueda de CBD`
        );
        matchTags.push({
          text: `THC psicoactivo (${strain.thcPercentage}%) con bajo CBD (${strain.cbdPercentage}%)`,
          positive: false,
        });
      }
    } else if (inputs.goal === 'euforia' || (inputs.usage === 'recreativo' && inputs.goal !== 'medicinal')) {
      if (strain.cbdPercentage >= 10.0 && strain.thcPercentage <= 3.0 && !isLowThcRequested) {
        finalWeighted = Math.max(10, finalWeighted - 35);
        penalties.push('Variedad de CBD medicinal puro sin efecto psicoactivo euforizante');
        matchTags.push({
          text: 'Sin efecto psicoactivo (predominio CBD puro)',
          positive: false,
        });
      }

      if (inputs.goal === 'euforia' && strain.dominantSpecies === 'indica') {
        finalWeighted = Math.max(10, finalWeighted - 25);
        penalties.push('Variedad índica con efecto corporal relajante, no óptima para euforia activa');
      }
    }

    if (inputs.goal === 'relax' && !isMedicinalSelected && strain.dominantSpecies === 'sativa') {
      finalWeighted = Math.max(10, finalWeighted - 25);
      penalties.push('Variedad sativa con efecto cerebral estimulante, no óptima para descanso o relax');
    }

    const finalScore = Math.max(0, Math.min(100, Math.round(finalWeighted)));

    results.push({
      strain,
      totalScore: finalScore,
      percentageMatch: finalScore,
      breakdown: {
        effectMatchScore: effectScore,
        conditionsMatchScore: conditionsScore,
        cannabinoidMatchScore: cannabinoidScore,
        timeDifficultyMatchScore: timeDifficultyScore,
        terpenesMatchScore: terpenesScore,
      },
      matchTags,
      penalties,
    });
  }

  // Ordenar de mayor a menor compatibilidad respetando los filtros activos
  results.sort((a, b) => {
    // 1. Si el usuario seleccionó un tipo de semilla específico (feminizada o autofloreciente),
    // garantizar que las que coinciden aparezcan antes que las que no coinciden
    if (inputs.seedTypePreference && inputs.seedTypePreference !== 'indiferente') {
      const mismatchA = a.strain.seedType !== inputs.seedTypePreference ? 1 : 0;
      const mismatchB = b.strain.seedType !== inputs.seedTypePreference ? 1 : 0;
      if (mismatchA !== mismatchB) {
        return mismatchA - mismatchB;
      }
    }

    // 2. PRIORIDAD QUIMIOTÍPICA MEDICINAL / CBD:
    if (isMedicinalSelected) {
      const getCbdTier = (s: Strain) => {
        if (s.cbdPercentage >= 7.0) {
          if (isLowThcRequested) {
            return s.thcPercentage <= 2.0 ? 3 : 2;
          }
          return 3;
        }
        if (s.cbdPercentage >= 2.5) return 1;
        return 0;
      };

      const tierA = getCbdTier(a.strain);
      const tierB = getCbdTier(b.strain);
      if (tierA !== tierB) {
        return tierB - tierA;
      }

      if (b.totalScore !== a.totalScore) {
        return b.totalScore - a.totalScore;
      }

      if (typeof targetCbd === 'number') {
        const cbdDiffA = Math.abs(targetCbd - a.strain.cbdPercentage);
        const cbdDiffB = Math.abs(targetCbd - b.strain.cbdPercentage);
        if (cbdDiffA !== cbdDiffB) {
          return cbdDiffA - cbdDiffB;
        }
      }
    }

    // 3. PRIORIDAD MAYOR PRODUCCIÓN:
    if ((inputs.goal === 'produccion' || inputs.expectedYield === 'maximo') && !isMedicinalSelected) {
      if (b.totalScore !== a.totalScore) {
        return b.totalScore - a.totalScore;
      }
      return b.strain.baseYieldGramsM2 - a.strain.baseYieldGramsM2;
    }

    // 4. Si el usuario tiene habilitado el filtro Sativa / Índica, ordenar jerárquicamente por cercanía
    if (hasSativaFilter) {
      const viableA = a.totalScore >= 45 ? 1 : 0;
      const viableB = b.totalScore >= 45 ? 1 : 0;
      if (viableA !== viableB) {
        return viableB - viableA;
      }

      const diffA = Math.abs((inputs.sativaRatio as number) - a.strain.sativaPercent);
      const diffB = Math.abs((inputs.sativaRatio as number) - b.strain.sativaPercent);
      if (diffA !== diffB) {
        return diffA - diffB;
      }
    }

    // 5. Ordenar por totalScore
    if (b.totalScore !== a.totalScore) {
      return b.totalScore - a.totalScore;
    }

    // 6. Desempate por rendimiento agronómico base
    return b.strain.baseYieldGramsM2 - a.strain.baseYieldGramsM2;
  });

  return results;
}

function isOuterEnvironment(env?: string | null): boolean {
  return env === 'outdoor';
}
