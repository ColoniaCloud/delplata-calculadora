"use client"

import React, { useState, useEffect } from 'react';
import {
  subscribeToGoogleConsentModal,
  completeGoogleConsentLogin,
  cancelGoogleConsentLogin,
} from '@/features/tools/lib/firebase/auth';
import { ShieldCheck, CheckCircle2, User, Mail, X } from 'lucide-react';

export const GoogleConsentModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<'account' | 'consent'>('account');
  const [email, setEmail] = useState('cultivador@gmail.com');
  const [displayName, setDisplayName] = useState('Cultivador Del Plata');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToGoogleConsentModal((req) => {
      if (req) {
        setIsOpen(true);
        setStep('account');
        setErrorMsg(null);
      } else {
        setIsOpen(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cancelGoogleConsentLogin();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNextToConsent = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Ingresá una dirección de correo de Google válida.');
      return;
    }
    setErrorMsg(null);
    setStep('consent');
  };

  const handleAcceptConsent = () => {
    completeGoogleConsentLogin({
      email: email.trim(),
      displayName: displayName.trim() || email.trim().split('@')[0]!,
    });
  };

  const handleCancel = () => {
    cancelGoogleConsentLogin();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="google-consent-title"
      onClick={handleCancel}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#0D121D] border border-zinc-700/90 shadow-2xl overflow-hidden font-sans"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-[#080C14]">
          <div className="flex items-center gap-2.5">
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
            <span className="text-sm font-bold text-zinc-100">
              Iniciar sesión con Google
            </span>
          </div>
          <button
            type="button"
            aria-label="Cerrar ventana"
            onClick={handleCancel}
            className="w-10 h-10 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === 'account' ? (
          <form onSubmit={handleNextToConsent} className="p-5 sm:p-6 space-y-4">
            <div className="text-center space-y-1">
              <h3 id="google-consent-title" className="text-base font-extrabold text-white">
                Elegí una cuenta de Google
              </h3>
              <p className="text-xs sm:text-sm text-zinc-300">
                para continuar a <span className="text-[#8DDC0B] font-bold">Del Plata Seeds Tools</span>
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <div className="space-y-1.5">
                <label
                  htmlFor="google-display-name"
                  className="text-xs text-zinc-300 font-bold flex items-center gap-1.5"
                >
                  <User className="w-4 h-4 text-[#8DDC0B]" />
                  Tu nombre
                </label>
                <input
                  id="google-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ej: Sebastián"
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#080C14] border border-zinc-700 text-base sm:text-sm text-white focus:outline-none focus:border-[#8DDC0B]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="google-email-input"
                  className="text-xs text-zinc-300 font-bold flex items-center gap-1.5"
                >
                  <Mail className="w-4 h-4 text-[#8DDC0B]" />
                  Correo de Google
                </label>
                <input
                  id="google-email-input"
                  type="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tucorreo@gmail.com"
                  required
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#080C14] border border-zinc-700 text-base sm:text-sm text-white focus:outline-none focus:border-[#8DDC0B]"
                />
              </div>

              {errorMsg && (
                <p className="text-xs sm:text-sm text-rose-300">{errorMsg}</p>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleCancel}
                className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2 rounded-xl text-sm font-extrabold bg-[#8DDC0B] hover:bg-[#9BE32B] text-black transition-all shadow-md"
              >
                Siguiente
              </button>
            </div>
          </form>
        ) : (
          <div className="p-5 sm:p-6 space-y-4">
            <div className="text-center space-y-2">
              <h3 id="google-consent-title" className="text-base font-extrabold text-white">
                Del Plata Seeds Tools solicita acceso
              </h3>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#080C14] border border-zinc-700 text-xs font-mono text-zinc-200">
                <span className="w-2 h-2 rounded-full bg-[#8DDC0B]" />
                <span>{email}</span>
              </div>
            </div>

            <div className="rounded-xl bg-[#080C14] border border-zinc-800 p-4 space-y-2.5 text-sm text-zinc-200">
              <p className="text-xs font-bold text-zinc-400">
                Al aceptar, permitirás que la app pueda:
              </p>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#8DDC0B] shrink-0 mt-0.5" />
                <span>Ver tu nombre, correo electrónico y foto básica de perfil.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#8DDC0B] shrink-0 mt-0.5" />
                <span>Guardar y sincronizar hasta 20 cálculos en tu historial personal.</span>
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-zinc-300">
              <ShieldCheck className="w-4 h-4 text-[#8DDC0B] shrink-0 mt-0.5" />
              <span>Podés cerrar sesión en cualquier momento desde el menú superior.</span>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setStep('account')}
                className="min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold text-zinc-300 hover:text-white transition-colors"
              >
                Cambiar cuenta
              </button>
              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleAcceptConsent}
                  className="min-h-[44px] px-5 py-2 rounded-xl text-sm font-extrabold bg-[#8DDC0B] hover:bg-[#9BE32B] text-black transition-all shadow-[0_0_15px_rgba(132,204,22,0.25)]"
                >
                  Aceptar y continuar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
