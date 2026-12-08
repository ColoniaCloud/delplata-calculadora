// Configuración y tablas oficiales de fertirrigación para DelPlataSeeds Web App v1.0
// Conforme a Reglas de Negocio Doc 1 y Anexo Agronómico Sec 7 y 8

import { NutrientBrand, NutritionType } from '@/features/tools/types/irrigation';

export interface ProductDefinition {
  id: string;
  name: string;
  role: 'base_grow' | 'base_bloom' | 'base_micro' | 'booster_pk' | 'stimulator' | 'enzymes' | 'roots';
  nutritionType: NutritionType;
  ecContributionPerMl: number; // mS/cm por cada 1 ml/L
  unit: 'ml/L';
  description: string;
  // Dosis base recomendada por el fabricante por semana de ciclo (12 semanas típicas: 3-4 veg, 6-7 flor, 1-2 flush)
  weeklyDosesManufacturer: number[];
}

export interface BrandScheduleDefinition {
  brandId: NutrientBrand;
  brandName: string;
  defaultNutritionType: NutritionType;
  safetyDoseMultiplier: number; // 0.65 (60-70% Dosis de Seguridad)
  source: string;
  lastRevisionDate: string;
  validationNotes: string;
  products: ProductDefinition[];
}

// 1. BIOBIZZ (Línea 100% Orgánica)
// Perfil orgánico: aporte EC orientativo provisional de +0.1 mS/cm por ml/L
export const BIOBIZZ_SCHEDULE: BrandScheduleDefinition = {
  brandId: 'biobizz',
  brandName: 'Biobizz Organic',
  defaultNutritionType: 'organica',
  safetyDoseMultiplier: 0.65,
  source: 'Biobizz Official Nutrient Schedule 2024 (Light-Mix base)',
  lastRevisionDate: '2026-03-01',
  validationNotes: 'Dosis orgánica. Recuerde que la EC en orgánico no representa la disponibilidad iónica inmediata.',
  products: [
    {
      id: 'root_juice',
      name: 'Root-Juice',
      role: 'roots',
      nutritionType: 'organica',
      ecContributionPerMl: 0.08,
      unit: 'ml/L',
      description: 'Estimulador radicular orgánico para plántula y primeras semanas vegetativas.',
      // Semanas 1 a 12
      weeklyDosesManufacturer: [4.0, 3.0, 1.0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
    {
      id: 'bio_grow',
      name: 'Bio-Grow',
      role: 'base_grow',
      nutritionType: 'organica',
      ecContributionPerMl: 0.12,
      unit: 'ml/L',
      description: 'Fertilizante líquido de crecimiento completo a base de vinaza de remolacha azucarera.',
      weeklyDosesManufacturer: [0, 1.5, 2.0, 2.0, 2.0, 2.0, 3.0, 3.0, 3.0, 2.0, 0, 0],
    },
    {
      id: 'bio_bloom',
      name: 'Bio-Bloom',
      role: 'base_bloom',
      nutritionType: 'organica',
      ecContributionPerMl: 0.14,
      unit: 'ml/L',
      description: 'Abono completo para floración con fósforo y potasio orgánicos.',
      weeklyDosesManufacturer: [0, 0, 0, 1.0, 2.0, 2.0, 3.0, 3.0, 4.0, 4.0, 0, 0],
    },
    {
      id: 'top_max',
      name: 'Top-Max',
      role: 'stimulator',
      nutritionType: 'organica',
      ecContributionPerMl: 0.05,
      unit: 'ml/L',
      description: 'Estimulador de floración con ácidos húmicos y fúlvicos para absorción de nutrientes.',
      weeklyDosesManufacturer: [0, 0, 0, 1.0, 1.0, 1.0, 2.0, 3.0, 4.0, 4.0, 0, 0],
    },
    {
      id: 'alg_a_mic',
      name: 'Alg-A-Mic',
      role: 'stimulator',
      nutritionType: 'organica',
      ecContributionPerMl: 0.06,
      unit: 'ml/L',
      description: 'Concentrado revitalizante de algas marinas ricas en microelementos y anti-estrés.',
      weeklyDosesManufacturer: [0, 1.0, 1.0, 1.0, 2.0, 2.0, 3.0, 3.0, 3.0, 2.0, 0, 0],
    },
  ],
};

// 2. PLAGRON (Línea Terra - Mineral)
// Perfil mineral: +0.4 mS/cm por ml/L
export const PLAGRON_SCHEDULE: BrandScheduleDefinition = {
  brandId: 'plagron',
  brandName: 'Plagron Terra',
  defaultNutritionType: 'mineral',
  safetyDoseMultiplier: 0.65,
  source: 'Plagron Terra Grow Schedule 2024',
  lastRevisionDate: '2026-03-01',
  validationNotes: 'Línea mineral de rápida absorción. Precaución con Green Sensation para evitar quemaduras.',
  products: [
    {
      id: 'terra_grow',
      name: 'Terra Grow',
      role: 'base_grow',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.38,
      unit: 'ml/L',
      description: 'Nutriente base concentrado para la fase de crecimiento en tierra.',
      weeklyDosesManufacturer: [2.0, 3.5, 5.0, 2.0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
    {
      id: 'terra_bloom',
      name: 'Terra Bloom',
      role: 'base_bloom',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.40,
      unit: 'ml/L',
      description: 'Nutriente base para floración con ratio NPK específico para formación de cogollos.',
      weeklyDosesManufacturer: [0, 0, 0, 4.0, 4.5, 5.0, 5.0, 4.5, 4.0, 3.0, 0, 0],
    },
    {
      id: 'green_sensation',
      name: 'Green Sensation',
      role: 'booster_pk',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.45,
      unit: 'ml/L',
      description: 'Potente booster 4 en 1 (mejora floración, resistencia, suelo y rendimiento).',
      weeklyDosesManufacturer: [0, 0, 0, 0, 0, 1.0, 1.0, 1.0, 1.0, 0.5, 0, 0],
    },
    {
      id: 'sugar_royal',
      name: 'Sugar Royal',
      role: 'stimulator',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.15,
      unit: 'ml/L',
      description: 'Estimulador bio-mineral a base de aminoácidos para producción de resina y terpenos.',
      weeklyDosesManufacturer: [0, 1.0, 1.0, 1.5, 1.5, 2.0, 2.0, 2.0, 1.5, 1.0, 0, 0],
    },
  ],
};

// 3. CANNA (Línea Terra / Canna Coco - Mineral)
export const CANNA_SCHEDULE: BrandScheduleDefinition = {
  brandId: 'canna',
  brandName: 'Canna Terra',
  defaultNutritionType: 'mineral',
  safetyDoseMultiplier: 0.65,
  source: 'Canna Terra Grow Guide 2024 (Normal Feeding)',
  lastRevisionDate: '2026-03-01',
  validationNotes: 'Formulación holandesa balanceada de alta solubilidad.',
  products: [
    {
      id: 'terra_vega',
      name: 'Terra Vega',
      role: 'base_grow',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.38,
      unit: 'ml/L',
      description: 'Nutriente base completo para plantas de crecimiento rápido en tierra.',
      weeklyDosesManufacturer: [2.0, 3.5, 4.5, 1.5, 0, 0, 0, 0, 0, 0, 0, 0],
    },
    {
      id: 'terra_flores',
      name: 'Terra Flores',
      role: 'base_bloom',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.40,
      unit: 'ml/L',
      description: 'Nutriente profesional completo para el periodo floral en tierra.',
      weeklyDosesManufacturer: [0, 0, 0, 3.5, 4.0, 4.5, 5.0, 4.5, 4.0, 3.0, 0, 0],
    },
    {
      id: 'cannazym',
      name: 'Cannazym',
      role: 'enzymes',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.08,
      unit: 'ml/L',
      description: 'Complejo enzimático de alta calidad que descompone raíces muertas en minerales.',
      weeklyDosesManufacturer: [1.5, 2.0, 2.0, 2.0, 2.0, 2.5, 2.5, 2.5, 2.5, 2.5, 0, 0],
    },
    {
      id: 'canna_boost',
      name: 'Canna Boost Accelerator',
      role: 'stimulator',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.12,
      unit: 'ml/L',
      description: 'Acelerador de metabolismo y fotosíntesis que engrosa flores e intensifica aroma.',
      weeklyDosesManufacturer: [0, 0, 0, 1.0, 2.0, 2.0, 2.0, 3.0, 2.5, 2.0, 0, 0],
    },
    {
      id: 'pk_13_14',
      name: 'Canna PK 13/14',
      role: 'booster_pk',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.50,
      unit: 'ml/L',
      description: 'Mezcla pura de fósforo y potasio para compactar flores en el pico de floración.',
      // Dosis pico en semana 7-8
      weeklyDosesManufacturer: [0, 0, 0, 0, 0, 0, 1.5, 1.5, 0.5, 0, 0, 0],
    },
  ],
};

// 4. ADVANCED NUTRIENTS (Línea pH Perfect - Mineral)
export const ADVANCED_NUTRIENTS_SCHEDULE: BrandScheduleDefinition = {
  brandId: 'advanced_nutrients',
  brandName: 'Advanced Nutrients pH Perfect',
  defaultNutritionType: 'mineral',
  safetyDoseMultiplier: 0.65,
  source: 'Advanced Nutrients Base Schedule 2024',
  lastRevisionDate: '2026-03-01',
  validationNotes: 'Sistema de tres partes Micro-Grow-Bloom con tampones de pH quelatados.',
  products: [
    {
      id: 'an_grow',
      name: 'pH Perfect Grow',
      role: 'base_grow',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.35,
      unit: 'ml/L',
      description: 'Aporte de nitrógeno y potasio quelatado para vigor vegetativo.',
      weeklyDosesManufacturer: [2.0, 3.5, 4.0, 1.0, 1.0, 0, 0, 0, 0, 0, 0, 0],
    },
    {
      id: 'an_micro',
      name: 'pH Perfect Micro',
      role: 'base_micro',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.35,
      unit: 'ml/L',
      description: 'Complejo de micronutrientes, calcio y hierro quelatado.',
      weeklyDosesManufacturer: [2.0, 3.5, 4.0, 2.0, 2.0, 2.5, 2.5, 2.5, 2.0, 1.5, 0, 0],
    },
    {
      id: 'an_bloom',
      name: 'pH Perfect Bloom',
      role: 'base_bloom',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.38,
      unit: 'ml/L',
      description: 'Aporte específico de fósforo y potasio quelatados para floración explosiva.',
      weeklyDosesManufacturer: [0, 0, 0, 3.0, 3.5, 4.0, 4.0, 4.0, 3.5, 2.5, 0, 0],
    },
    {
      id: 'big_bud',
      name: 'Big Bud',
      role: 'booster_pk',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.40,
      unit: 'ml/L',
      description: 'Booster floral con L-aminoácidos para aumentar volumen de flores.',
      weeklyDosesManufacturer: [0, 0, 0, 0, 2.0, 2.0, 2.0, 2.0, 0, 0, 0, 0],
    },
    {
      id: 'overdrive',
      name: 'Overdrive',
      role: 'booster_pk',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.42,
      unit: 'ml/L',
      description: 'Endurecedor tardío de cogollos para las últimas semanas antes del flush.',
      weeklyDosesManufacturer: [0, 0, 0, 0, 0, 0, 0, 0, 2.0, 2.0, 0, 0],
    },
  ],
};

// 5. GENÉRICO (Línea NPK Estimada Provisoria)
export const GENERIC_SCHEDULE: BrandScheduleDefinition = {
  brandId: 'generico',
  brandName: 'Genérico NPK Estimado',
  defaultNutritionType: 'mineral',
  safetyDoseMultiplier: 0.65,
  source: 'Tabla agronómica general para cultivo de cannabis',
  lastRevisionDate: '2026-03-01',
  validationNotes: 'Valores promedio conservadores para fertilizantes NPK comerciales comunes.',
  products: [
    {
      id: 'gen_veg',
      name: 'Base Vegetativo (NPK Rico en N)',
      role: 'base_grow',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.40,
      unit: 'ml/L',
      description: 'Fertilizante base con relación N-P-K orientada al follaje verde.',
      weeklyDosesManufacturer: [1.5, 3.0, 4.0, 1.5, 0, 0, 0, 0, 0, 0, 0, 0],
    },
    {
      id: 'gen_bloom',
      name: 'Base Floración (NPK Rico en P-K)',
      role: 'base_bloom',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.40,
      unit: 'ml/L',
      description: 'Fertilizante base para formación de flores y cálices resinosos.',
      weeklyDosesManufacturer: [0, 0, 0, 2.5, 3.5, 4.0, 4.0, 4.0, 3.0, 2.0, 0, 0],
    },
    {
      id: 'gen_pk_booster',
      name: 'Booster PK Engorde',
      role: 'booster_pk',
      nutritionType: 'mineral',
      ecContributionPerMl: 0.45,
      unit: 'ml/L',
      description: 'Aporte de fósforo y potasio concentrado para el engorde de media floración.',
      weeklyDosesManufacturer: [0, 0, 0, 0, 0, 1.0, 1.5, 1.5, 1.0, 0.5, 0, 0],
    },
  ],
};

export const BRAND_SCHEDULES: Record<NutrientBrand, BrandScheduleDefinition> = {
  biobizz: BIOBIZZ_SCHEDULE,
  plagron: PLAGRON_SCHEDULE,
  canna: CANNA_SCHEDULE,
  advanced_nutrients: ADVANCED_NUTRIENTS_SCHEDULE,
  generico: GENERIC_SCHEDULE,
};
