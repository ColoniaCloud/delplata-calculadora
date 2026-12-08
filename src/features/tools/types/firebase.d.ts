// Declaraciones de tipos para el SDK de Firebase en Next.js
declare module 'firebase/app' {
  export interface FirebaseApp {
    name: string;
    options: Record<string, any>;
  }
  export function initializeApp(options: Record<string, any>, name?: string): FirebaseApp;
  export function getApps(): FirebaseApp[];
  export function getApp(name?: string): FirebaseApp;
}

declare module 'firebase/auth' {
  import { FirebaseApp } from 'firebase/app';

  export interface User {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
  }

  export interface UserCredential {
    user: User;
  }

  export class Auth {
    app: FirebaseApp;
    currentUser: User | null;
  }

  export class GoogleAuthProvider {
    setCustomParameters(customOAuthParameters: Record<string, string>): this;
    addScope(scope: string): this;
  }

  export function getAuth(app?: FirebaseApp): Auth;
  export function signInWithPopup(auth: Auth, provider: any): Promise<UserCredential>;
  export function signInWithRedirect(auth: Auth, provider: any): Promise<void>;
  export function getRedirectResult(auth: Auth): Promise<UserCredential | null>;
  export function signOut(auth: Auth): Promise<void>;
  export function onAuthStateChanged(
    auth: Auth,
    nextOrObserver: (user: User | null) => void,
    error?: (a: Error) => void,
    completed?: () => void
  ): () => void;
}

declare module 'firebase/firestore' {
  import { FirebaseApp } from 'firebase/app';

  export class Firestore {
    app: FirebaseApp;
  }

  export interface DocumentReference<T = any> {
    id: string;
  }

  export interface DocumentSnapshot<T = any> {
    id: string;
    ref: DocumentReference<T>;
    exists(): boolean;
    data(): T | undefined;
  }

  export interface QuerySnapshot<T = any> {
    docs: DocumentSnapshot<T>[];
    size: number;
    empty: boolean;
  }

  export function getFirestore(app?: FirebaseApp): Firestore;
  export function collection(firestore: Firestore, ...pathSegments: string[]): any;
  export function doc(firestoreOrCollection: any, ...pathSegments: string[]): any;
  export function setDoc(reference: any, data: any, options?: { merge?: boolean }): Promise<void>;
  export function getDoc(reference: any): Promise<DocumentSnapshot>;
  export function getDocs(query: any): Promise<QuerySnapshot>;
  export function updateDoc(reference: any, data: any): Promise<void>;
  export function deleteDoc(reference: any): Promise<void>;
  export function query(...querySegments: any[]): any;
  export function orderBy(fieldPath: string, directionStr?: 'asc' | 'desc'): any;
  export function limit(limitCount: number): any;
  export function serverTimestamp(): any;
  export function writeBatch(firestore: Firestore): {
    set(ref: any, data: any, options?: { merge?: boolean }): void;
    update(ref: any, data: any): void;
    delete(ref: any): void;
    commit(): Promise<void>;
  };
}
