"use client"

import React, { useState } from 'react';
import Link, { LinkProps } from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, loginWithGoogle } from '@/features/tools/lib/firebase/auth';
import { isProtectedRoute, setPendingLoginRedirect, consumePendingLoginRedirect } from '@/features/tools/lib/auth-routes';

type ProtectedLinkProps = LinkProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & {
    children: React.ReactNode;
  };

/**
 * Enlace que requiere inicio de sesión con Google para ingresar a las calculadoras.
 * Si el usuario ya está logueado, navega normalmente; si no, dispara directamente el login
 * de Google y al autenticarse redirige automáticamente a la herramienta seleccionada.
 */
export const ProtectedLink: React.FC<ProtectedLinkProps> = ({
  href,
  onClick,
  children,
  ...rest
}) => {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [signingIn, setSigningIn] = useState(false);

  const targetHref = typeof href === 'string' ? href : href.pathname || '/';
  const requiresAuth = isProtectedRoute(targetHref);

  const handleClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      onClick(e);
    }
    if (e.defaultPrevented || !requiresAuth || user) {
      return;
    }

    e.preventDefault();
    if (loading || signingIn) return;

    setSigningIn(true);
    setPendingLoginRedirect(targetHref);

    try {
      const signedInUser = await loginWithGoogle();
      if (signedInUser) {
        consumePendingLoginRedirect();
        router.push(targetHref);
      } else {
        // Si cerró el popup manualmente sin redirigir, limpiar destino pendiente
        // (si hubo signInWithRedirect, la página ya está navegando a Google)
      }
    } catch {
      consumePendingLoginRedirect();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
};
