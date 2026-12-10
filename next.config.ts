import type { NextConfig } from "next";

// La suite se publica en https://delplataseeds.com/calculadora: un Worker de
// Cloudflare en delplataseeds.com reenvía /calculadora/* a este proyecto de Vercel
// (ver cloudflare/worker.js). Por eso todo, incluidos /_next y /api, vive bajo BASE_PATH.
const BASE_PATH = "/calculadora";
const PUBLIC_ORIGIN = "https://delplataseeds.com";
const LEGACY_SUBDOMAIN = "calculadora.delplataseeds.com";

// El Worker marca sus pedidos con este header; sin él, un pedido al subdominio
// viene de un visitante (o de un link viejo) y se lo manda a la URL pública.
const fromVisitorOnSubdomain = {
  has: [{ type: "host" as const, value: LEGACY_SUBDOMAIN }],
  missing: [{ type: "header" as const, key: "x-delplata-proxy" }],
};

const nextConfig: NextConfig = {
  basePath: BASE_PATH,
  poweredByHeader: false,
  async redirects() {
    return [
      // Links del subdominio (con o sin /calculadora) → delplataseeds.com/calculadora/...
      {
        source: "/calculadora/:path*",
        destination: `${PUBLIC_ORIGIN}${BASE_PATH}/:path*`,
        basePath: false,
        permanent: true,
        ...fromVisitorOnSubdomain,
      },
      {
        source: "/:path*",
        destination: `${PUBLIC_ORIGIN}${BASE_PATH}/:path*`,
        basePath: false,
        permanent: true,
        ...fromVisitorOnSubdomain,
      },
      // En las URLs *.vercel.app (previews), la raíz lleva a la suite.
      { source: "/", destination: BASE_PATH, basePath: false, permanent: false },
    ];
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;
