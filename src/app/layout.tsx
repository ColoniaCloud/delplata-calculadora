import type { Metadata, Viewport } from "next";
import { Roboto_Condensed } from "next/font/google";
import { SITE_URL } from "@/features/tools/lib/site";
import "@/features/tools/tools.css";
import "./globals.css";

const robotoCondensed = Roboto_Condensed({
  variable: "--font-roboto-condensed",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Calculadoras de cultivo indoor y exterior gratis",
    template: "%s | Calculadoras Del Plata Seeds",
  },
  description:
    "Estimá tu cosecha seca en g/m², calculá riego y calendario semanal (Biobizz, Plagron, Canna y Advanced Nutrients), calibrá EC/pH y elegí entre +250 variedades.",
  alternates: { canonical: "/" },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: "/",
    siteName: "Del Plata Seeds",
    title: "Calculadoras de cultivo indoor y exterior gratis | Del Plata Seeds",
    description:
      "Calculá rendimiento seco realista, EC y pH por sustrato, calendario semanal de riego y fertilizantes y elegí tu variedad entre +250.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Del Plata Seeds — Calculadoras de cultivo" }],
  },
  twitter: { card: "summary_large_image", images: ["/og-image.png"] },
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#0c0c0e" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR" className={robotoCondensed.variable}>
      {/* tools-scope en <body>: así los portales de Radix (tooltips, modales) también heredan los tokens. */}
      <body className="tools-scope min-h-dvh pb-28 font-sans antialiased lg:pb-0">{children}</body>
    </html>
  );
}
