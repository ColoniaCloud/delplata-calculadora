import type { SavedCalculation } from '@/features/tools/lib/firebase/firestore';

interface CompactSharedPayload {
  t: string;
  ty: SavedCalculation['type'];
  d?: string;
  i: Record<string, any>;
  o: Record<string, any>;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64url: string): string {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64url.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Empaqueta un resumen compacto del cálculo para que los links /share/[id]?d=...
 * funcionen en cualquier celular/navegador sin exponer la base privada de Firestore.
 */
export function encodeSharedCalculation(calc: SavedCalculation): string | null {
  try {
    // Reducir outputs pesados (como weeklyCalendar completo) para mantener URLs cortas y rápidas
    const compactOutputs: Record<string, any> = {};
    if (calc.type === 'rendimiento') {
      compactOutputs.totalGramsEstimated = calc.outputs?.totalGramsEstimated;
      compactOutputs.gramsPerM2 = calc.outputs?.gramsPerM2;
      compactOutputs.gramsPerPlant = calc.outputs?.gramsPerPlant;
      compactOutputs.gramsPerWatt = calc.outputs?.gramsPerWatt;
      compactOutputs.confidenceRange = calc.outputs?.confidenceRange;
    } else if (calc.type === 'ec_ph') {
      compactOutputs.targetEc = calc.outputs?.targetEc;
      compactOutputs.targetPh = calc.outputs?.targetPh;
      compactOutputs.netNutrientEcToAdd = calc.outputs?.netNutrientEcToAdd;
    } else if (calc.type === 'riego') {
      compactOutputs.litersPerWateringPerPlant = calc.outputs?.litersPerWateringPerPlant;
      compactOutputs.litersTotalBatch = calc.outputs?.litersTotalBatch;
      compactOutputs.wateringFrequencyDays = calc.outputs?.wateringFrequencyDays;
      compactOutputs.estimatedMixEc = calc.outputs?.estimatedMixEc;
      compactOutputs.isHydroponic = calc.outputs?.isHydroponic;
    } else if (calc.type === 'genetica') {
      compactOutputs.topMatchesCount = calc.outputs?.topMatchesCount;
      compactOutputs.topStrains = Array.isArray(calc.outputs?.topStrains)
        ? calc.outputs.topStrains.slice(0, 5)
        : [];
    }

    const payload: CompactSharedPayload = {
      t: (calc.title || 'Cálculo Del Plata').slice(0, 80),
      ty: calc.type,
      d: typeof calc.createdAt === 'string' ? calc.createdAt.slice(0, 10) : undefined,
      i: calc.inputs || {},
      o: compactOutputs,
    };

    return toBase64Url(JSON.stringify(payload));
  } catch {
    return null;
  }
}

export function decodeSharedCalculation(encoded: string, id: string): SavedCalculation | null {
  try {
    if (!encoded || encoded.length > 12000) return null;
    const raw = JSON.parse(fromBase64Url(encoded)) as CompactSharedPayload;
    if (!raw || typeof raw.t !== 'string' || !['rendimiento', 'ec_ph', 'riego', 'genetica'].includes(raw.ty)) {
      return null;
    }
    return {
      id,
      title: raw.t,
      type: raw.ty,
      createdAt: raw.d || new Date().toISOString().slice(0, 10),
      inputs: raw.i && typeof raw.i === 'object' ? raw.i : {},
      outputs: raw.o && typeof raw.o === 'object' ? raw.o : {},
      isPublic: true,
    };
  } catch {
    return null;
  }
}
