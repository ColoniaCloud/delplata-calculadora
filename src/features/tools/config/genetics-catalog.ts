// Catálogo Oficial de Genéticas de Del Plata Seeds v1.0
// Sincronizado automáticamente desde https://delplataseeds.com/product-sitemap.xml y WooCommerce API
// Total de genéticas online: 248
import { Strain } from '@/features/tools/types/genetics';
import catalogJson from '@/features/tools/config/delplata-seeds-catalog.json';

export const DEL_PLATA_STRAINS: Strain[] = catalogJson as Strain[];

export interface IndexedStrainEntry {
  strain: Strain;
  searchBlob: string;
  normalizedBrand: string;
}

// Índice precalculado en memoria (O(1) inicialización al cargar el módulo)
export const INDEXED_DEL_PLATA_STRAINS: IndexedStrainEntry[] = DEL_PLATA_STRAINS.map((s) => ({
  strain: s,
  searchBlob: `${s.name} ${s.tagline || ''} ${s.brand || ''} ${(s.aromas || []).join(' ')}`.toLowerCase(),
  normalizedBrand: (s.brand || '').toLowerCase().replace(/[-']/g, ' '),
}));
