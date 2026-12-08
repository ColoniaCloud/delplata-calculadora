export const PROTECTED_ROUTE_PREFIXES = [
  '/calculadora/rendimiento',
  '/calculadora/ec-ph',
  '/calculadora/riego-nutrientes',
  '/calculadora/selector-genetica',
  '/calculadora/historial',
] as const;

export const POST_LOGIN_REDIRECT_KEY = 'delplata_post_login_redirect';

export function isProtectedRoute(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function setPendingLoginRedirect(href: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (href.startsWith('/') && !href.startsWith('//')) {
      sessionStorage.setItem(POST_LOGIN_REDIRECT_KEY, href);
    }
  } catch {
    // ignore storage errors
  }
}

export function consumePendingLoginRedirect(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const pending = sessionStorage.getItem(POST_LOGIN_REDIRECT_KEY);
    if (pending) {
      sessionStorage.removeItem(POST_LOGIN_REDIRECT_KEY);
      if (pending.startsWith('/') && !pending.startsWith('//')) {
        return pending;
      }
    }
  } catch {
    // ignore storage errors
  }
  return null;
}
