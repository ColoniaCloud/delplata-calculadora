"use client"

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Lock, ArrowLeft, Sprout, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth, loginWithGoogle } from '@/features/tools/lib/firebase/auth';
import {
  isProtectedRoute,
  setPendingLoginRedirect,
  consumePendingLoginRedirect,
} from '@/features/tools/lib/auth-routes';

interface AuthGateProps {
  children: React.ReactNode;
}

export const AuthGate: React.FC<AuthGateProps> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const protectedRoute = isProtectedRoute(pathname);

  // Si volvió de un signInWithRedirect (móviles), llevarlo automáticamente a la calculadora que eligió
  useEffect(() => {
    if (!loading && user) {
      const pending = consumePendingLoginRedirect();
      if (pending && pending !== pathname) {
        router.replace(pending);
      }
    }
  }, [loading, user, pathname, router]);

  if (!protectedRoute) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-zinc-300 font-sans">
        <Loader2 className="w-8 h-8 text-[#8DDC0B] animate-spin" />
        <p className="text-sm font-medium">Verificando tu sesión...</p>
      </div>
    );
  }

  if (!user) {
    const handleGoogleLogin = async () => {
      setIsLoggingIn(true);
      setErrorMsg(null);
      if (pathname) {
        setPendingLoginRedirect(pathname);
      }
      try {
        await loginWithGoogle();
      } catch (err: any) {
        setErrorMsg(
          err?.message || 'No se pudo completar el inicio de sesión con Google. Intentá nuevamente.'
        );
      } finally {
        setIsLoggingIn(false);
      }
    };

    return (
      <div className="min-h-[65vh] flex items-center justify-center py-6 px-2">
        <div className="w-full max-w-md rounded-2xl border border-zinc-800/90 bg-gradient-to-b from-[#0D121D] to-[#080C14] p-6 sm:p-8 shadow-2xl space-y-6 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#8DDC0B]/15 border border-[#8DDC0B]/35 flex items-center justify-center text-[#8DDC0B] shadow-[0_0_25px_rgba(132,204,22,0.18)]">
            <Lock className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans font-semibold bg-[#8DDC0B]/10 text-[#8DDC0B] border border-[#8DDC0B]/30">
              <Sprout className="w-3.5 h-3.5" />
              <span>Del Plata Seeds · Acceso gratuito</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white font-sans tracking-tight">
              Iniciá sesión para usar las calculadoras
            </h1>
            <p className="text-sm text-zinc-300 font-sans leading-relaxed">
              Ingresá con tu cuenta de Google para acceder a todas las herramientas agronómicas y guardar tus simulaciones.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-950/40 border border-red-600/70 text-xs text-red-200 font-sans">
              {errorMsg}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={isLoggingIn}
              onClick={handleGoogleLogin}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-white hover:bg-zinc-100 active:scale-[0.99] text-zinc-900 font-sans font-bold text-sm flex items-center justify-center gap-3 shadow-lg transition-all disabled:opacity-60 touch-manipulation"
            >
              {isLoggingIn ? (
                <Loader2 className="w-5 h-5 animate-spin text-zinc-700" />
              ) : (
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              <span>{isLoggingIn ? 'Conectando con Google...' : 'Continuar con Google'}</span>
            </button>

            <Link
              href="/calculadora"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#080C14] hover:bg-zinc-800/80 border border-zinc-800 text-zinc-300 hover:text-white text-sm font-sans font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver a la página principal</span>
            </Link>
          </div>

          <div className="pt-2 border-t border-zinc-800/70 flex items-center justify-center gap-2 text-xs text-zinc-400 font-sans">
            <ShieldCheck className="w-4 h-4 text-[#8DDC0B] shrink-0" />
            <span>Tu cuenta solo se usa para habilitar el acceso y guardar tus cálculos.</span>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
