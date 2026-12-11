import { Check, ExternalLink, FileDown } from 'lucide-react';
import {
  CommercialOffer,
  OFFICIAL_DOCUMENTS,
  SCHEDULE_BLOCKS,
} from '../data/workshopData';

interface ScheduleAndResourcesSectionProps {
  offers: CommercialOffer[];
  onSelectOffer: (offerId: string) => void;
}

export function ScheduleAndResourcesSection({
  offers,
  onSelectOffer,
}: ScheduleAndResourcesSectionProps) {
  const handleSelect = (offer: CommercialOffer) => {
    onSelectOffer(offer.id);
    const el = document.getElementById('reserva');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="cronograma" className="py-16 lg:py-24 bg-white border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-16 lg:space-y-20">
        {/* Commercial Offerings & Pricing (#tarifas) */}
        <div id="tarifas" className="scroll-mt-24">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-stone-500">
              Inscripciones, Asesorías y Productos Digitales
            </p>
            <h2
              className="mt-2 font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#1E3524]"
              style={{ textWrap: 'balance' }}
            >
              Modalidades y Tarifas Directas
            </h2>
            <p className="mt-3 text-base text-stone-700 leading-relaxed">
              Elige entre asistir al taller presencial en Barcelona, reservar una asesoría privada,
              regalar una experiencia gastronómica o adquirir el pack digital completo para cocinar
              desde cualquier ciudad.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {offers.map((offer) => (
              <article
                key={offer.id}
                className="bg-[#F9F8F6] border border-stone-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-stone-200">
                    <span className="font-mono text-xs font-medium text-[#9A6B2F] tabular-nums">
                      {offer.index}.
                    </span>
                    <span className="font-mono text-2xl font-semibold text-[#1E3524] tabular-nums">
                      {offer.priceEur} €
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-semibold text-[#1E3524] leading-snug">
                    {offer.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-stone-500">{offer.unitLabel}</p>

                  <p className="mt-3.5 text-sm text-stone-700 leading-relaxed">{offer.summary}</p>

                  <ul className="mt-5 space-y-2 text-xs text-stone-700">
                    {offer.includes.map((item, idx) => (
                      <li key={`${idx}-${item}`} className="flex items-start gap-2 leading-snug">
                        <Check className="w-3.5 h-3.5 text-[#233B29] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelect(offer)}
                  className="mt-6 w-full px-4 py-2.5 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg transition-colors duration-150 min-h-[42px]"
                >
                  {offer.ctaLabel}
                </button>
              </article>
            ))}
          </div>
        </div>

        {/* Schedule + Official PDFs */}
        <div className="pt-14 border-t border-stone-200 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Cronograma */}
          <div className="lg:col-span-6">
            <p className="text-xs font-medium text-stone-500">
              Sábado, 5 de diciembre de 2026 · 5 horas vivenciales
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1E3524]">
              Cronograma de la Jornada
            </h2>
            <p className="mt-3 text-sm text-stone-700 leading-relaxed max-w-xl">
              Organización práctica en 5 estaciones simultáneas para completar las 15 recetas y
              compartir una comida consciente siguiendo el orden trofológico.
            </p>

            <div className="mt-8 bg-[#F9F8F6] border border-stone-200 rounded-xl divide-y divide-stone-200">
              {SCHEDULE_BLOCKS.map((block) => (
                <div key={block.time} className="p-5 sm:px-6 flex flex-col sm:flex-row gap-3 sm:gap-6">
                  <div className="sm:w-36 shrink-0">
                    <span className="font-mono text-xs font-medium text-[#9A6B2F] tabular-nums">
                      {block.time}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-sans text-base font-semibold text-[#1E3524]">
                      {block.title}
                    </h3>
                    <p className="mt-1 text-sm text-stone-600 leading-relaxed">{block.summary}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Official Downloadable Documents */}
          <div id="dossier" className="lg:col-span-6 scroll-mt-24">
            <p className="text-xs font-medium text-stone-500">
              Material Oficial del Taller · Acceso Directo
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1E3524]">
              Dossier y Guías Descargables
            </h2>
            <p className="mt-3 text-sm text-stone-700 leading-relaxed max-w-xl">
              Consulta el material editorial del taller: fundamentos teóricos, hoja de ruta de
              cocina, lista de compra unificada y carteles de mesa.
            </p>

            <div className="mt-8 bg-[#F9F8F6] border border-stone-200 rounded-xl divide-y divide-stone-200">
              {OFFICIAL_DOCUMENTS.map((doc) => (
                <div
                  key={doc.href}
                  className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-mono text-stone-500 tabular-nums">{doc.pages}</p>
                    <h3 className="mt-1 font-sans text-base font-semibold text-[#1E3524]">
                      {doc.title}
                    </h3>
                    <p className="mt-1 text-sm text-stone-600 leading-snug">{doc.subtitle}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={doc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-800 bg-white hover:bg-stone-200/70 border border-stone-300 rounded-lg transition-colors whitespace-nowrap min-h-[40px]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Abrir</span>
                    </a>
                    <a
                      href={doc.href}
                      download
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg transition-colors whitespace-nowrap min-h-[40px]"
                    >
                      <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Descargar</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
