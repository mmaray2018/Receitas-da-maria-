import { ExternalLink, Film, Instagram } from 'lucide-react';
import { SiteSettings, VideoRecord } from '../services/siteService';

interface VideoInstagramSectionProps {
  videos: VideoRecord[];
  loadingVideos: boolean;
  siteSettings: SiteSettings;
}

export function VideoInstagramSection({
  videos,
  loadingVideos,
  siteSettings,
}: VideoInstagramSectionProps) {
  return (
    <section id="videos" className="py-16 lg:py-24 bg-[#F9F8F6] border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Header + Instagram Profile Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pb-10 border-b border-stone-200">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-stone-500">
              Cocina en Directo · Vídeos e Instagram
            </p>
            <h2
              className="mt-2 font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#1E3524]"
              style={{ textWrap: 'balance' }}
            >
              Vídeos de Cocina y Canal de Instagram
            </h2>
            <p className="mt-3 text-base text-stone-700 leading-relaxed max-w-2xl">
              Elaboraciones paso a paso en cocina real y conexión directa con la cuenta oficial de
              Instagram de María de los Ángeles Marcos.
            </p>
          </div>

          {/* Instagram Profile Card */}
          <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-lg bg-[#233B29] text-white flex items-center justify-center shrink-0">
                <Instagram className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs text-stone-500">Instagram Oficial</p>
                <p className="font-sans text-base font-semibold text-[#1E3524]">
                  {siteSettings.instagramHandle}
                </p>
              </div>
            </div>

            <p className="mt-3 text-sm text-stone-600 leading-relaxed">
              {siteSettings.instagramBio}
            </p>

            <div className="mt-5 pt-4 border-t border-stone-200 flex items-center justify-between gap-4">
              <span className="text-xs text-stone-500 tabular-nums">
                {videos.length} {videos.length === 1 ? 'vídeo publicado' : 'vídeos publicados'}
              </span>
              <a
                href={siteSettings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1E3524] bg-[#F9F8F6] hover:bg-stone-200/70 border border-stone-300 rounded-lg transition-colors whitespace-nowrap min-h-[40px]"
              >
                <span>Seguir en Instagram</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Public Video Gallery Grid */}
        <div className="mt-10">
          {loadingVideos ? (
            <div className="py-12 text-center text-sm text-stone-500">
              Cargando galería de vídeos...
            </div>
          ) : videos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {item.kind === 'file' && item.videoUrl ? (
                      <div className="aspect-video bg-stone-950">
                        <video
                          src={item.videoUrl}
                          controls
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="aspect-video bg-[#1E3524] text-white p-6 flex flex-col justify-between">
                        <div className="flex items-center justify-between text-xs text-stone-300">
                          <span>Instagram Reel</span>
                          <Instagram className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <p className="font-display text-lg font-semibold leading-snug">
                          {item.title}
                        </p>
                        {item.instagramUrl && (
                          <a
                            href={item.instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white underline underline-offset-4"
                          >
                            <span>Ver vídeo en Instagram</span>
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    )}

                    <div className="p-5">
                      <p className="text-xs text-[#9A6B2F] font-medium truncate">{item.category}</p>
                      <h3 className="mt-1.5 font-display text-lg font-semibold text-[#1E3524] leading-snug">
                        {item.title}
                      </h3>
                      {item.notes && (
                        <p className="mt-2 text-sm text-stone-600 leading-relaxed">{item.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pb-4 pt-3 border-t border-stone-200 flex items-center justify-between gap-3">
                    {item.instagramUrl ? (
                      <a
                        href={item.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3524] hover:underline underline-offset-4"
                      >
                        <Instagram className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Ver en Instagram</span>
                      </a>
                    ) : (
                      <span className="text-xs text-stone-400">Cocina en directo</span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-stone-200 rounded-xl p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-lg bg-[#F1EFEA] text-[#233B29] flex items-center justify-center shrink-0">
                  <Film className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#1E3524]">
                    Próximos vídeos de cocina en preparación
                  </h3>
                  <p className="mt-1 text-sm text-stone-600 max-w-xl">
                    Sigue el perfil oficial de Instagram para ver las elaboraciones diarias, cortes
                    de verduras, cocciones nishime y fermentos de temporada.
                  </p>
                </div>
              </div>

              <a
                href={siteSettings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg whitespace-nowrap shrink-0 min-h-[40px]"
              >
                <span>Ver en Instagram</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
