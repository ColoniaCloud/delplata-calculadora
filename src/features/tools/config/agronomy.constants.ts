// Constantes y límites agronómicos oficiales de Del Plata Seeds Web App v1.0
// Basado en Especificaciones Técnicas v1.0 y Anexo de Lógica Agronómica v1.0

export const AGRONOMY_CONFIG = {
  version: "1.0.0",
  lastUpdated: "2026-10-20",

  // Límites y Techos Biológicos (Anexo v1.0 Sec 3)
  limits: {
    indoorCeilingGramsPerM2: 800,        // Techo biológico indoor estricto para el MVP
    environmentalFactorCap: 1.00,        // Tope estricto factor ambiental (solo compensa pérdidas)
    environmentalBaseWithoutControl: 0.70,// Base sin control de clima
    trainingFactorCap: 1.30,             // Tope estricto factor de entrenamiento
    trainingBaseWithoutTraining: 1.00,
    confidenceRangeMultiplierMin: 0.75,  // -25% sobre el resultado limitado
    confidenceRangeMultiplierMax: 1.25,  // +25% sobre el resultado limitado
    manufacturerRealisticFactor: 0.75,   // Descuento al rendimiento declarado por banco
  },

  // Ajustes de Autoflorecientes (Anexo v1.0 Sec 5)
  autoflower: {
    referenceCycleDays: 75,
    standardMultiplier: 0.70,            // Rango 0.60 a 0.75
    highYieldXxlMultiplier: 0.85,        // Rango 0.80 a 0.90
    unknownMultiplier: 0.70,             // Perfil conservador por defecto
    ecReductionMultiplier: 0.80,         // Reducción automática de EC de tabla
  },

  // Sensibilidad Nutricional (Anexo v1.0 Sec 10)
  feedingSensitivity: {
    low: -0.20,                          // -20% sobre la EC de tabla
    standard: 0.00,                      // Sin ajuste
    heavy: 0.12,                         // +12% moderado (10% a 15%)
    unknown: 0.00,
  },

  // Corrección y Ajuste de pH (Anexo v1.0 Sec 6)
  phCorrection: {
    educationalInitialDoseMlPerLiter: 0.2,// Punto de partida orientativo
    stabilizationMinutes: 5,             // Tiempo de espera recomendado antes de re-medir
    hardWaterThresholdEc: 0.40,          // mS/cm a partir de la cual el agua se considera dura
  },

  // Estimación de aporte de nutrientes a la EC (Anexo v1.0 Sec 7)
  nutrientEcContribution: {
    mineralGenericPerMl: 0.40,           // +0.4 mS/cm por 1 ml/L
    organicGenericPerMl: 0.10,           // +0.1 mS/cm por 1 ml/L
  },
} as const;
