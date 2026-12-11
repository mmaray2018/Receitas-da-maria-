import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Film,
  Instagram,
  Lock,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { RECIPES } from '../data/workshopData';
import {
  AuthState,
  SiteSettings,
  VideoRecord,
  deletePublishedVideo,
  fetchPublishedVideos,
  uploadAndPublishVideo,
} from '../services/siteService';

const DISH_CATEGORIES = [
  'Cocina en directo y técnicas',
  ...RECIPES.map((r) => `Plato ${String(r.id).padStart(2, '0')} · ${r.title}`),
];

interface VideoInstagramSectionProps {
  authState: AuthState;
  siteSettings: SiteSettings;
  onOpenCreatorPanel: () => void;
}

export function VideoInstagramSection({
  authState,
  siteSettings,
  onOpenCreatorPanel,
}: VideoInstagramSectionProps) {
  const [videos, setVideos] = useState<VideoRecord[]>([]);
  const [loadingVideos, setLoadingVideos] = useState(true);
  const [showUploader, setShowUploader] = useState(false);

  const [uploadKind, setUploadKind] = useState<'file' | 'instagram'>('file');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoCategory, setVideoCategory] = useState(DISH_CATEGORIES[0]);
  const [videoIgUrl, setVideoIgUrl] = useState('');
  const [videoNotes, setVideoNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetchPublishedVideos()
      .then((items) => setVideos(items))
      .finally(() => setLoadingVideos(false));
  }, []);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (!file.type.startsWith('video/')) {
      setUploadError('Selecciona un archivo de vídeo válido (MP4, WebM o MOV).');
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setUploadError('El vídeo supera el límite de 50 MB de Supabase Storage gratuito.');
      return;
    }
    setSelectedFile(file);
    if (!videoTitle.trim()) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      setVideoTitle(cleanName);
    }
  };

  const handlePublishVideo = async (e: FormEvent) => {
    e.preventDefault();
    setUploadError('');

    const title = videoTitle.trim();
    if (title.length < 2) {
      setUploadError('Escribe un título descriptivo para el vídeo.');
      return;
    }

    if (uploadKind === 'file' && !selectedFile) {
      setUploadError('Selecciona un archivo de vídeo desde tu ordenador o móvil.');
      return;
    }

    const igLink = videoIgUrl.trim();
    if (uploadKind === 'instagram' && !igLink) {
      setUploadError('Pega el enlace del Reel o publicación de Instagram.');
      return;
    }

    setIsSaving(true);
    try {
      const created = await uploadAndPublishVideo({
        title,
        category: videoCategory,
        kind: uploadKind,
        file: selectedFile,
        instagramUrl: igLink,
        notes: videoNotes,
      });

      setVideos((prev) => [created, ...prev]);
      setVideoTitle('');
      setVideoIgUrl('');
      setVideoNotes('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setShowUploader(false);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'No se pudo subir el vídeo a Supabase. Verifica que ejecutaste schema.sql.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveVideo = async (video: VideoRecord) => {
    try {
      await deletePublishedVideo(video);
      setVideos((prev) => prev.filter((v) => v.id !== video.id));
    } catch {
      // handled silently or toast
    }
  };

  const handleUploaderButtonClick = () => {
    if (!authState.isAdmin) {
      onOpenCreatorPanel();
      return;
    }
    setShowUploader((prev) => !prev);
  };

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

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleUploaderButtonClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg transition-colors min-h-[44px] whitespace-nowrap"
              >
                {!authState.isAdmin ? (
                  <>
                    <Lock className="w-4 h-4" aria-hidden="true" />
                    <span>Subir vídeo (Acceso María)</span>
                  </>
                ) : showUploader ? (
                  <>
                    <X className="w-4 h-4" aria-hidden="true" />
                    <span>Cerrar panel de subida</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Subir vídeo o Reel</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Instagram Profile Card */}
          <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6">
            <div className="flex items-start justify-between gap-4">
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

              <button
                type="button"
                onClick={onOpenCreatorPanel}
                className="text-xs font-medium text-stone-600 hover:text-[#1E3524] underline underline-offset-4 shrink-0"
              >
                {authState.isAdmin ? 'Editar perfil' : 'Gestionar'}
              </button>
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

        {/* Video Uploader Panel (Admin only) */}
        {authState.isAdmin && showUploader && (
          <form
            onSubmit={handlePublishVideo}
            className="mt-8 bg-white border border-stone-300 rounded-xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#1E3524]">
                  Publicar nuevo vídeo en Supabase Storage
                </h3>
                <p className="mt-1 text-sm text-stone-600">
                  Cualquier vídeo o Reel que publiques aquí quedará visible para todos los
                  visitantes de la web.
                </p>
              </div>

              <div className="inline-flex p-1 bg-[#F1EFEA] rounded-lg self-start">
                <button
                  type="button"
                  onClick={() => setUploadKind('file')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[36px] ${
                    uploadKind === 'file' ? 'bg-white text-[#1E3524] shadow-xs' : 'text-stone-600'
                  }`}
                >
                  Subir archivo de vídeo
                </button>
                <button
                  type="button"
                  onClick={() => setUploadKind('instagram')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap min-h-[36px] ${
                    uploadKind === 'instagram'
                      ? 'bg-white text-[#1E3524] shadow-xs'
                      : 'text-stone-600'
                  }`}
                >
                  Enlazar Reel de Instagram
                </button>
              </div>
            </div>

            {uploadError && (
              <div
                role="alert"
                className="p-3.5 text-sm font-medium text-red-900 bg-red-50 border border-red-200 rounded-lg"
              >
                {uploadError}
              </div>
            )}

            {uploadKind === 'file' && (
              <div>
                <label
                  htmlFor="video-file-input"
                  className="flex flex-col items-center justify-center gap-2 p-6 border border-dashed border-stone-300 hover:border-[#233B29] rounded-xl bg-[#F9F8F6] cursor-pointer transition-colors"
                >
                  <Upload className="w-6 h-6 text-[#233B29]" aria-hidden="true" />
                  <span className="text-sm font-medium text-[#1E3524]">
                    {selectedFile
                      ? `Archivo seleccionado: ${selectedFile.name}`
                      : 'Pulsa aquí para seleccionar un vídeo (MP4, WebM o MOV · máx. 50 MB)'}
                  </span>
                  <span className="text-xs text-stone-500">
                    Se subirá directamente al bucket público de Supabase Storage.
                  </span>
                </label>
                <input
                  ref={fileInputRef}
                  id="video-file-input"
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="video-title" className="block text-xs font-semibold text-stone-800 mb-1.5">
                  Título del vídeo
                </label>
                <input
                  id="video-title"
                  type="text"
                  required
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  placeholder="Ej. Cómo hacer gomashio en suribachi paso a paso"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label htmlFor="video-category" className="block text-xs font-semibold text-stone-800 mb-1.5">
                  Plato o tema relacionado
                </label>
                <select
                  id="video-category"
                  value={videoCategory}
                  onChange={(e) => setVideoCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                >
                  {DISH_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="video-ig-link" className="block text-xs font-semibold text-stone-800 mb-1.5">
                  {uploadKind === 'instagram'
                    ? 'Enlace del Reel o publicación en Instagram'
                    : 'Enlace opcional al Reel en Instagram'}
                </label>
                <input
                  id="video-ig-link"
                  type="url"
                  required={uploadKind === 'instagram'}
                  value={videoIgUrl}
                  onChange={(e) => setVideoIgUrl(e.target.value)}
                  placeholder="https://www.instagram.com/reel/..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                />
              </div>

              <div>
                <label htmlFor="video-notes" className="block text-xs font-semibold text-stone-800 mb-1.5">
                  Nota breve de cocina (opcional)
                </label>
                <input
                  id="video-notes"
                  type="text"
                  value={videoNotes}
                  onChange={(e) => setVideoNotes(e.target.value)}
                  placeholder="Ej. Cocción nishime a fuego mínimo sin aceite"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowUploader(false)}
                className="px-4 py-2.5 text-xs font-medium text-stone-700 border border-stone-300 rounded-lg min-h-[40px]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg min-h-[40px] disabled:opacity-60"
              >
                {isSaving ? 'Subiendo...' : 'Publicar en la galería'}
              </button>
            </div>
          </form>
        )}

        {/* Video Gallery Grid */}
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

                    {authState.isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleRemoveVideo(item)}
                        aria-label={`Eliminar ${item.title}`}
                        className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-red-700 py-1 px-2 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Eliminar</span>
                      </button>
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
                    Galería de vídeos lista para publicar
                  </h3>
                  <p className="mt-1 text-sm text-stone-600 max-w-xl">
                    Los vídeos y Reels que publique María se guardarán en Supabase Storage para que
                    todos los visitantes puedan reproducirlos aquí mismo.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleUploaderButtonClick}
                className="px-4 py-2.5 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg whitespace-nowrap shrink-0 min-h-[40px]"
              >
                {authState.isAdmin ? 'Subir primer vídeo' : 'Acceso de María'}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
