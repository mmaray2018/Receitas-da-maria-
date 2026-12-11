import { useEffect, useState } from 'react';
import { ArrowDownRight, Leaf } from 'lucide-react';
import { HeroCmsConfig } from '../services/siteService';

interface HeroSectionProps {
  heroConfig: HeroCmsConfig;
}

export function HeroSection({ heroConfig }: HeroSectionProps) {
  const [posterError, setPosterError] = useState(false);

  useEffect(() => {
    setPosterError(false);
  }, [heroConfig.posterPath]);

  return (
    <section id="inicio" className="bg-[#F9F8F6]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-10 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left column: Value proposition & primary action */}
          <div className="lg:col-span-7 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs sm:text-sm text-stone-600 tracking-wide mb-5">
                {heroConfig.eyebrow}
              </p>

              <h1
                className="font-display font-semibold tracking-tight text-[#1E3524] leading-[1.08] max-w-2xl"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.75rem)', textWrap: 'balance' }}
              >
                {heroConfig.title}
              </h1>

              <p className="mt-5 text-lg sm:text-xl text-[#4C574E] font-medium max-w-xl">
                {heroConfig.subtitle}
              </p>

              <p className="mt-5 text-base text-stone-700 leading-relaxed max-w-[65ch]">
                Formación práctica, talleres vivenciales y asesoría culinaria dirigida por{' '}
                <strong className="font-semibold text-stone-900">{heroConfig.facilitator}</strong>.{' '}
                {heroConfig.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <a
                  href="#reserva"
                  className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#233B29]"
                >
                  {heroConfig.primaryCtaLabel}
                </a>

                <a
                  href="#recetario"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1E3524] hover:underline underline-offset-4 whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  <span>{heroConfig.secondaryCtaLabel}</span>
                  <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-stone-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-stone-700">
              <div>
                <p className="text-xs text-stone-500 mb-1">Próxima convocatoria presencial</p>
                <p className="font-medium text-stone-900">
                  {heroConfig.date} · {heroConfig.time}
                </p>
              </div>
              <div>
                <p className="text-xs text-stone-500 mb-1">Ubicación</p>
                <p className="font-medium text-stone-900">
                  {heroConfig.venue} — {heroConfig.address}
                </p>
              </div>
            </div>
          </div>

          {/* Right column: Official Workshop Poster */}
          <div className="lg:col-span-5 flex">
            <div className="w-full rounded-xl overflow-hidden border border-stone-200 bg-[#F1EFEA] flex items-center justify-center">
              {!posterError && heroConfig.posterPath ? (
                <img
                  src={heroConfig.posterPath}
                  alt={`Cartel oficial de ${heroConfig.title} en ${heroConfig.venue}`}
                  referrerPolicy="no-referrer"
                  onError={() => setPosterError(true)}
                  className="w-full h-full max-h-[560px] lg:max-h-none object-cover object-top"
                />
              ) : (
                <div className="p-10 text-center flex flex-col items-center justify-center gap-3 min-h-[380px]">
                  <Leaf className="w-8 h-8 text-[#233B29]" aria-hidden="true" />
                  <p className="font-display text-xl font-semibold text-[#1E3524]">
                    {heroConfig.title}
                  </p>
                  <p className="text-sm text-stone-600 max-w-xs">
                    {heroConfig.date} · {heroConfig.venue}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-column summary strip */}
      <div className="border-y border-stone-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {heroConfig.kpis.map((kpi, idx) => (
            <div key={`${idx}-${kpi.value}`}>
              <p className="font-mono text-2xl font-medium text-[#1E3524] tabular-nums">
                {kpi.value}
              </p>
              <p className="mt-1 text-sm text-stone-600">{kpi.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
