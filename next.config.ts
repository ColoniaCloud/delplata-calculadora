import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Provisorio: la app sigue montada en /calculadora (se ajusta en el paso 2).
  async redirects() {
    return [{ source: "/", destination: "/calculadora", permanent: false }];
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;
