import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, Utensils, X } from 'lucide-react';
import { Recipe, WORKING_GROUPS } from '../data/workshopData';

const COURSES: Array<'Todos' | Recipe['course']> = [
  'Todos',
  'Entrante',
  'Primero',
  'Segundo',
  'Postre',
];

function RecipeImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div
        className={`bg-[#F1EFEA] flex flex-col items-center justify-center gap-2 text-stone-500 p-4 ${className ?? ''}`}
      >
        <Utensils className="w-6 h-6 text-[#233B29]" aria-hidden="true" />
        <span className="text-xs text-center">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

interface RecipeBookSectionProps {
  recipes: Recipe[];
}

export function RecipeBookSection({ recipes }: RecipeBookSectionProps) {
  const [selectedGroup, setSelectedGroup] = useState<number>(0);
  const [selectedCourse, setSelectedCourse] = useState<'Todos' | Recipe['course']>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRecipe, setActiveRecipe] = useState<Recipe | null>(null);

  const featuredDishes = recipes.filter((r) => Boolean(r.image));
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredRecipes = recipes.filter((recipe) => {
    const matchesGroup = selectedGroup === 0 || recipe.groupId === selectedGroup;
    const matchesCourse = selectedCourse === 'Todos' || recipe.course === selectedCourse;
    const matchesSearch =
      normalizedQuery === '' ||
      recipe.title.toLowerCase().includes(normalizedQuery) ||
      recipe.authorBase.toLowerCase().includes(normalizedQuery) ||
      recipe.ingredients.some((ing) => ing.toLowerCase().includes(normalizedQuery));
    return matchesGroup && matchesCourse && matchesSearch;
  });

  useEffect(() => {
    if (!activeRecipe) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveRecipe(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeRecipe]);

  const activeIndex = activeRecipe ? recipes.findIndex((r) => r.id === activeRecipe.id) : -1;

  const navigateRecipe = (direction: -1 | 1) => {
    if (activeIndex === -1 || recipes.length === 0) return;
    const nextIndex = (activeIndex + direction + recipes.length) % recipes.length;
    setActiveRecipe(recipes[nextIndex]);
  };

  return (
    <section id="recetario" className="py-16 lg:py-24 bg-white border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Vivid Culinary Gallery Strip */}
        {featuredDishes.length > 0 && (
          <div className="pb-14 mb-14 border-b border-stone-200">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-stone-500">
                Cocina de Temporada en Color · Fotografía Culinaria
              </p>
              <h2
                className="mt-2 font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#1E3524]"
                style={{ textWrap: 'balance' }}
              >
                Platos vivos elaborados con ingredientes ecológicos de estación
              </h2>
              <p className="mt-3 text-base text-stone-700 leading-relaxed">
                Cada color responde a un movimiento energético de los Cinco Elementos: el verde
                ascendente de las hojas al vapor, el naranja dulce de la cocción nishime, el rubí
                depurativo de la lombarda y la granada. Pulsa cualquier plato para abrir su ficha.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredDishes.map((dish) => (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => setActiveRecipe(dish)}
                  className="group text-left bg-[#F9F8F6] border border-stone-200 hover:border-[#233B29] rounded-xl overflow-hidden transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#233B29]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F1EFEA]">
                    {dish.image && (
                      <RecipeImage
                        src={dish.image}
                        alt={dish.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                      />
                    )}
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-mono text-stone-500 tabular-nums">
                      Plato {String(dish.id).padStart(2, '0')} · {dish.course}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-semibold text-[#1E3524] leading-snug">
                      {dish.title}
                    </h3>
                    {dish.colorNote && (
                      <p className="mt-1.5 text-xs text-[#9A6B2F] font-medium">{dish.colorNote}</p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Full Recipe Directory Header & Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-stone-500">
              Menú Completo · 5 Grupos de Trabajo · 20 Degustaciones
            </p>
            <h2
              className="mt-2 font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#1E3524]"
              style={{ textWrap: 'balance' }}
            >
              Recetario Oficial de las {recipes.length} Elaboraciones
            </h2>
            <p className="mt-3 text-base text-stone-700 leading-relaxed">
              Consulta cada plato organizado por estación de cocina y orden trofológico, con sus
              proporciones exactas para 20 personas y su fundamento energético.
            </p>
          </div>

          <div className="w-full lg:w-80">
            <label htmlFor="recipe-search" className="sr-only">
              Buscar receta o ingrediente
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="recipe-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar ingrediente, plato o autor..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg text-stone-900 placeholder:text-stone-500 focus:outline-none focus:border-[#233B29]"
              />
            </div>
          </div>
        </div>

        {/* Interactive Filters */}
        <div className="mt-8 pt-6 border-t border-stone-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filtrar por grupo de cocina"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedGroup === 0}
              onClick={() => setSelectedGroup(0)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px] ${
                selectedGroup === 0
                  ? 'bg-[#233B29] text-white'
                  : 'bg-[#F9F8F6] text-stone-700 hover:bg-stone-200/70'
              }`}
            >
              Todos los grupos ({recipes.length})
            </button>
            {WORKING_GROUPS.map((group) => (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={selectedGroup === group.id}
                onClick={() => setSelectedGroup(group.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px] ${
                  selectedGroup === group.id
                    ? 'bg-[#233B29] text-white'
                    : 'bg-[#F9F8F6] text-stone-700 hover:bg-stone-200/70'
                }`}
              >
                Grupo {group.id}
              </button>
            ))}
          </div>

          <div
            role="tablist"
            aria-label="Filtrar por tiempo del menú"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#F1EFEA] rounded-lg self-start"
          >
            {COURSES.map((course) => (
              <button
                key={course}
                type="button"
                role="tab"
                aria-selected={selectedCourse === course}
                onClick={() => setSelectedCourse(course)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[36px] ${
                  selectedCourse === course
                    ? 'bg-white text-[#1E3524] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {course}
              </button>
            ))}
          </div>
        </div>

        {selectedGroup !== 0 && (
          <div className="mt-5 py-3 px-4 bg-[#F9F8F6] border border-stone-200 rounded-lg text-sm text-stone-700">
            <strong className="font-semibold text-[#1E3524]">
              {WORKING_GROUPS.find((g) => g.id === selectedGroup)?.name}:
            </strong>{' '}
            {WORKING_GROUPS.find((g) => g.id === selectedGroup)?.subtitle}
          </div>
        )}

        {/* Recipe Cards Grid */}
        {filteredRecipes.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecipes.map((recipe) => (
              <article
                key={recipe.id}
                className="bg-[#F9F8F6] border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-stone-300 transition-colors duration-150"
              >
                <div>
                  {recipe.image && (
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#F1EFEA] border-b border-stone-200">
                      <RecipeImage
                        src={recipe.image}
                        alt={recipe.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="p-6">
                    <p className="text-xs text-stone-500 font-mono tabular-nums">
                      Plato {String(recipe.id).padStart(2, '0')} · {recipe.course} · Grupo{' '}
                      {recipe.groupId}
                    </p>

                    <h3 className="mt-2.5 font-display text-xl font-semibold text-[#1E3524] leading-snug">
                      {recipe.title}
                    </h3>

                    <p className="mt-1.5 text-xs font-medium text-[#9A6B2F]">{recipe.authorBase}</p>

                    <p className="mt-3.5 text-sm text-stone-700 leading-relaxed line-clamp-3">
                      {recipe.energeticEffect}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-4 border-t border-stone-200 flex items-center justify-between gap-4">
                  <span className="text-xs text-stone-500 tabular-nums">
                    {recipe.ingredients.length} ingredientes · {recipe.steps.length} pasos
                  </span>

                  <button
                    type="button"
                    onClick={() => setActiveRecipe(recipe)}
                    className="px-3.5 py-2 text-xs font-semibold text-[#1E3524] bg-white border border-stone-300 hover:border-[#233B29] hover:bg-[#233B29] hover:text-white rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px]"
                  >
                    Ver receta
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10 py-14 px-6 text-center bg-[#F9F8F6] border border-stone-200 rounded-xl">
            <p className="text-base font-medium text-stone-800">
              No hay elaboraciones que coincidan con los filtros actuales.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedGroup(0);
                setSelectedCourse('Todos');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#233B29] rounded-lg min-h-[40px]"
            >
              Restablecer filtros
            </button>
          </div>
        )}
      </div>

      {/* Recipe Detail Modal */}
      {activeRecipe && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="recipe-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-950/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveRecipe(null);
          }}
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-stone-200 rounded-xl p-6 sm:p-8 shadow-xl">
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-stone-200">
              <div>
                <p className="text-xs font-mono text-stone-500 tabular-nums">
                  Plato {String(activeRecipe.id).padStart(2, '0')} · {activeRecipe.course} · Grupo{' '}
                  {activeRecipe.groupId} ({activeRecipe.groupName})
                </p>
                <h3
                  id="recipe-modal-title"
                  className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#1E3524] leading-tight"
                >
                  {activeRecipe.title}
                </h3>
                <p className="mt-1.5 text-sm font-medium text-[#9A6B2F]">
                  Inspiración: {activeRecipe.authorBase}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveRecipe(null)}
                aria-label="Cerrar ficha de receta"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100 hover:text-stone-900 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeRecipe.image && (
              <div className="mt-5 aspect-[4/3] w-full overflow-hidden rounded-lg border border-stone-200 bg-[#F1EFEA]">
                <RecipeImage
                  src={activeRecipe.image}
                  alt={activeRecipe.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="mt-5 p-4 bg-[#F9F8F6] border border-stone-200 rounded-lg">
              <p className="text-xs font-semibold text-[#1E3524]">
                Fundamento Energético y Trofológico
              </p>
              <p className="mt-1.5 text-sm text-stone-700 leading-relaxed">
                {activeRecipe.energeticEffect}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-6">
              <div className="sm:col-span-5">
                <h4 className="text-xs font-semibold text-stone-900 tracking-wide pb-2 border-b border-stone-200">
                  Ingredientes (20 PAX)
                </h4>
                <ul className="mt-3 space-y-2 text-sm text-stone-700">
                  {activeRecipe.ingredients.map((item, idx) => (
                    <li key={`${idx}-${item}`} className="leading-snug">
                      · {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="sm:col-span-7">
                <h4 className="text-xs font-semibold text-stone-900 tracking-wide pb-2 border-b border-stone-200">
                  Elaboración Paso a Paso
                </h4>
                <ol className="mt-3 space-y-3 text-sm text-stone-700">
                  {activeRecipe.steps.map((step, idx) => (
                    <li key={`${idx}-${step}`} className="flex gap-3 leading-relaxed">
                      <span className="font-mono text-xs font-semibold text-[#9A6B2F] pt-0.5 tabular-nums shrink-0">
                        {idx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-stone-200 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => navigateRecipe(-1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-700 hover:text-stone-900 border border-stone-300 rounded-lg min-h-[40px]"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Plato anterior</span>
              </button>

              <button
                type="button"
                onClick={() => navigateRecipe(1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-700 hover:text-stone-900 border border-stone-300 rounded-lg min-h-[40px]"
              >
                <span>Siguiente plato</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
