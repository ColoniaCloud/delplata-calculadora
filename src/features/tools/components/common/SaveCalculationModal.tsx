"use client"

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/features/tools/components/ui/card';
import { Button } from '@/features/tools/components/ui/button';
import { Bookmark, Check, X, Sparkles, ExternalLink, UserPlus, LogIn, ShieldCheck } from 'lucide-react';
import { saveCalculationWithLimit } from '@/features/tools/lib/firebase/firestore';
import { useAuth } from '@/features/tools/lib/firebase/auth';
import Link from 'next/link';

interface SaveCalculationModalProps {
  type: 'rendimiento' | 'ec_ph' | 'riego' | 'genetica';
  title: string;
  inputs: Record<string, any>;
  outputs: Record<string, any>;
  onClose: () => void;
}

export const SaveCalculationModal: React.FC<SaveCalculationModalProps> = ({
  type,
  title: defaultTitle,
  inputs,
  outputs,
  onClose,
}) => {
  const { user, loginWithGoogle } = useAuth();
  const [title, setTitle] = useState(defaultTitle);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleRegisterOrLogin = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      await loginWithGoogle();
    } catch {
      setAuthError('No se pudo completar el inicio de sesión. Verificá la ventana emergente de Google.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.replace(/[<>]/g, '').trim().slice(0, 80);
    if (!user?.uid || !cleanTitle) return;

    setIsSaving(true);
    try {
      const id = await saveCalculationWithLimit(user.uid, {
        title: cleanTitle,
        type,
        inputs,
        outputs,
        isPublic: false,
      });
      setSavedId(id);
    } catch (err) {
      console.error('Error saving calculation:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-calc-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <Card
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md border-border bg-surface-raised shadow-2xl relative"
      >
        <button
          type="button"
          aria-label="Cerrar ventana"
          onClick={onClose}
          className="absolute top-3 right-3 w-10 h-10 rounded-xl flex items-center justify-center text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <CardHeader className="pb-3 pr-14">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary shrink-0">
              {user ? <Bookmark className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            </div>
            <CardTitle id="save-calc-modal-title" className="text-base font-bold text-foreground font-sans">
              {!user
                ? 'Ingresá para guardar tus cálculos'
                : savedId
                ? '¡Cálculo guardado!'
                : 'Guardar en tu historial'}
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent>
          {!user ? (
            <div className="space-y-4 py-1 font-sans">
              <p className="text-sm text-zinc-300 leading-relaxed">
                Para guardar tus recetas de cultivo y acceder desde cualquier dispositivo, iniciá sesión gratis con Google.
              </p>

              <div className="bg-surface/60 p-3.5 rounded-xl border border-border/60 space-y-2.5 text-sm">
                <div className="flex items-center gap-2 text-foreground font-semibold">
                  <ShieldCheck className="w-4 h-4 text-[#8DDC0B] shrink-0" />
                  <span>Hasta 20 cálculos sincronizados en la nube</span>
                </div>
                <div className="flex items-center gap-2 text-foreground font-semibold">
                  <Sparkles className="w-4 h-4 text-[#8DDC0B] shrink-0" />
                  <span>Recargá y compartí tus recetas con un toque</span>
                </div>
              </div>

              {authError && (
                <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/50 text-red-200 text-xs sm:text-sm">
                  {authError}
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={onClose}
                  className="min-h-[44px] text-sm sm:flex-1"
                >
                  Ahora no
                </Button>
                <Button
                  type="button"
                  disabled={isLoggingIn}
                  onClick={handleRegisterOrLogin}
                  className="min-h-[44px] bg-[#8DDC0B] hover:bg-[#9BE822] text-black font-extrabold text-sm gap-2 sm:flex-1"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{isLoggingIn ? 'Conectando...' : 'Ingresar con Google'}</span>
                </Button>
              </div>
            </div>
          ) : savedId ? (
            <div className="space-y-4 py-2 text-center font-sans">
              <div className="w-12 h-12 bg-primary/20 text-primary rounded-full mx-auto flex items-center justify-center">
                <Check className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-foreground text-base">{title}</h4>
                <p className="text-sm text-zinc-300 mt-1">
                  Guardado en tu perfil (hasta 20 cálculos). Podés volver a cargarlo cuando quieras.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="flex-1 min-h-[44px] text-sm"
                >
                  Cerrar
                </Button>
                <Button
                  asChild
                  className="flex-1 min-h-[44px] bg-primary text-primary-foreground text-sm gap-1.5"
                >
                  <Link href="/calculadora/historial">
                    Ver historial <ExternalLink className="w-4 h-4" />
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4 font-sans">
              <div>
                <label
                  htmlFor="save-calc-title-input"
                  className="block text-xs font-bold text-zinc-300 mb-1.5"
                >
                  Nombre para identificar este cálculo
                </label>
                <input
                  id="save-calc-title-input"
                  type="text"
                  maxLength={80}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej: Carpa 80x80 - Gorilla Auto Sem 4"
                  className="w-full min-h-[46px] bg-surface border border-border rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-foreground focus:outline-none focus:border-primary"
                  autoFocus
                />
              </div>

              <div className="bg-surface/50 p-3.5 rounded-xl border border-border/50 text-xs sm:text-sm text-zinc-300 space-y-1.5">
                <div className="flex justify-between">
                  <span>Módulo:</span>
                  <span className="font-semibold text-foreground uppercase">{type}</span>
                </div>
                <div className="flex justify-between">
                  <span>Almacenamiento:</span>
                  <span className="text-primary font-semibold">Hasta 20 cálculos</span>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={onClose}
                  className="min-h-[44px] text-sm"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={isSaving || !title.trim()}
                  className="min-h-[44px] bg-primary text-primary-foreground font-bold text-sm"
                >
                  {isSaving ? 'Guardando...' : 'Guardar cálculo'}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
