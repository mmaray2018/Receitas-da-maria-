import { useState } from 'react';
import { FIVE_ELEMENTS, PHILOSOPHY_PILLARS } from '../data/workshopData';

export function MethodSection() {
  const [selectedElementId, setSelectedElementId] = useState<string>('metal');
  const activeElement = FIVE_ELEMENTS.find((el) => el.id === selectedElementId) ?? FIVE_ELEMENTS[3];

  return (
    <section id="metodo" className="py-16 lg:py-24 bg-[#F9F8F6] border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Section Intro */}
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-stone-500 tracking-wide">
            Fundamentos Teóricos y Prácticos
          </p>
          <h2
            className="mt-2 font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#1E3524]"
            style={{ textWrap: 'balance' }}
          >
            Tres miradas complementarias para cocinar con criterio biológico
          </h2>
          <p className="mt-4 text-base text-stone-700 leading-relaxed max-w-[68ch]">
            A principios de diciembre nos encontramos en la recta final del otoño barcelonés y a las
            puertas del invierno. Unir estas tres escuelas permite transformar ingredientes cotidianos de
            proximidad en calor interno, digestión ligera y estabilidad emocional.
          </p>
        </div>

        {/* 3 Philosophical Pillars */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {PHILOSOPHY_PILLARS.map((pillar) => (
            <article
              key={pillar.id}
              className="bg-white border border-stone-200 rounded-xl p-6 lg:p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-stone-200">
                  <span className="font-mono text-sm font-medium text-[#9A6B2F] tabular-nums">
                    {pillar.index}.
                  </span>
                  <span className="text-xs text-stone-500 tabular-nums">{pillar.years}</span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-semibold text-[#1E3524]">
                  {pillar.author}
                </h3>
                <p className="mt-1 text-sm font-medium text-stone-600">{pillar.subtitle}</p>

                <p className="mt-4 text-sm text-stone-700 leading-relaxed">{pillar.coreIdea}</p>

                <div className="mt-6 space-y-3.5">
                  {pillar.keyPrinciples.map((item) => (
                    <div key={item.title} className="pt-3 border-t border-stone-100">
                      <h4 className="text-sm font-semibold text-stone-900">{item.title}</h4>
                      <p className="mt-1 text-sm text-stone-600 leading-relaxed">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-stone-200">
                <blockquote className="text-sm italic text-stone-700 leading-relaxed">
                  “{pillar.quote}”
                </blockquote>
                <p className="mt-3 text-xs text-stone-500">
                  En el menú: {pillar.workshopDishes}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Interactive 5 Elements Explorer */}
        <div className="mt-14 bg-white border border-stone-200 rounded-xl p-6 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-stone-200">
            <div>
              <p className="text-xs font-medium text-stone-500">
                Pedagogía de Montse Bradford · Ciclo Anual
              </p>
              <h3 className="mt-1.5 font-display text-2xl lg:text-3xl font-semibold text-[#1E3524]">
                Los Cinco Elementos en la Cocina Energética
              </h3>
              <p className="mt-2 text-sm text-stone-600 max-w-2xl">
                Selecciona cada movimiento para consultar su estación, órganos asociados, estado emocional
                y técnicas de cocción. El taller de diciembre trabaja la transición directa entre Metal
                y Agua con Tierra como eje estabilizador.
              </p>
            </div>

            {/* Interactive Segmented Element Selector */}
            <div
              role="tablist"
              aria-label="Selector de los cinco elementos"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F1EFEA] rounded-lg shrink-0"
            >
              {FIVE_ELEMENTS.map((el) => {
                const isActive = el.id === activeElement.id;
                return (
                  <button
                    key={el.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedElementId(el.id)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#233B29] ${
                      isActive
                        ? 'bg-[#233B29] text-white'
                        : 'text-stone-700 hover:text-stone-900 hover:bg-white/70'
                    }`}
                  >
                    <span className="font-mono tabular-nums mr-1.5">{el.number}</span>
                    {el.name.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          <div role="tabpanel" className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs text-stone-500">
                {activeElement.season} · {activeElement.energyDirection}
                {activeElement.isDecemberFocus ? ' · Activo en diciembre' : ''}
              </p>
              <h4 className="mt-2 font-display text-2xl font-semibold text-[#1E3524]">
                Elemento {activeElement.name}
              </h4>

              <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-stone-200 text-sm">
                <div>
                  <dt className="text-xs text-stone-500">Órganos</dt>
                  <dd className="mt-1 font-medium text-stone-900">{activeElement.organs}</dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">Sabor y Color</dt>
                  <dd className="mt-1 font-medium text-stone-900">
                    {activeElement.flavor} · {activeElement.colorName}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-5 bg-[#F9F8F6] rounded-lg border border-stone-200">
                <p className="text-xs font-semibold text-[#1E3524]">Estado Emocional</p>
                <p className="mt-2.5 text-sm text-stone-700 leading-relaxed">
                  <strong className="font-medium text-stone-900">En equilibrio:</strong>{' '}
                  {activeElement.balancedEmotion}
                </p>
                <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                  <strong className="font-medium text-stone-900">En bloqueo:</strong>{' '}
                  {activeElement.blockedEmotion}
                </p>
              </div>

              <div className="p-5 bg-[#F9F8F6] rounded-lg border border-stone-200">
                <p className="text-xs font-semibold text-[#1E3524]">Despensa y Cocción</p>
                <p className="mt-2.5 text-sm text-stone-700 leading-relaxed">
                  <strong className="font-medium text-stone-900">Alimentos:</strong>{' '}
                  {activeElement.foods}
                </p>
                <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                  <strong className="font-medium text-stone-900">Cocciones:</strong>{' '}
                  {activeElement.cookingMethods}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
