import { Roboto_Condensed } from "next/font/google";
import "./globals.css";

const robotoCondensed = Roboto_Condensed({
  variable: "--font-roboto-condensed",
  subsets: ["latin"],
  display: "swap",
});

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR" className={robotoCondensed.variable}>
      <body className="min-h-dvh bg-[#0c0c0e] font-sans antialiased">{children}</body>
    </html>
  );
}
