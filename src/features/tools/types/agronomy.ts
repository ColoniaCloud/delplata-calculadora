// Tipos agronómicos fundamentales para DelPlataSeeds Web App v1.0

export type GrowEnvironment = 'indoor' | 'outdoor' | 'greenhouse';

export type GrowSpace = 'carpa' | 'cuarto' | 'invernadero' | 'balcon' | 'exterior';

export type LightType = 'led' | 'hps' | 'cmh_lec' | 'natural';

export type SeedType = 'feminizada' | 'autofloreciente' | 'regular';

export type DominantSpecies = 'indica' | 'sativa' | 'hibrida';

export type CultivatorLevel = 'principiante' | 'intermedio' | 'avanzado' | 'experto';

export type SubstrateType = 'tierra_basica' | 'tierra_premium' | 'coco' | 'hidro' | 'mix';

export type PotType = 'plastica' | 'air_pot' | 'fabric_pot' | 'hidro';

export type TrainingTechnique = 'ninguna' | 'lst' | 'topping' | 'hst' | 'scrog' | 'sog';

export type GrowthStage = 
  | 'germinacion' 
  | 'plantula' 
  | 'vegetativo' 
  | 'floracion_temprana' 
  | 'floracion_media' 
  | 'floracion_tardia' 
  | 'flush';

export type BaseWaterType = 'osmosis' | 'red' | 'lluvia';

// Sensibilidad nutricional (Anexo v1.0 Sec 10)
export type FeedingSensitivity = 'low' | 'standard' | 'heavy' | 'unknown';

export type EcUnit = 'mS/cm' | 'ppm500' | 'ppm700';

export type UiMode = 'simple' | 'advanced';
