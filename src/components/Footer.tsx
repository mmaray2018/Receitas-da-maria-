import { KeyRound } from 'lucide-react';
import { HeroCmsConfig } from '../services/siteService';

interface FooterProps {
  heroConfig: HeroCmsConfig;
  onOpenCreatorPanel: () => void;
  isAdmin: boolean;
}

export function Footer({ heroConfig, onOpenCreatorPanel, isAdmin }: FooterProps) {
  return (
    <footer className="bg-[#192B1E] text-stone-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="font-display text-lg font-semibold text-white">
            {heroConfig.facilitator}
          </p>
          <p className="mt-1 text-xs text-stone-400">
            {heroConfig.title} · {heroConfig.venue}, Barcelona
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
          <a href="#dossier" className="hover:text-white transition-colors whitespace-nowrap">
            Dossier PDF
          </a>
        </nav>

        <div className="flex items-center gap-2 text-xs text-stone-400">
          <span>© 2026 {heroConfig.facilitator}</span>
          <button
            type="button"
            onClick={onOpenCreatorPanel}
            aria-label="Mantenimiento"
            className={`inline-flex items-center justify-center w-6 h-6 rounded transition-opacity ${
              isAdmin
                ? 'text-[#D6A665] opacity-75 hover:opacity-100'
                : 'text-stone-400 opacity-20 hover:opacity-65'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
