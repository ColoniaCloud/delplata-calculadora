import {
  collection,
  doc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/features/tools/lib/firebase/client';

export interface SavedCalculation {
  id?: string;
  title: string;
  type: 'rendimiento' | 'ec_ph' | 'riego' | 'genetica';
  createdAt?: any;
  inputs: Record<string, any>;
  outputs: Record<string, any>;
  isPublic?: boolean;
}

const MAX_SAVED_CALCULATIONS = 20;
const LOCAL_STORAGE_KEY = 'delplata_saved_calculations';

// Auxiliar para fallback offline / local storage
function getLocalCalculations(): SavedCalculation[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalCalculations(items: SavedCalculation[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

/**
 * Guarda un cálculo en el perfil del usuario autenticado (Firestore) con respaldo en LocalStorage.
 * Solo permite guardar a usuarios autenticados (no permite 'anonymous').
 * Utiliza writeBatch atómico para minimizar llamadas de red y evitar colisiones de concurrencia.
 */
export async function saveCalculationWithLimit(
  userId: string,
  calculation: SavedCalculation
): Promise<string> {
  if (!userId || userId === 'anonymous') {
    throw new Error('Debés iniciar sesión o registrarte para guardar cálculos.');
  }

  const sanitizedTitle = (calculation.title || 'Cálculo Del Plata')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, 80);

  const generatedId = `calc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const calcWithId: SavedCalculation = {
    ...calculation,
    title: sanitizedTitle || 'Cálculo Del Plata',
    id: generatedId,
    createdAt: new Date().toISOString(),
  };

  // Respaldo inmediato en localStorage del usuario
  const localList = getLocalCalculations();
  const updatedLocal = [calcWithId, ...localList.filter(c => c.id !== generatedId)].slice(0, MAX_SAVED_CALCULATIONS);
  saveLocalCalculations(updatedLocal);

  // Sincronización atómica en Firestore usando writeBatch (1 lectura + 1 commit atómico)
  if (db && isFirebaseConfigured) {
    try {
      const calculationsRef = collection(db, 'users', userId, 'calculations');
      const userRef = doc(db, 'users', userId);

      const q = query(calculationsRef, orderBy('createdAt', 'asc'));
      const snapshot = await getDocs(q);

      const batch = writeBatch(db);

      // Si alcanzó o superó el límite de 20, eliminar los más antiguos en el mismo lote
      const overflowCount = snapshot.size - MAX_SAVED_CALCULATIONS + 1;
      if (overflowCount > 0) {
        for (let i = 0; i < overflowCount; i++) {
          batch.delete(snapshot.docs[i]!.ref);
        }
      }

      const newCalcRef = doc(calculationsRef, generatedId);
      batch.set(newCalcRef, {
        ...calculation,
        title: calcWithId.title,
        id: generatedId,
        createdAt: serverTimestamp(),
      });

      batch.set(
        userRef,
        {
          calculationsCount: Math.min(MAX_SAVED_CALCULATIONS, snapshot.size + 1),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await batch.commit();
    } catch (e) {
      console.warn('Firestore sync fallback to localStorage:', e);
    }
  }

  return generatedId;
}

/**
 * Obtiene los cálculos guardados de un usuario autenticado (hasta 20)
 */
export async function getUserCalculations(userId?: string): Promise<SavedCalculation[]> {
  const localItems = getLocalCalculations();

  if (userId && userId !== 'anonymous' && db && isFirebaseConfigured) {
    try {
      const calculationsRef = collection(db, 'users', userId, 'calculations');
      const q = query(calculationsRef, orderBy('createdAt', 'desc'), limit(MAX_SAVED_CALCULATIONS));
      const snapshot = await getDocs(q);

      if (snapshot && snapshot.size > 0) {
        const remoteItems = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as SavedCalculation[];
        return remoteItems;
      }
    } catch (e) {
      console.warn('Could not fetch from Firestore, using local calculations:', e);
    }
  }

  return localItems;
}

/**
 * Elimina un cálculo guardado por ID
 */
export async function deleteSavedCalculation(userId: string | undefined, calculationId: string): Promise<void> {
  const localList = getLocalCalculations();
  saveLocalCalculations(localList.filter(c => c.id !== calculationId));

  if (userId && userId !== 'anonymous' && db && isFirebaseConfigured) {
    try {
      const docRef = doc(db, 'users', userId, 'calculations', calculationId);
      await deleteDoc(docRef);
    } catch (e) {
      console.warn('Error deleting calculation from Firestore:', e);
    }
  }
}
