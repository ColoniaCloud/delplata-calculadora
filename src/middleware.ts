import { NextResponse, type NextRequest } from "next/server";

// Protección heredada de la suite de calculadoras (ex delplata-tools):
// bloqueo de scrapers/clonadores, rate limit de su API y X-Robots-Tag
// (solo la portada se indexa). Con basePath, nextUrl.pathname llega sin
// /calculadora: la portada es "/".

const BLOCKED_BOT_PATTERNS = [
  /httrack/i, /webcopier/i, /teleport/i, /webzip/i, /offline explorer/i, /site ?sucker/i,
  /cyotekwebcopy/i, /wget/i, /scrapy/i, /python-requests/i, /python-urllib/i, /go-http-client/i,
  /libwww-perl/i, /BlackWidow/i, /AhrefsBot/i, /SemrushBot/i, /MJ12bot/i, /DotBot/i,
];

// Rate limit en memoria por IP (por instancia). En producción multi-instancia
// conviene moverlo a Redis/Upstash.
const ipRateMap = new Map<string, { count: number; windowStart: number }>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_MINUTE = 240;
const MAX_TRACKED_IPS = 2_000;
let lastCleanup = Date.now();

const prune = (now: number) => {
  if (now - lastCleanup < WINDOW_MS && ipRateMap.size < MAX_TRACKED_IPS) return;
  lastCleanup = now;
  ipRateMap.forEach((record, ip) => {
    if (now - record.windowStart > WINDOW_MS) ipRateMap.delete(ip);
  });
};

// Detrás del Worker de Cloudflare, Vercel ve la IP de Cloudflare: el Worker manda
// la del visitante en x-delplata-client-ip. Solo se le cree si trae el secreto
// compartido (DELPLATA_PROXY_SECRET, cargado en Vercel y en el Worker).
const PROXY_SECRET = process.env.DELPLATA_PROXY_SECRET;

const clientIp = (request: NextRequest): string => {
  const viaProxy = PROXY_SECRET && request.headers.get("x-delplata-proxy") === PROXY_SECRET;
  const proxiedIp = viaProxy ? request.headers.get("x-delplata-client-ip")?.trim() : undefined;
  return proxiedIp || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ua = request.headers.get("user-agent") ?? "";

  if (BLOCKED_BOT_PATTERNS.some((pattern) => pattern.test(ua))) {
    return new NextResponse("Acceso denegado: herramienta de extracción automatizada no permitida.", { status: 403 });
  }

  if (pathname.startsWith("/api/")) {
    const now = Date.now();
    prune(now);
    const ip = clientIp(request);
    const record = ipRateMap.get(ip);
    if (!record || now - record.windowStart > WINDOW_MS) {
      ipRateMap.set(ip, { count: 1, windowStart: now });
    } else if (++record.count > MAX_REQUESTS_PER_MINUTE) {
      return NextResponse.json({ error: "Demasiadas solicitudes. Aguardá unos segundos." }, { status: 429 });
    }
  }

  const response = NextResponse.next();
  response.headers.set(
    "X-Robots-Tag",
    pathname === "/"
      ? "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"
      : "noindex, nofollow, noarchive, noimageindex",
  );
  return response;
}

export const config = {
  // Todo menos los assets de Next y los archivos estáticos (íconos, og-image, llms.txt…).
  // "/" aparte: con basePath, el patrón general no cubre la portada (/calculadora).
  matcher: ["/", "/((?!_next/static|_next/image|.*\\.[a-z0-9]+$).*)"],
};
