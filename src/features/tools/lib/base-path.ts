/**
 * La suite vive bajo /calculadora (basePath de next.config.ts). Link y router
 * agregan el prefijo solos; fetch(), window.location y los <a>/<img> sueltos no,
 * así que esas rutas pasan por withBasePath.
 */
export const BASE_PATH = "/calculadora";

export function withBasePath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_PATH}${normalized === "/" ? "" : normalized}`;
}
