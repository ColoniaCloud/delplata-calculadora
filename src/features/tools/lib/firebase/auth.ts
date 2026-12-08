import { useState, useEffect } from 'react';
import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, googleProvider, db, isFirebaseConfigured } from '@/features/tools/lib/firebase/client';
import { consumePendingLoginRedirect } from '@/features/tools/lib/auth-routes';

const LOCAL_AUTH_STORAGE_KEY = 'delplata_google_auth_user_v1';

// Estado global de autenticación (singleton para todos los componentes)
let cachedAuthUser: User | null = null;
let isAuthResolved = false;
const authSubscribers = new Set<(user: User | null) => void>();
let unsubscribeGlobalAuth: (() => void) | null = null;

// Suscriptores del modal de consentimiento de Google OAuth
type ConsentFlowHandler = (request: {
  resolve: (user: User | null) => void;
  reject: (err: Error) => void;
} | null) => void;

const consentModalSubscribers = new Set<ConsentFlowHandler>();
let activeConsentRequest: {
  resolve: (user: User | null) => void;
  reject: (err: Error) => void;
} | null = null;

function notifyAuthSubscribers(user: User | null) {
  cachedAuthUser = user;
  isAuthResolved = true;
  authSubscribers.forEach((cb) => cb(user));
}

function loadStoredLocalUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LOCAL_AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

function saveStoredLocalUser(user: User | null) {
  if (typeof window === 'undefined') return;
  try {
    if (user) {
      localStorage.setItem(
        LOCAL_AUTH_STORAGE_KEY,
        JSON.stringify({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          emailVerified: true,
        })
      );
    } else {
      localStorage.removeItem(LOCAL_AUTH_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function subscribeToGoogleConsentModal(handler: ConsentFlowHandler) {
  consentModalSubscribers.add(handler);
  if (activeConsentRequest) {
    handler(activeConsentRequest);
  }
  return () => {
    consentModalSubscribers.delete(handler);
  };
}

function requestGoogleConsentModal(): Promise<User | null> {
  return new Promise((resolve, reject) => {
    activeConsentRequest = { resolve, reject };
    consentModalSubscribers.forEach((cb) => cb(activeConsentRequest));
  });
}

export function completeGoogleConsentLogin(profile: {
  email: string;
  displayName: string;
  photoURL?: string;
}): User {
  const cleanEmail = profile.email.trim().toLowerCase();
  const uid = `google_${cleanEmail.replace(/[^a-z0-9]/g, '_')}`;
  const mockUser = {
    uid,
    email: cleanEmail,
    displayName: profile.displayName.trim() || cleanEmail.split('@')[0],
    photoURL: profile.photoURL || '',
    emailVerified: true,
  } as unknown as User;

  saveStoredLocalUser(mockUser);
  notifyAuthSubscribers(mockUser);

  if (activeConsentRequest) {
    const req = activeConsentRequest;
    activeConsentRequest = null;
    consentModalSubscribers.forEach((cb) => cb(null));
    req.resolve(mockUser);
  }

  return mockUser;
}

export function cancelGoogleConsentLogin() {
  consumePendingLoginRedirect();
  if (activeConsentRequest) {
    const req = activeConsentRequest;
    activeConsentRequest = null;
    consentModalSubscribers.forEach((cb) => cb(null));
    req.resolve(null);
  }
}

async function upsertUserProfileInFirestore(user: User) {
  try {
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || 'Cultivador Del Plata',
        photoURL: user.photoURL || '',
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
        preferences: {
          defaultEcUnit: 'mS/cm',
          defaultUiMode: 'simple',
        },
        calculationsCount: 0,
      });
    } else {
      await setDoc(userRef, { lastLoginAt: serverTimestamp() }, { merge: true });
    }
  } catch (err) {
    console.warn('No se pudo sincronizar el perfil en Firestore:', err);
  }
}

export async function loginWithGoogle(): Promise<User | null> {
  if (isFirebaseConfigured) {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      await upsertUserProfileInFirestore(user);
      saveStoredLocalUser(user);
      notifyAuthSubscribers(user);
      return user;
    } catch (error: any) {
      const code = error?.code || '';
      // Si el usuario cerró la ventana de Google o canceló un popup duplicado, no es un error fatal
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        consumePendingLoginRedirect();
        return null;
      }
      // En celulares con bloqueador de popups o navegadores embebidos, caer a redirección oficial de Google
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        await signInWithRedirect(auth, googleProvider);
        return null;
      }
      if (
        code.includes('api-key-not-valid') ||
        code.includes('configuration-not-found') ||
        code.includes('invalid-api-key')
      ) {
        return requestGoogleConsentModal();
      }
      consumePendingLoginRedirect();
      console.error('Error al iniciar sesión con Google:', error);
      throw error;
    }
  }

  // Si no hay API key real de Firebase configurada en el entorno actual,
  // abrir el diálogo interactivo de selección y consentimiento de cuenta de Google
  return requestGoogleConsentModal();
}

export const signInWithGoogle = loginWithGoogle;

export async function logoutUser(): Promise<void> {
  saveStoredLocalUser(null);
  notifyAuthSubscribers(null);
  if (isFirebaseConfigured) {
    try {
      await signOut(auth);
    } catch {
      // ignore
    }
  }
}

export const signOutUser = logoutUser;

function ensureGlobalAuthSubscription() {
  if (unsubscribeGlobalAuth || typeof window === 'undefined') return;

  if (isFirebaseConfigured) {
    // Completar inicio de sesión si el usuario vuelve de signInWithRedirect en mobile
    getRedirectResult(auth)
      .then((res) => {
        if (res?.user) {
          upsertUserProfileInFirestore(res.user);
        }
      })
      .catch(() => {});

    unsubscribeGlobalAuth = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        saveStoredLocalUser(currentUser);
        notifyAuthSubscribers(currentUser);
      } else {
        // Cuando Firebase está configurado en producción, no confiar en sesiones inyectadas en localStorage
        saveStoredLocalUser(null);
        notifyAuthSubscribers(null);
      }
    });
  } else {
    // Modo demostración local sin API Key real de Firebase
    const storedUser = loadStoredLocalUser();
    unsubscribeGlobalAuth = () => {};
    notifyAuthSubscribers(storedUser);
  }
}

export function subscribeToAuthChanges(callback: (user: User | null) => void) {
  if (typeof window === 'undefined') {
    return () => {};
  }
  ensureGlobalAuthSubscription();
  authSubscribers.add(callback);
  if (isAuthResolved) {
    callback(cachedAuthUser);
  }
  return () => {
    authSubscribers.delete(callback);
  };
}

/**
 * Hook para consumir el estado de autenticación de Firebase/Google en componentes de cliente
 * reutilizando la suscripción global en memoria.
 */
export function useAuth() {
  const [user, setUser] = useState<User | null>(cachedAuthUser);
  const [loading, setLoading] = useState(!isAuthResolved);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { user, loading, loginWithGoogle, logoutUser, signInWithGoogle, signOutUser };
}
