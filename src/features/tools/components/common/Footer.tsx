import React from 'react';
import { Sprout, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-zinc-800/80 bg-[#0C0C0E] py-8 text-xs text-zinc-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Brand & Version */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800/50">
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="w-6 h-6 rounded-md bg-[#8DDC0B]/20 border border-[#8DDC0B]/40 flex items-center justify-center text-[#8DDC0B]">
              <Sprout className="w-3.5 h-3.5" />
            </div>
            <span className="font-extrabold tracking-wide text-sm text-white">
              DEL PLATA SEEDS
            </span>
            <span className="text-xs font-sans px-2 py-0.5 rounded bg-[#8DDC0B]/15 text-[#8DDC0B] border border-[#8DDC0B]/30 font-semibold">
              Suite v4.2
            </span>
          </div>
        </div>

        {/* Legal Disclaimer */}
        <p className="text-xs font-sans leading-relaxed text-zinc-400">
          <strong className="text-zinc-300">Aviso de referencia agronómica:</strong> Las estimaciones de rendimiento, curvas de EC/pH y recomendaciones de riego son orientativas y se basan en modelos de cultivo en ambientes controlados. El clima local, la calidad del agua y el manejo diario pueden modificar los resultados reales.
        </p>

        {/* Bottom copyright line */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-400 font-sans pt-1">
          <p>© {new Date().getFullYear()} Del Plata Seeds. Todos los derechos reservados.</p>
          <a
            href="https://delplataseeds.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#8DDC0B] hover:text-[#9BE822] font-semibold transition-colors hover:underline"
          >
            <span>Ir a la tienda delplataseeds.com</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>
      </div>
    </footer>
  );
};
