import { WORKSHOP_INFO } from '../data/workshopData';

export function Footer() {
  return (
    <footer className="bg-[#192B1E] text-stone-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="font-display text-lg font-semibold text-white">
            {WORKSHOP_INFO.facilitator}
          </p>
          <p className="mt-1 text-xs text-stone-400">
            {WORKSHOP_INFO.title} · {WORKSHOP_INFO.venue}, Barcelona
          </p>
        </div>

        <nav aria-label="Enlaces del pie de página" className="flex flex-wrap items-center gap-6 text-xs">
          <a href="#metodo" className="hover:text-white transition-colors whitespace-nowrap">
            Método
          </a>
          <a href="#recetario" className="hover:text-white transition-colors whitespace-nowrap">
            Recetario
          </a>
          <a href="#videos" className="hover:text-white transition-colors whitespace-nowrap">
            Vídeos
          </a>
          <a href="#tarifas" className="hover:text-white transition-colors whitespace-nowrap">
            Tarifas
          </a>
          <a href="#cronograma" className="hover:text-white transition-colors whitespace-nowrap">
            Cronograma
          </a>
          <a href="#dossier" className="hover:text-white transition-colors whitespace-nowrap">
            Dossier PDF
          </a>
          <a href="#reserva" className="hover:text-white transition-colors whitespace-nowrap">
            Reservar Plaza
          </a>
        </nav>

        <p className="text-xs text-stone-400">
          © 2026 {WORKSHOP_INFO.facilitator}
        </p>
      </div>
    </footer>
  );
}
