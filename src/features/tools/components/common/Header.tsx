"use client"

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ModeToggle } from '@/features/tools/components/common/ModeToggle';
import { EcUnitSelector } from '@/features/tools/components/common/EcUnitSelector';
import { GoogleConsentModal } from '@/features/tools/components/common/GoogleConsentModal';
import { ProtectedLink } from '@/features/tools/components/common/ProtectedLink';
import { cn } from '@/features/tools/lib/utils';
import { Sprout, User, ChevronDown, LogIn, LogOut, Bookmark, Sparkles, X, CheckCircle2, ExternalLink } from 'lucide-react';
import { loginWithGoogle, logoutUser, useAuth } from '@/features/tools/lib/firebase/auth';
import { appendStoreUtm } from '@/features/tools/lib/utm';

export const Header: React.FC = () => {
  const pathname = usePathname();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [proModalOpen, setProModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { href: '/calculadora/rendimiento', label: 'Rendimiento' },
    { href: '/calculadora/ec-ph', label: 'EC y pH' },
    { href: '/calculadora/riego-nutrientes', label: 'Riego y Nutrientes' },
    { href: '/calculadora/selector-genetica', label: 'Genéticas' },
  ];

  const isCalculatorRoute =
    pathname.startsWith('/rendimiento') ||
    pathname.startsWith('/ec-ph') ||
    pathname.startsWith('/riego-nutrientes') ||
    pathname.startsWith('/selector-genetica');

  const showEcUnitSelector =
    pathname.startsWith('/ec-ph') || pathname.startsWith('/riego-nutrientes');

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setProModalOpen(false);
      }
    };
    if (menuOpen || proModalOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen, proModalOpen]);

  return (
    <header className="sticky top-16 z-40 w-full lg:top-[72px] border-b border-zinc-800/80 bg-[#0C0C0E]/95 backdrop-blur-xl">
      {/* Top Navbar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
        {/* Brand & Logo */}
        <Link href="/calculadora" className="flex items-center gap-2.5 group shrink-0 min-h-[44px]">
          <div className="w-8 h-8 rounded-lg bg-[#8DDC0B]/15 border border-[#8DDC0B]/30 flex items-center justify-center text-[#8DDC0B] group-hover:scale-105 transition-transform duration-200">
            <Sprout className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold tracking-wide text-sm sm:text-base text-white leading-none">
              DEL PLATA SEEDS
            </span>
            <span className="text-[11px] font-sans text-[#8DDC0B] font-semibold mt-0.5 leading-none">
              Herramientas de cultivo
            </span>
          </div>
        </Link>

        {/* Center Desktop Navigation */}
        <nav
          aria-label="Navegación principal"
          className="hidden lg:flex items-center gap-1 bg-[#0E1522]/80 px-2 py-1 rounded-xl border border-zinc-800/80"
        >
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <ProtectedLink
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'px-3.5 py-2 rounded-lg text-sm font-sans transition-all duration-150 whitespace-nowrap',
                  isActive
                    ? 'bg-[#8DDC0B]/15 text-[#8DDC0B] border border-[#8DDC0B]/35 font-bold shadow-sm'
                    : 'text-zinc-300 border border-transparent hover:text-white hover:bg-zinc-800/60 font-medium'
                )}
              >
                {item.label}
              </ProtectedLink>
            );
          })}
        </nav>

        {/* Right Controls: Dropdown Menu */}
        <div className="relative flex items-center gap-2 shrink-0" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className={cn(
              'min-h-[40px] flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-sans font-semibold bg-[#0E1522] hover:bg-zinc-800/90 border transition-all duration-150 active:scale-95 touch-manipulation',
              menuOpen
                ? 'border-[#8DDC0B]/60 text-white shadow-[0_0_15px_rgba(132,204,22,0.15)]'
                : 'border-zinc-700/80 text-zinc-100 hover:border-zinc-500'
            )}
          >
            {user?.photoURL ? (
              <img src={user.photoURL} alt="" className="w-5 h-5 rounded-full" />
            ) : (
              <User className="w-4 h-4 text-[#8DDC0B]" />
            )}
            <span>{user ? user.displayName?.split(' ')[0] || 'Mi cuenta' : 'Ingresar'}</span>
            <ChevronDown
              className={cn(
                'w-4 h-4 text-zinc-400 transition-transform duration-200',
                menuOpen && 'rotate-180 text-[#8DDC0B]'
              )}
            />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full mt-2 w-60 rounded-xl bg-[#0D121D] border border-zinc-700/90 shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150"
            >
              {/* 1. Ingresar */}
              {!user ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    loginWithGoogle().catch(() => {});
                  }}
                  className="w-full min-h-[44px] flex items-center justify-between px-4 py-2.5 text-sm font-sans font-semibold text-zinc-100 hover:bg-[#141C2B] hover:text-[#8DDC0B] transition-colors text-left"
                >
                  <span className="flex items-center gap-2.5">
                    <LogIn className="w-4 h-4 text-[#8DDC0B]" />
                    <span>Ingresar con Google</span>
                  </span>
                </button>
              ) : (
                <div className="px-4 py-2.5 border-b border-zinc-800/80">
                  <div className="text-sm font-bold text-white truncate">
                    {user.displayName || 'Usuario conectado'}
                  </div>
                  <div className="text-xs font-sans text-zinc-400 truncate">
                    {user.email}
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      logoutUser().catch(() => {});
                    }}
                    className="mt-2.5 min-h-[36px] w-full flex items-center gap-2 text-xs font-sans font-semibold text-rose-400 hover:text-rose-300 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Cerrar sesión</span>
                  </button>
                </div>
              )}

              {/* 2. Historial */}
              <ProtectedLink
                href="/calculadora/historial"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className={cn(
                  'w-full min-h-[44px] flex items-center justify-between px-4 py-2.5 text-sm font-sans font-semibold transition-colors',
                  pathname.startsWith('/historial')
                    ? 'bg-[#8DDC0B]/10 text-[#8DDC0B]'
                    : 'text-zinc-100 hover:bg-[#141C2B] hover:text-[#8DDC0B]'
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Bookmark className="w-4 h-4 text-sky-400" />
                  <span>Historial guardado</span>
                </span>
              </ProtectedLink>

              {/* 3. Versión Pro */}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  setProModalOpen(true);
                }}
                className="w-full min-h-[44px] flex items-center justify-between px-4 py-2.5 text-sm font-sans font-semibold text-zinc-100 hover:bg-[#141C2B] hover:text-pink-400 transition-colors text-left border-t border-zinc-800/60 mt-1"
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-pink-400" />
                  <span>Versión Pro</span>
                </span>
                <span className="text-[11px] font-sans px-2 py-0.5 rounded bg-pink-500/15 text-pink-400 border border-pink-500/30 font-bold">
                  PRO
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sub-barra contextual: solo visible dentro de las 4 calculadoras con sesión iniciada */}
      {isCalculatorRoute && user && (
        <div className="w-full bg-[#05070B] border-t border-zinc-800/60 px-3 sm:px-6 lg:px-8 py-1.5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-2.5 sm:gap-5">
            <ModeToggle />
            {showEcUnitSelector && (
              <div className="animate-in fade-in duration-200">
                <EcUnitSelector />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Versión Pro */}
      {proModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pro-modal-title"
          onClick={() => setProModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#0D121D] border border-pink-500/30 p-5 sm:p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-pink-400" />
                <h3 id="pro-modal-title" className="text-base font-bold text-white font-sans">
                  Del Plata Tools · Versión Pro
                </h3>
              </div>
              <button
                type="button"
                aria-label="Cerrar ventana"
                onClick={() => setProModalOpen(false)}
                className="w-10 h-10 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm font-sans text-zinc-300 leading-relaxed">
              Diseñada para salas comerciales, clubes de cultivo y cultivadores que necesitan trazabilidad completa.
            </p>

            <div className="space-y-2.5 rounded-xl bg-[#080C14] border border-zinc-800/80 p-4 text-sm font-sans text-zinc-200">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                <span>Perfiles de salas y lotes ilimitados en la nube</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                <span>Exportación de reportes agronómicos y calendarios en PDF</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                <span>Seguimiento histórico de drenaje (EC y pH) por ciclo</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2">
              <a
                href={appendStoreUtm('https://delplataseeds.com/', 'pro_modal')}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-sans font-bold text-[#8DDC0B] bg-[#080C14] border border-[#8DDC0B]/40 hover:bg-[#062413] inline-flex items-center justify-center gap-1.5 transition-all"
              >
                <span>Visitar tienda</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => setProModalOpen(false)}
                className="min-h-[44px] px-5 py-2 rounded-xl text-sm font-sans font-bold bg-pink-500 hover:bg-pink-400 text-black transition-all"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ventana de autorización y consentimiento de Cuenta de Google */}
      <GoogleConsentModal />
    </header>
  );
};
