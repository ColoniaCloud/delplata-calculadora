/**
 * Dominios de la suite. La calculadora se publica en su propio subdominio y
 * enlaza a la tienda (WordPress) en STORE_URL.
 * NEXT_PUBLIC_SITE_URL permite apuntar a staging o a un preview sin tocar código.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://calculadora.delplataseeds.com").replace(
  /\/+$/,
  "",
);

export const STORE_URL = "https://delplataseeds.com";

/** URL absoluta dentro de la suite: absoluteUrl("/og-image.png"). */
export function absoluteUrl(path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "" : normalized}`;
}
