import { Header } from "@/features/tools/components/common/Header";
import { BottomNavMobile } from "@/features/tools/components/common/BottomNavMobile";
import { CopyProtection } from "@/features/tools/components/common/CopyProtection";
import { AuthGate } from "@/features/tools/components/common/AuthGate";

// El header/footer del sitio vienen del layout raíz; el Header de la suite queda
// como barra secundaria (sticky debajo del header del sitio).
export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[70vh] flex-col">
      <CopyProtection />
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <AuthGate>{children}</AuthGate>
      </main>
      <BottomNavMobile />
    </div>
  );
}
