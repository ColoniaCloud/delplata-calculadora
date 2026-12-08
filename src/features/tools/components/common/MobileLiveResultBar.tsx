"use client"

import React, { useEffect, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { cn } from '@/features/tools/lib/utils';

interface MobileLiveResultBarProps {
  targetId: string;
  label: string;
  primaryValue: string;
  secondaryText?: string;
  status?: 'ok' | 'warning' | 'danger';
  ctaLabel?: string;
}

/**
 * Barra flotante compacta solo para mobile/tablet (< lg) ubicada justo arriba de BottomNavMobile.
 * Muestra el resultado en vivo mientras el usuario completa el formulario y se oculta
 * automáticamente cuando la sección de resultados ya está visible en pantalla.
 */
export const MobileLiveResultBar: React.FC<MobileLiveResultBarProps> = ({
  targetId,
  label,
  primaryValue,
  secondaryText,
  status = 'ok',
  ctaLabel = 'Ver resultado',
}) => {
  const [isTargetVisible, setIsTargetVisible] = useState(false);

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsTargetVisible(entry!.isIntersecting);
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [targetId]);

  if (isTargetVisible) return null;

  const handleScrollToResult = () => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const dotColor =
    status === 'danger'
      ? 'bg-red-500'
      : status === 'warning'
      ? 'bg-pink-400'
      : 'bg-[#8DDC0B]';

  const borderColor =
    status === 'danger'
      ? 'border-red-500/60'
      : status === 'warning'
      ? 'border-pink-500/50'
      : 'border-[#8DDC0B]/40';

  return (
    <div
      className="lg:hidden fixed left-3 right-3 z-30 pointer-events-none"
      style={{ bottom: 'calc(66px + env(safe-area-inset-bottom))' }}
    >
      <div
        className={cn(
          'pointer-events-auto max-w-xl mx-auto rounded-2xl bg-[#04150C]/95 backdrop-blur-xl border px-3.5 py-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.75)] flex items-center justify-between gap-3',
          borderColor
        )}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className={cn('w-2 h-2 rounded-full shrink-0', dotColor)} />
            <span className="text-[11px] font-sans font-semibold text-zinc-300 truncate">
              {label}
            </span>
          </div>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-base sm:text-lg font-mono font-black text-[#8DDC0B] leading-tight">
              {primaryValue}
            </span>
            {secondaryText && (
              <span className="text-xs font-sans text-zinc-300 truncate">
                {secondaryText}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleScrollToResult}
          className="shrink-0 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#8DDC0B] text-black font-sans font-bold text-xs flex items-center gap-1.5 active:scale-95 transition-transform shadow-sm"
        >
          <span>{ctaLabel}</span>
          <ArrowDown className="w-3.5 h-3.5 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
};
