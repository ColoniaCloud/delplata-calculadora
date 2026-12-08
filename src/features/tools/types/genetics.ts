// Tipos para Selector de Genética Del Plata Seeds v1.0
import { SeedType, DominantSpecies, CultivatorLevel, GrowEnvironment, FeedingSensitivity } from '@/features/tools/types/agronomy';

export type UserGoal = 
  | 'relax' 
  | 'medicinal' 
  | 'euforia' 
  | 'produccion' 
  | 'equilibrio';

export type UserUsage = 'recreativo' | 'medicinal' | 'ambos';

export type EffectTag = 
  | 'relajante' 
  | 'energizante' 
  | 'creativo' 
  | 'analgesico' 
  | 'ansiolitico' 
  | 'somnifero'
  | 'euforico'
  | 'social';

export type TerpeneTag = 
  | 'mirceno' 
  | 'limoneno' 
  | 'cariofileno' 
  | 'linalool' 
  | 'pineno' 
  | 'terpinoleno'
  | 'humuleno';

export type AromaTag = 
  | 'citrico' 
  | 'frutal' 
  | 'diesel' 
  | 'terroso' 
  | 'dulce' 
  | 'floral' 
  | 'pino';

export type ClimateType = 'calido' | 'templado' | 'frio' | 'humedo';

export type ResistanceTag = 'hongos' | 'calor' | 'frio' | 'plagas' | 'sequia';

export type DifficultyPreference = 'facil' | 'media' | 'dificil' | 'indiferente';

export type SeedTypePreference = SeedType | 'indiferente';

export interface GeneticsInputs {
  // Simple Mode (opcionales para permitir deshabilitar cualquier filtro)
  goal?: UserGoal | null;
  usage?: UserUsage | null;
  environment?: GrowEnvironment | null;
  experience?: CultivatorLevel | null;

  // Advanced Mode (opcionales)
  effects?: EffectTag[];
  targetThc?: number | null;        // 0 - 30% (null = filtro deshabilitado)
  targetCbd?: number | null;        // 0 - 25% (null = filtro deshabilitado)
  terpenes?: TerpeneTag[];
  aromas?: AromaTag[];
  maxAvailableWeeks?: number | null;// 6 - 18 semanas (null = filtro deshabilitado)
  maxHeightCm?: number | null;      // 60 - 250 cm (null = filtro deshabilitado)
  climate?: ClimateType;
  resistances?: ResistanceTag[];
  difficultyPreference?: DifficultyPreference;
  seedTypePreference?: SeedTypePreference | null;
  sativaRatio?: number | null;      // 0 - 100% Sativa (null = filtro deshabilitado)
  expectedYield?: 'indiferente' | 'medio' | 'alto' | 'maximo';
}

export interface Strain {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  brand?: string;                  // Banco de semillas (BSF, R-Kiem, Dutch Passion, etc.)
  seedType: SeedType;
  dominantSpecies: DominantSpecies;
  indicaPercent: number;
  sativaPercent: number;
  thcPercentage: number;
  cbdPercentage: number;
  floweringWeeks: number;
  totalCycleWeeks: number;
  heightCmIndoor: number;
  heightCmOutdoor: number;
  difficulty: 'facil' | 'media' | 'dificil';
  baseYieldGramsM2: number;
  environment: 'indoor' | 'outdoor' | 'both';
  effects: EffectTag[];
  terpenes: TerpeneTag[];
  aromas: AromaTag[];
  resistances: ResistanceTag[];
  feedingSensitivity: FeedingSensitivity;
  wooCommerceUrl: string;
  description: string;
  imageUrl?: string;
  price?: string;
  inStock?: boolean;
}

export interface GeneticsCategoryBreakdown {
  effectMatchScore: number;         // 0 - 100 (peso 30%)
  conditionsMatchScore: number;     // 0 - 100 (peso 25%)
  cannabinoidMatchScore: number;    // 0 - 100 (peso 20%)
  timeDifficultyMatchScore: number; // 0 - 100 (peso 15%)
  terpenesMatchScore: number;       // 0 - 100 (peso 10%)
}

export interface GeneticsMatchResult {
  strain: Strain;
  totalScore: number;               // 0 - 100
  percentageMatch: number;          // 0 - 100%
  breakdown: GeneticsCategoryBreakdown;
  matchTags: { text: string; positive: boolean }[];
  penalties: string[];
}

export type GeneticsRecommendation = GeneticsMatchResult;
