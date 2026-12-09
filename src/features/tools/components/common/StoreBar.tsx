import { ArrowLeft } from 'lucide-react';
import { STORE_URL } from '@/features/tools/lib/site';
import { appendStoreUtm } from '@/features/tools/lib/utm';

/** Franja superior (no sticky) que devuelve a la tienda en delplataseeds.com. */
export const StoreBar: React.FC = () => (
  <div className="w-full border-b border-zinc-800/60 bg-[#05070B]">
    <div className="mx-auto flex h-8 max-w-7xl items-center px-3 sm:px-6 lg:px-8">
      <a
        href={appendStoreUtm(`${STORE_URL}/`, 'store_bar')}
        className="inline-flex min-h-[32px] items-center gap-1.5 font-sans text-xs font-semibold text-zinc-400 transition-colors hover:text-[#8DDC0B]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Volver a delplataseeds.com</span>
      </a>
    </div>
  </div>
);
