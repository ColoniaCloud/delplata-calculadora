/**
 * La suite se sirve en la raíz de su subdominio (calculadora.delplataseeds.com),
 * así que no lleva prefijo. Se conserva el helper por si vuelve a montarse bajo
 * una subruta: alcanza con cambiar BASE_PATH.
 */
export const BASE_PATH = "";

export function withBasePath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_PATH}${normalized}`;
}
