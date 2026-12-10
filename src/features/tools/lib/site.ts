import { BASE_PATH } from "./base-path";

/**
 * URL pública de la suite: delplataseeds.com/calculadora, servida a través del
 * Worker de Cloudflare. NEXT_PUBLIC_SITE_URL permite apuntar a staging o a un
 * preview sin tocar código (incluye el /calculadora).
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || `https://delplataseeds.com${BASE_PATH}`).replace(
  /\/+$/,
  "",
);

export const STORE_URL = "https://delplataseeds.com";

/** URL absoluta dentro de la suite: absoluteUrl("/og-image.png"). */
export function absoluteUrl(path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "" : normalized}`;
}
