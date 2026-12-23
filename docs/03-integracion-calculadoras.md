# Integración de delplata-tools en el storefront

**Fecha:** 2026-11-25 · **Origen:** `delplata-boop/delplata-tools` @ `90dd4d4` (Next 14 / React 18 / Tailwind 3)
**Destino:** este repo (Next 15 / React 19 / Tailwind 4), ruta `/calculadora`. **Un solo build y un solo deploy.**

## Dónde quedó cada cosa

| Antes (repo tools) | Ahora |
|---|---|
| `src/app/(tools)/*` | `src/app/calculadora/(tools)/*` → `/calculadora`, `/calculadora/rendimiento`, `/ec-ph`, `/riego-nutrientes`, `/selector-genetica`, `/historial`, `/share/[id]` |
| `src/app/api/{calculate,genetics}` | `src/app/calculadora/api/*` → `/calculadora/api/calculate`, `/calculadora/api/genetics` |
| `src/{components,config,lib,store,types,tests}` | `src/features/tools/*` (imports con alias `@/features/tools/...`) |
| `src/app/globals.css` + `tailwind.config.ts` | `src/features/tools/tools-theme.css` (utilidades, importado desde `app/globals.css`) + `tools.css` (variables, solo dentro de `.tools-scope`) |
| `src/app/layout.tsx` (metadata) | `src/app/calculadora/layout.tsx` |
| `src/middleware.ts` | `src/middleware.ts` con `matcher: /calculadora/:path*` (anti-scrapers, rate limit de la API, X-Robots-Tag) |
| `public/*` | `public/calculadora/*` |
| `scripts/sync_delplata.py` | `scripts/tools/sync_delplata.py` |

## Cambios hechos al portar

- **basePath:** ya no se usa el `basePath` de Next. `BASE_PATH = "/calculadora"` está fijo en `features/tools/lib/base-path.ts`, y todos los `href`/`router.push` internos se reescribieron con el prefijo. `NEXT_PUBLIC_BASE_PATH` ya no hace falta.
- **Rutas protegidas** (`auth-routes.ts`): ahora llevan el prefijo `/calculadora/...`.
- **Marca:** esmeralda → lima `#8DDC0B`, ámbar/gold → magenta `#EB5183`, fondo `#0C0C0E`. Los tokens de la suite solo existen dentro de `.tools-scope`.
- **Layout:** header y footer del sitio arriba y abajo. El header de la suite queda como sub-navegación sticky debajo del principal. Se quitó el footer propio y el asistente "¿Cultivamos?" se oculta en `/calculadora` (la barra inferior mobile ocupa ese lugar).
- **TypeScript estricto** (`noUncheckedIndexedAccess`): se agregaron aserciones `!` en ~35 accesos indexados que la lógica original ya garantizaba. No cambia el comportamiento.
- **Lint:** `no-explicit-any` y `prefer-const` bajan a warning solo en el código heredado (deuda de tipado anotada).
- **Tests:** los 52 tests originales + 1 de middleware (actualizado a las rutas nuevas) corren con `pnpm test` (vitest). **53/53 en verde.**

## Variables de entorno

En `.env.local` (no versionado) están las de Firebase de pruebas:

```
NEXT_PUBLIC_FIREBASE_API_KEY / AUTH_DOMAIN / PROJECT_ID / STORAGE_BUCKET / MESSAGING_SENDER_ID / APP_ID
```

En producción hay que agregarlas al entorno del deploy (son públicas por diseño de Firebase; la seguridad está en `firestore.rules`).

## Pendientes

