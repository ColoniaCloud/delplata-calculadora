# Calculadoras Del Plata Seeds

Suite de calculadoras de cultivo (rendimiento, EC/pH, riego y nutrientes,
selector de genética, historial) como app Next.js independiente, publicada en
**https://delplataseeds.com/calculadora**: un Worker de Cloudflare en
delplataseeds.com manda `/calculadora*` a este proyecto de Vercel y el resto del
dominio sigue en WordPress (Hostinger). Ver `cloudflare/`.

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
pnpm test        # vitest (56 tests)
pnpm type-check
pnpm lint
pnpm build
```

## Estructura

- `basePath: "/calculadora"` (`next.config.ts`): todo, incluidos `/_next` y `/api`, vive bajo `/calculadora`.
- `src/app/(tools)/` — rutas de la suite: `/`, `/rendimiento`, `/ec-ph`,
  `/riego-nutrientes`, `/selector-genetica`, `/historial`, `/share/[id]` (con el prefijo `/calculadora`).
- `src/app/api/` — `/calculadora/api/calculate` y `/calculadora/api/genetics` (exigen el header `x-delplata-client`).
- `src/app/sitemap.ts` — solo la portada se indexa (`/calculadora/sitemap.xml`).
- `cloudflare/worker.js`, `cloudflare/wrangler.toml` — el proxy de delplataseeds.com/calculadora.
- `src/features/tools/` — componentes, lógica de cálculo, store, tipos y tests.
- `src/features/tools/lib/site.ts` — dominios (`SITE_URL`, `STORE_URL`).
- `src/middleware.ts` — bloqueo de scrapers, rate limit de la API y `X-Robots-Tag`.
- `public/` — íconos, imagen OG y `llms.txt`.
- `scripts/tools/sync_delplata.py` — sincroniza el catálogo de variedades desde la tienda.

El subdominio `calculadora.delplataseeds.com` sigue apuntando a Vercel: es el
origen al que llama el Worker (con el header `x-delplata-proxy`). Un visitante
que entra directo al subdominio, o por un link viejo, recibe un 308 a
`https://delplataseeds.com/calculadora/...`.

## Variables de entorno

Ver `.env.example`: las 6 `NEXT_PUBLIC_FIREBASE_*` y, opcional,
`NEXT_PUBLIC_SITE_URL` (por defecto `https://delplataseeds.com/calculadora`) y
`DELPLATA_PROXY_SECRET` (el mismo valor que `PROXY_SECRET` del Worker: con él
la app confía en la IP del visitante que manda el Worker).
`delplataseeds.com` tiene que figurar en *Authorized domains* de Firebase Auth.
