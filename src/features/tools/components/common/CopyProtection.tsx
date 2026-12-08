"use client"

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { isProtectedRoute } from '@/features/tools/lib/auth-routes';

export const CopyProtection = () => {
  const pathname = usePathname();
  const shouldProtect = isProtectedRoute(pathname);

  useEffect(() => {
    if (!shouldProtect) {
      document.body.classList.remove('select-none');
      return;
    }

    document.body.classList.add('select-none');

    const isInputElement = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName.toLowerCase();
      return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (!isInputElement(e.target)) {
        e.preventDefault();
      }
    };

    const handleCopyCut = (e: ClipboardEvent) => {
      if (!isInputElement(e.target)) {
        e.preventDefault();
      }
    };

    const handleDragStart = (e: DragEvent) => {
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;

      // Bloquear F12
      if (e.key === 'F12') {
        e.preventDefault();
        return;
      }

      // Bloquear Ctrl/Cmd + S (Guardar página), Ctrl/Cmd + U (Ver código fuente), Ctrl/Cmd + P
      if (ctrlOrMeta && (key === 's' || key === 'u')) {
        e.preventDefault();
        return;
      }

      // Bloquear Ctrl/Cmd + Shift + I / J / C (Inspeccionar / Consola) y Option+Cmd+I en Mac
      if (
        (ctrlOrMeta && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) ||
        (e.metaKey && e.altKey && (key === 'i' || key === 'j' || key === 'c' || key === 'u'))
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleCopyCut);
    document.addEventListener('cut', handleCopyCut);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.classList.remove('select-none');
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleCopyCut);
      document.removeEventListener('cut', handleCopyCut);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [shouldProtect]);

  return null;
};
