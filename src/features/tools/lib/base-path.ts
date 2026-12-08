/**
 * La suite vive dentro del storefront bajo /calculadora (ya no es un deploy aparte
 * con basePath de Next). Todas las rutas y assets internos se prefijan con esto.
 */
export const BASE_PATH = "/calculadora";

export function withBasePath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_PATH}${normalized}`;
}
