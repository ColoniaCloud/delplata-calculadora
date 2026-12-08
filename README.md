# Calculadoras Del Plata Seeds

Suite de calculadoras de cultivo (rendimiento, EC/pH, riego y nutrientes,
selector de genética, historial) como app Next.js independiente.

Extraída del storefront `ColoniaCloud/delpla` (rama
`redesign/ecommerce-street-botanical`, commit `287202b`), que a su vez la portó
de `delplata-tools`. Ver `docs/03-integracion-calculadoras.md`.

## Desarrollo

```bash
cp .env.example .env.local   # completar con las claves de Firebase
pnpm install
pnpm dev                     # http://localhost:3000/calculadora
```

## Verificación

```bash
pnpm test        # vitest (53 tests)
pnpm type-check
pnpm lint
pnpm build
```

## Estructura

- `src/app/calculadora/` — rutas de la suite y su API (`/calculadora/api/*`).
- `src/features/tools/` — componentes, lógica de cálculo, store, tipos y tests.
- `src/middleware.ts` — bloqueo de scrapers, rate limit de la API y `X-Robots-Tag`.
- `public/calculadora/` — íconos, imagen OG y `llms.txt`.
