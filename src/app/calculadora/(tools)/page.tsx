import React from 'react';
import {
  Calculator,
  FlaskConical,
  Droplets,
  Compass,
  ArrowRight,
  ShieldCheck,
  Bookmark,
  CheckCircle2,
  Sprout,
  ChevronRight,
  ChevronDown,
  HelpCircle,
  Layers,
} from 'lucide-react';
import { ProtectedLink } from '@/features/tools/components/common/ProtectedLink';
import { withBasePath } from '@/features/tools/lib/base-path';

const CANONICAL_URL = 'https://delplataseeds.com/calculadora';

const FAQS = [
  {
    question: '¿Las calculadoras de cultivo de Del Plata Seeds son gratuitas?',
    answer:
      'Sí. Las cuatro calculadoras (Rendimiento, EC y pH, Riego y Nutrientes, y Selector de Genéticas) son 100% gratuitas. Solo necesitás iniciar sesión con tu cuenta de Google para abrir las herramientas y guardar hasta 20 simulaciones en tu historial personal.',
  },
  {
    question: '¿Cómo estima el rendimiento seco en cultivo indoor y exterior?',
    answer:
      'Calcula gramos secos totales, por m², por planta y por watt (g/W) considerando el área de cultivo, tipo y potencia de iluminación (LED, HPS o CMH), volumen de maceta, sustrato, control ambiental y técnicas de entrenamiento (LST, SCROG, poda apical). Aplica un techo biológico realista de 800 g/m² para evitar cifras infladas.',
  },
  {
    question: '¿Qué marcas de fertilizantes incluye la calculadora de riego y nutrientes?',
    answer:
      'Incluye tablas semanales completas de 12 semanas para Biobizz, Plagron, Canna, Advanced Nutrients y una línea genérica. Permite exportar el plan completo, imprimir o generar archivo PDF y agendar el calendario (.ics) en tu celular.',
  },
  {
    question: '¿Qué es la Dosis de Seguridad al 65% y cuándo conviene usarla?',
    answer:
      'Es una reducción preventiva al 65% sobre la dosis máxima sugerida por cada fabricante de fertilizantes. Ayuda a prevenir sobrefertilización, quemaduras por exceso de sales y bloqueos en raíces, y puede activarse o desactivarse en cualquier momento desde el Modo Avanzado.',
  },
  {
    question: '¿Sirve para cultivo en tierra, fibra de coco e hidroponía (DWC)?',
    answer:
      'Sí. Tanto la calculadora de EC y pH (con lectura en mS/cm, ppm 500 y ppm 700, y ajuste automático de -20% EC para autoflorecientes) como la de riego y nutrientes adaptan volúmenes, frecuencia, rangos objetivo y pauta de drenaje para tierra, fibra de coco e hidroponía continua 24/7.',
  },
  {
    question: '¿Qué puedo filtrar en el Selector de Genéticas?',
    answer:
      'Podés comparar +250 variedades feminizadas y autoflorecientes según tu objetivo de cultivo, efecto buscado, niveles de THC y CBD, perfil de terpenos, aromas, altura disponible y semanas de floración, y enviar tu variedad elegida directo a la calculadora de rendimiento.',
  },
] as const;

