import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // La suite vivía en /calculadora (dentro del storefront). Ahora está en la raíz
  // del subdominio: las URLs viejas (links compartidos, historial) redirigen.
  async redirects() {
    return [
      { source: "/calculadora", destination: "/", permanent: true },
      { source: "/calculadora/:path*", destination: "/:path*", permanent: true },
    ];
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;
