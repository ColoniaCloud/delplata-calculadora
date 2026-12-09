# Calculadoras Del Plata Seeds

Suite de calculadoras de cultivo (rendimiento, EC/pH, riego y nutrientes,
selector de genética, historial) como app Next.js independiente, publicada en
**https://calculadora.delplataseeds.com** y enlazada desde la tienda WordPress
(https://delplataseeds.com).

Extraída del storefront `ColoniaCloud/delpla` (rama
`redesign/ecommerce-street-botanical`, commit `287202b`), que a su vez la portó
de `delplata-tools`. Ver `docs/03-integracion-calculadoras.md`.

## Desarrollo

```bash
cp .env.example .env.local   # completar con las claves de Firebase
pnpm install
pnpm dev                     # http://localhost:3000
```

## Verificación

```bash
pnpm test        # vitest (56 tests)
pnpm type-check
pnpm lint
pnpm build
```

## Estructura

- `src/app/(tools)/` — rutas de la suite: `/`, `/rendimiento`, `/ec-ph`,
  `/riego-nutrientes`, `/selector-genetica`, `/historial`, `/share/[id]`.
- `src/app/api/` — `/api/calculate` y `/api/genetics` (exigen el header `x-delplata-client`).
- `src/app/robots.ts`, `src/app/sitemap.ts` — solo la portada se indexa.
- `src/features/tools/` — componentes, lógica de cálculo, store, tipos y tests.
- `src/features/tools/lib/site.ts` — dominios (`SITE_URL`, `STORE_URL`).
- `src/middleware.ts` — bloqueo de scrapers, rate limit de la API y `X-Robots-Tag`.
- `public/` — íconos, imagen OG y `llms.txt`.
- `scripts/tools/sync_delplata.py` — sincroniza el catálogo de variedades desde la tienda.

Las URLs viejas `/calculadora/...` redirigen de forma permanente a la raíz.

## Variables de entorno

Ver `.env.example`: las 6 `NEXT_PUBLIC_FIREBASE_*` y, opcional,
`NEXT_PUBLIC_SITE_URL` (por defecto `https://calculadora.delplataseeds.com`).
El dominio del deploy tiene que figurar en *Authorized domains* de Firebase Auth.