export default function DashboardPage() {
  const tools = [
    {
      step: '01',
      title: 'Calculadora de Rendimiento',
      subtitle: 'Estimá la producción de tu cultivo',
      description:
        'Calculá cuántos gramos secos podés obtener en total, por m², por planta y por watt según tu espacio indoor (LED, HPS, CMH) o exterior, macetas y entrenamiento.',
      href: '/calculadora/rendimiento',
      icon: Calculator,
      badge: 'Cosecha estimada',
      badgeColor: 'border-[#8DDC0B]/40 text-[#8DDC0B] bg-[#8DDC0B]/10',
      actionLabel: 'Abrir calculadora',
    },
    {
      step: '02',
      title: 'Calculadora de EC y pH',
      subtitle: 'Controlá el agua y la solución nutritiva',
      description:
        'Consultá rangos óptimos de EC (mS/cm, ppm 500 y ppm 700) y pH por etapa y sustrato, con ajuste -20% EC en autoflorecientes, análisis de agua dura y guía gradual de pH.',
      href: '/calculadora/ec-ph',
      icon: FlaskConical,
      badge: 'Agua y nutrientes',
      badgeColor: 'border-pink-500/40 text-pink-300 bg-pink-500/10',
      actionLabel: 'Abrir calculadora',
    },
    {
      step: '03',
      title: 'Calculadora de Riego y Nutrientes',
      subtitle: 'Organizá cuánto y cada cuánto regar',
      description:
        'Calculá litros por planta, frecuencia según clima y sustrato, y obtené un calendario semanal completo con Biobizz, Plagron, Canna, Advanced Nutrients y Dosis de Seguridad al 65%.',
      href: '/calculadora/riego-nutrientes',
      icon: Droplets,
      badge: 'Plan de riego',
      badgeColor: 'border-sky-500/40 text-sky-300 bg-sky-500/10',
      actionLabel: 'Abrir calculadora',
    },
    {
      step: '04',
      title: 'Selector de Genéticas',
      subtitle: 'Encontrá la variedad ideal para vos',
      description:
        'Compará +250 variedades feminizadas y autoflorecientes según efecto, THC, CBD, perfil de terpenos, aromas y espacio disponible, y enviá tu elegida directo al cálculo de rendimiento.',
      href: '/calculadora/selector-genetica',
      icon: Compass,
      badge: '+250 variedades',
      badgeColor: 'border-purple-500/40 text-purple-300 bg-purple-500/10',
      actionLabel: 'Abrir selector',
    },
  ];

  const methodologyHighlights = [
    {
      title: 'Techo biológico de 800 g/m²',
      text: 'Proyecciones realistas para cultivo indoor y exterior ajustadas por iluminación, densidad de plantas, maceta y control climático.',
    },
    {
      title: 'EC/pH por sustrato y autoflorecientes',
      text: 'Rangos diferenciados para tierra, fibra de coco e hidroponía en mS/cm o ppm, con recorte automático de -20% de EC para autoflorecientes.',
    },
    {
      title: 'Calendario semanal con Dosis de Seguridad (65%)',
      text: '12 semanas correlativas con Biobizz, Plagron, Canna, Advanced Nutrients y línea genérica, exportables a .ics, PDF y texto completo.',
    },
    {
      title: 'Catálogo de +250 variedades',
      text: 'Recomendador por efectos, cannabinoides (THC/CBD), terpenos, altura y ciclo para cruzar genética con tu espacio real.',
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://delplataseeds.com/#organization',
        name: 'Del Plata Seeds',
        url: 'https://delplataseeds.com/',
        logo: `https://delplataseeds.com${withBasePath('/apple-touch-icon.png')}`,
      },
      {
        '@type': 'WebApplication',
        '@id': `${CANONICAL_URL}#webapp`,
        name: 'Calculadoras de Cultivo Indoor y Exterior — Del Plata Seeds',
        url: CANONICAL_URL,
        inLanguage: 'es-AR',
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Web, iOS, Android',
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'ARS',
        },
        description:
          'Suite gratuita de calculadoras agronómicas para planificar cultivo indoor y exterior: rendimiento seco (techo 800 g/m²), EC y pH por sustrato, calendario semanal de riego y fertilizantes con Dosis de Seguridad al 65% y selector entre +250 variedades.',
        featureList: [
          'Calculadora de rendimiento indoor y exterior con techo biológico realista de 800 g/m²',
          'Calculadora de EC (mS/cm, ppm 500 y ppm 700) y pH para tierra, coco e hidroponía con ajuste -20% EC en autoflorecientes',
          'Calculadora de riego y calendario semanal de 12 semanas para Biobizz, Plagron, Canna y Advanced Nutrients con Dosis de Seguridad al 65%',
          'Selector de genéticas sobre +250 variedades feminizadas y autoflorecientes por terpenos, THC/CBD y espacio',
        ],
        creator: { '@id': 'https://delplataseeds.com/#organization' },
        publisher: { '@id': 'https://delplataseeds.com/#organization' },
      },
      {
        '@type': 'ItemList',
        '@id': `${CANONICAL_URL}#tools`,
        name: 'Herramientas de cultivo de Del Plata Seeds',
        numberOfItems: tools.length,
        itemListElement: tools.map((tool, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: tool.title,
          description: tool.description,
          url: CANONICAL_URL,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${CANONICAL_URL}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Del Plata Seeds',
            item: 'https://delplataseeds.com/',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Calculadoras de Cultivo',
            item: CANONICAL_URL,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${CANONICAL_URL}#faq`,
        mainEntity: FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="space-y-6 sm:space-y-8 py-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb semántico visible */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-sans text-zinc-400">
        <a
          href="https://delplataseeds.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-[#8DDC0B] transition-colors"
        >
          Del Plata Seeds
        </a>
        <ChevronRight className="w-3.5 h-3.5 text-zinc-600 shrink-0" aria-hidden="true" />
        <span className="text-zinc-200 font-semibold" aria-current="page">
          Calculadoras de Cultivo
        </span>
      </nav>

      {/* Hero compacto y orientado a intención real */}
      <section
        aria-labelledby="hero-title"
        className="rounded-2xl border border-zinc-800/80 bg-gradient-to-b from-[#0D121D] to-[#0C0C0E] p-5 sm:p-8 relative overflow-hidden shadow-2xl"
      >
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#8DDC0B]/5 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />

        <div className="max-w-3xl space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-sans font-semibold bg-[#8DDC0B]/10 text-[#8DDC0B] border border-[#8DDC0B]/30">
            <Sprout className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Del Plata Seeds · Acceso 100% Gratuito</span>
          </div>

          <h1
            id="hero-title"
            className="text-2xl sm:text-4xl font-black tracking-tight text-white font-sans leading-tight"
          >
            Calculadoras gratuitas para planificar tu cultivo indoor y exterior
          </h1>

          <p className="text-sm sm:text-base text-zinc-300 font-sans leading-relaxed max-w-2xl">
            Estimá tu cosecha seca en g/m², armá tu calendario semanal de riego y fertilizantes (Biobizz, Plagron, Canna y Advanced Nutrients), calibrá EC y pH en tierra, coco o hidroponía y elegí entre +250 variedades desde tu celular.
          </p>
        </div>
      </section>

      {/* Grid de 4 Herramientas */}
      <section aria-labelledby="tools-section-heading" className="space-y-3">
        <h2 id="tools-section-heading" className="sr-only">
          Suite de 4 herramientas agronómicas
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <article key={tool.title} className="h-full">
                <ProtectedLink
                  href={tool.href}
                  className="group block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8DDC0B] rounded-xl"
                >
                  <div className="h-full rounded-xl border border-zinc-800/80 bg-[#0D121D] p-5 sm:p-6 transition-all duration-200 hover:border-[#8DDC0B]/60 hover:bg-[#101726] active:scale-[0.99] flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl bg-[#080C14] border border-zinc-800 flex items-center justify-center text-[#8DDC0B] shrink-0">
                            <Icon className="w-5 h-5" aria-hidden="true" />
                          </div>
                          <div>
                            <span className="text-xs font-mono font-bold text-zinc-400 block">
                              Herramienta {tool.step}
                            </span>
                            <h3 className="text-base sm:text-lg font-extrabold text-white group-hover:text-[#8DDC0B] transition-colors leading-snug">
                              {tool.title}
                            </h3>
                          </div>
                        </div>

                        <span
                          className={`text-xs font-sans font-semibold px-2.5 py-1 rounded-lg border shrink-0 ${tool.badgeColor}`}
                        >
                          {tool.badge}
                        </span>
                      </div>

                      <p className="text-sm text-zinc-300 font-sans leading-relaxed">
                        {tool.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-zinc-800/60 flex items-center justify-between text-sm font-sans font-bold text-[#8DDC0B]">
                      <span>{tool.actionLabel}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                    </div>
                  </div>
                </ProtectedLink>
              </article>
            );
          })}
        </div>
      </section>

      {/* Historial & Sincronización Banner */}
      <section
        aria-labelledby="history-banner-heading"
        className="p-5 rounded-xl bg-[#0D121D] border border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#080C14] border border-zinc-800 flex items-center justify-center text-[#8DDC0B] shrink-0">
            <Bookmark className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="history-banner-heading" className="text-sm sm:text-base font-bold text-white font-sans">
              Historiales Guardados en la Nube
            </h2>
            <p className="text-sm text-zinc-300 font-sans mt-0.5 leading-relaxed">
              Guardá hasta 20 simulaciones de rendimiento, EC/pH o riego para comparar ciclos o volver a cargarlas con un toque.
            </p>
          </div>
        </div>

        <ProtectedLink
          href="/calculadora/historial"
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#080C14] hover:bg-zinc-800 border border-zinc-700 text-white text-sm font-sans font-bold rounded-xl transition-all shrink-0"
        >
          <span>Ver historial</span>
          <ArrowRight className="w-4 h-4 text-[#8DDC0B]" aria-hidden="true" />
        </ProtectedLink>
      </section>

      {/* Metodología y alcance (bloque conciso SEO + GEO) */}
      <section
        aria-labelledby="methodology-heading"
        className="rounded-xl bg-[#0D121D] border border-zinc-800/80 p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#080C14] border border-zinc-800 flex items-center justify-center text-[#8DDC0B] shrink-0">
            <Layers className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h2 id="methodology-heading" className="text-base sm:text-lg font-extrabold text-white font-sans">
              Qué podés calcular y con qué criterio agronómico
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 font-sans mt-0.5 leading-relaxed">
              Todas las herramientas están calibradas para condiciones reales de cultivo doméstico y avanzado en Argentina y Latinoamérica.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {methodologyHighlights.map((item) => (
            <div
              key={item.title}
              className="rounded-xl bg-[#080C14] border border-zinc-800/80 p-4 space-y-1.5"
            >
              <h3 className="text-sm font-bold text-white font-sans">{item.title}</h3>
              <p className="text-xs sm:text-sm text-zinc-300 font-sans leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Preguntas Frecuentes (acordeón SSR nativo sin JS extra) */}
      <section
        aria-labelledby="faq-heading"
        className="rounded-xl bg-[#0D121D] border border-zinc-800/80 p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#080C14] border border-zinc-800 flex items-center justify-center text-[#8DDC0B] shrink-0">
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h2 id="faq-heading" className="text-base sm:text-lg font-extrabold text-white font-sans">
              Preguntas frecuentes sobre las calculadoras
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 font-sans mt-0.5">
              Respuestas rápidas sobre acceso gratuito, dosis de fertilizantes, sustratos y variedades.
            </p>
          </div>
        </div>

        <div className="divide-y divide-zinc-800/70 rounded-xl border border-zinc-800/80 bg-[#080C14] overflow-hidden">
          {FAQS.map((faq) => (
            <details key={faq.question} className="group">
              <summary className="list-none cursor-pointer p-4 flex items-center justify-between gap-3 text-sm font-bold text-white font-sans hover:bg-[#0D121D]/60 transition-colors min-h-[48px]">
                <span>{faq.question}</span>
                <ChevronDown
                  className="w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-200 group-open:rotate-180 group-open:text-[#8DDC0B]"
                  aria-hidden="true"
                />
              </summary>
              <div className="px-4 pb-4 pt-0.5 text-xs sm:text-sm text-zinc-300 font-sans leading-relaxed">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Trust & Transparency Banner */}
      <section
        aria-labelledby="trust-banner-heading"
        className="p-4 sm:p-5 rounded-xl bg-[#080C14] border border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm font-sans"
      >
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-[#8DDC0B] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 id="trust-banner-heading" className="font-bold text-white block text-sm sm:text-base">
              Cálculos realistas sin números inflados
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mt-0.5">
              Aplicamos techos biológicos de 800 g/m², ajuste realista sobre bancos y corrección de sales en tiempo real.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-300 shrink-0">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#8DDC0B]" aria-hidden="true" /> Techo realista
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-pink-400" aria-hidden="true" /> Dosis de Seguridad al 65%
          </span>
        </div>
      </section>
    </div>
  );
}
