import type { Metadata, Viewport } from "next";
import { withBasePath } from "@/features/tools/lib/base-path";
import "@/features/tools/tools.css";

// Suite agronómica (ex repo delplata-tools) integrada al storefront en /calculadora.
// Header y footer del sitio vienen del layout raíz; acá solo se acota el tema
// oscuro de la suite con .tools-scope.

const ogImagePath = withBasePath("/og-image.png");
const CANONICAL_URL = "https://delplataseeds.com/calculadora";

export const metadata: Metadata = {
  metadataBase: new URL("https://delplataseeds.com"),
  title: {
    default: "Calculadoras de cultivo indoor y exterior gratis",
    template: "%s | Calculadoras Del Plata Seeds",
  },
  description:
    "Estimá tu cosecha seca en g/m², calculá riego y calendario semanal (Biobizz, Plagron, Canna y Advanced Nutrients), calibrá EC/pH y elegí entre +250 variedades.",
  alternates: { canonical: CANONICAL_URL },
  icons: {
    icon: [{ url: withBasePath("/icon.svg"), type: "image/svg+xml" }],
    apple: [{ url: withBasePath("/apple-touch-icon.png"), sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: CANONICAL_URL,
    siteName: "Del Plata Seeds",
    title: "Calculadoras de cultivo indoor y exterior gratis | Del Plata Seeds",
    description:
      "Calculá rendimiento seco realista, EC y pH por sustrato, calendario semanal de riego y fertilizantes y elegí tu variedad entre +250.",
    images: [{ url: ogImagePath, width: 1200, height: 630, alt: "Del Plata Seeds — Calculadoras de cultivo" }],
  },
  twitter: { card: "summary_large_image", images: [ogImagePath] },
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#0c0c0e" };

export default function CalculadoraLayout({ children }: { children: React.ReactNode }) {
  return <div className="tools-scope pb-28 lg:pb-0">{children}</div>;
}