- **Firebase Auth:** agregar el dominio final (y el de staging) en *Authorized domains* de Firebase. Si se usa `signInWithRedirect` en iOS detrás de Nginx, mantener el proxy `/__/auth` que documenta `DOCUMENTACION_TECNICA_SERVIDOR.md` del repo original.
- **Nginx:** el bloque `location ^~ /calculadora` que apuntaba al proceso aparte ya no hace falta: todo lo sirve el storefront.
- **Rate limit:** es en memoria y por instancia. Con varias instancias, moverlo a Redis o Upstash.
- **Sitemap y `llms.txt`:** el repo tenía su propio `sitemap.ts`. Cuando exista el sitemap del storefront, sumar `/calculadora`.
- **Firestore → Payload:** el historial de cálculos podría migrar a Payload (colección `calculations`) cuando exista; ver el plan de Payload.

---

## Actualización 2026-12: deploy independiente

La suite volvió a salir del storefront y ahora es este repo
(`ColoniaCloud/delplata-calculadora`), publicado en
`https://calculadora.delplataseeds.com` y enlazado desde la tienda WordPress.

- Rutas en la raíz del subdominio (`/rendimiento`, `/api/calculate`…); `BASE_PATH` quedó en `""`.
  Las URLs `/calculadora/...` redirigen con 308 (permanente) a la raíz.
- Canonical, Open Graph, JSON-LD, `robots.txt` y `sitemap.xml` salen de `SITE_URL` (`lib/site.ts`).
- El header de la suite es el principal (`sticky top-0`) y arriba hay una franja
  "Volver a delplataseeds.com" (UTM `store_bar`).
- `tools-scope` está en `<body>` para que los portales de Radix hereden los tokens.
- `scripts/tools/sync_delplata.py` escribe otra vez en `src/features/tools/config` (antes apuntaba a `src/config`).

---

## Actualización 2026-12 (2): delplataseeds.com/calculadora

Para que los links compartidos y el SEO sumen al dominio principal, la suite se
sirve en `https://delplataseeds.com/calculadora` en vez del subdominio.

- `basePath: "/calculadora"` en `next.config.ts`; `BASE_PATH = "/calculadora"` en
  `lib/base-path.ts` para `fetch()` y URLs armadas a mano. `SITE_URL` incluye `/calculadora`.
- Metadata: canonical, Open Graph y JSON-LD con URLs absolutas (`absoluteUrl`);
  íconos con `withBasePath`. Con basePath, las rutas relativas resolverían contra WordPress.
- `robots.txt` se quitó: el de `delplataseeds.com` es el de WordPress. El sitemap
  queda en `/calculadora/sitemap.xml` (sumarlo en Search Console o en el robots de WordPress).
- Middleware: matcher con `"/"` explícito (si no, no corre en la portada) y la IP
  del visitante sale de `x-delplata-client-ip` cuando el pedido trae el secreto del Worker.
- Proxy: `cloudflare/worker.js`, rutas `delplataseeds.com/calculadora*` y
  `www.delplataseeds.com/calculadora*`. Llama a `https://calculadora.delplataseeds.com`
  (dominio propio en Vercel, público) con `x-delplata-proxy`, y reescribe los `Location` absolutos.
- `calculadora.delplataseeds.com` sin ese header → 308 a `delplataseeds.com/calculadora/...`.
  En Cloudflare ese registro tiene que quedar **DNS only** (nube gris) para que Vercel renueve su certificado.

### Infraestructura del dominio (desde 2026-12-23)

- DNS de `delplataseeds.com` en Cloudflare (nameservers `nataly`/`steven.ns.cloudflare.com`).
  Los registros de correo (MX, SPF, DKIM, DMARC) siguen apuntando a Hostinger.
- `@` y `www` están proxied (nube naranja) y apuntan **directo al servidor de Hostinger**
  (`93.127.188.164` / `2a02:4780:13:1534:0:1a62:786f:3`). SSL de Cloudflare en modo *Full*.
- **El CDN de Hostinger está desactivado** y tiene que seguir así: detrás de Cloudflare
  responde 429 a todo el sitio, porque ve el tráfico llegar desde pocas IPs de Cloudflare.
  Cloudflare cumple la función de CDN.
- `calculadora.delplataseeds.com` queda DNS only (nube gris) para que Vercel renueve su certificado.
