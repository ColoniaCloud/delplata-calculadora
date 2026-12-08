"use client"

import React from 'react';
import { usePathname } from 'next/navigation';
import { Calculator, FlaskConical, Droplets, Compass, Bookmark } from 'lucide-react';
import { cn } from '@/features/tools/lib/utils';
import { ProtectedLink } from '@/features/tools/components/common/ProtectedLink';

export const BottomNavMobile: React.FC = () => {
  const pathname = usePathname();

  const items = [
    { href: '/calculadora/rendimiento', label: 'Rendimiento', shortLabel: 'Cosecha', icon: Calculator },
    { href: '/calculadora/ec-ph', label: 'EC / pH', shortLabel: 'EC / pH', icon: FlaskConical },
    { href: '/calculadora/riego-nutrientes', label: 'Riego', shortLabel: 'Riego', icon: Droplets },
    { href: '/calculadora/selector-genetica', label: 'Genéticas', shortLabel: 'Genéticas', icon: Compass },
    { href: '/calculadora/historial', label: 'Historial', shortLabel: 'Historial', icon: Bookmark },
  ];

  return (
    <nav
      aria-label="Navegación principal móvil"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0C0C0E]/95 border-t border-zinc-800/80 backdrop-blur-xl px-2 pt-1.5 safe-area-pb shadow-2xl"
    >
      <div className="max-w-2xl mx-auto grid grid-cols-5 gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);
          return (
            <ProtectedLink
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center justify-center min-h-[48px] py-1.5 px-1 rounded-xl transition-all duration-150 text-[11px] font-sans touch-manipulation',
                isActive
                  ? 'text-[#8DDC0B] font-bold bg-[#8DDC0B]/12 border border-[#8DDC0B]/35 shadow-[0_0_12px_rgba(132,204,22,0.12)]'
                  : 'text-zinc-300 border border-transparent active:bg-zinc-800/60'
              )}
            >
              <Icon className="w-4 h-4 mb-0.5 shrink-0" />
              <span className="truncate max-w-full leading-tight">
                <span className="sm:hidden">{item.shortLabel}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </span>
            </ProtectedLink>
          );
        })}
      </div>
    </nav>
  );
};
