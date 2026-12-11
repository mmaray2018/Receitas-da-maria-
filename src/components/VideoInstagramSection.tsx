import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ExternalLink,
  Film,
  Instagram,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { RECIPES } from '../data/workshopData';
import {
  StoredVideoItem,
  deleteVideoItem,
  loadAllVideos,
  saveVideoItem,
} from '../utils/videoStore';

const IG_STORAGE_KEY = 'maria_marcos_instagram_profile';

interface InstagramProfile {
  handle: string;
  url: string;
  bio: string;
}

const DEFAULT_IG_PROFILE: InstagramProfile = {
  handle: '@mariadelosangeles.macrobiotica',
  url: 'https://www.instagram.com/',
  bio: 'Recetas de temporada, cocciones energéticas y vida diaria en Barcelona.',
};

const DISH_CATEGORIES = [
  'Cocina en directo y técnicas',
  ...RECIPES.map((r) => `Plato ${String(r.id).padStart(2, '0')} · ${r.title}`),
];

export function VideoInstagramSection() {
  const [igProfile, setIgProfile] = useState<InstagramProfile>(DEFAULT_IG_PROFILE);
  const [editingIg, setEditingIg] = useState(false);
  const [igHandleInput, setIgHandleInput] = useState(DEFAULT_IG_PROFILE.handle);
  const [igUrlInput, setIgUrlInput] = useState(DEFAULT_IG_PROFILE.url);
  const [igBioInput, setIgBioInput] = useState(DEFAULT_IG_PROFILE.bio);

  const [videos, setVideos] = useState<StoredVideoItem[]>([]);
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
    try {
      const savedIg = localStorage.getItem(IG_STORAGE_KEY);
      if (savedIg) {
        const parsed = JSON.parse(savedIg) as InstagramProfile;
        setIgProfile(parsed);
        setIgHandleInput(parsed.handle);
        setIgUrlInput(parsed.url);
        setIgBioInput(parsed.bio);
      }
    } catch {
      // ignore storage errors
    }

    loadAllVideos()
      .then((items) => setVideos(items))
      .finally(() => setLoadingVideos(false));
  }, []);

  // Create and clean up Object URLs for video Blobs
  const blobUrls = useMemo(() => {
    const map: Record<string, string> = {};
    for (const item of videos) {
      if (item.kind === 'file' && item.fileBlob) {
        map[item.id] = URL.createObjectURL(item.fileBlob);
      }
    }
    return map;
  }, [videos]);

  useEffect(() => {
    return () => {
      Object.values(blobUrls).forEach((url) => URL.revokeObjectURL(url));
    };
  }, [blobUrls]);

  const handleSaveInstagram = (e: FormEvent) => {
    e.preventDefault();
    const cleanHandle = igHandleInput.trim() || DEFAULT_IG_PROFILE.handle;
    const normalizedHandle = cleanHandle.startsWith('@') ? cleanHandle : `@${cleanHandle}`;
    let cleanUrl = igUrlInput.trim();
    if (!cleanUrl) {
      cleanUrl = `https://www.instagram.com/${normalizedHandle.replace(/^@/, '')}/`;
    } else if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = `https://${cleanUrl}`;
    }

    const updated: InstagramProfile = {
      handle: normalizedHandle,
      url: cleanUrl,
      bio: igBioInput.trim() || DEFAULT_IG_PROFILE.bio,
    };

    try {
      localStorage.setItem(IG_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    setIgProfile(updated);
    setEditingIg(false);
  };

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

    const normalizedIgLink =
      igLink && !/^https?:\/\//i.test(igLink) ? `https://${igLink}` : igLink || undefined;

    setIsSaving(true);
    try {
      const newItem: StoredVideoItem = {
        id: `vid_${Date.now()}`,
        title,
        category: videoCategory,
        instagramUrl: normalizedIgLink,
        notes: videoNotes.trim() || undefined,
        createdAt: new Date().toISOString(),
        kind: uploadKind,
        fileBlob: uploadKind === 'file' && selectedFile ? selectedFile : undefined,
        mimeType: uploadKind === 'file' && selectedFile ? selectedFile.type : undefined,
      };

      await saveVideoItem(newItem);
      setVideos((prev) => [newItem, ...prev]);

      // Reset form
      setVideoTitle('');
      setVideoIgUrl('');
      setVideoNotes('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setShowUploader(false);
    } catch {
      setUploadError(
        'No se pudo guardar el vídeo en el navegador. Prueba con un archivo más ligero o enlaza el Reel de Instagram.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveVideo = async (id: string) => {
    await deleteVideoItem(id);
    setVideos((prev) => prev.filter((v) => v.id !== id));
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
              Sube tus propios vídeos preparando los platos del taller directamente desde el móvil
              o el ordenador y conéctalos con tu cuenta oficial de Instagram.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowUploader((prev) => !prev)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg transition-colors min-h-[44px] whitespace-nowrap"
              >
                {showUploader ? (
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
            {editingIg ? (
              <form onSubmit={handleSaveInstagram} className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-sans text-sm font-semibold text-[#1E3524]">
                    Configurar cuenta de Instagram
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingIg(false)}
                    className="text-xs text-stone-500 hover:text-stone-900"
                  >
                    Cancelar
                  </button>
                </div>

                <div>
                  <label htmlFor="ig-handle" className="block text-xs font-medium text-stone-700 mb-1">
                    Usuario de Instagram
                  </label>
                  <input
                    id="ig-handle"
                    type="text"
                    value={igHandleInput}
                    onChange={(e) => setIgHandleInput(e.target.value)}
                    placeholder="@tu_usuario"
                    className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                  />
                </div>

                <div>
                  <label htmlFor="ig-url" className="block text-xs font-medium text-stone-700 mb-1">
                    Enlace completo de tu perfil
                  </label>
                  <input
                    id="ig-url"
                    type="url"
                    value={igUrlInput}
                    onChange={(e) => setIgUrlInput(e.target.value)}
                    placeholder="https://www.instagram.com/tu_usuario/"
                    className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                  />
                </div>

                <div>
                  <label htmlFor="ig-bio" className="block text-xs font-medium text-stone-700 mb-1">
                    Descripción breve
                  </label>
                  <input
                    id="ig-bio"
                    type="text"
                    value={igBioInput}
                    onChange={(e) => setIgBioInput(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                  />
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#233B29] rounded-lg min-h-[40px]"
                >
                  Guardar cuenta de Instagram
                </button>
              </form>
            ) : (
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-lg bg-[#233B29] text-white flex items-center justify-center shrink-0">
                      <Instagram className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs text-stone-500">Instagram Oficial</p>
                      <p className="font-sans text-base font-semibold text-[#1E3524]">
                        {igProfile.handle}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEditingIg(true)}
                    className="text-xs font-medium text-stone-600 hover:text-[#1E3524] underline underline-offset-4 shrink-0"
                  >
                    Editar enlace
                  </button>
                </div>

                <p className="mt-3 text-sm text-stone-600 leading-relaxed">{igProfile.bio}</p>

                <div className="mt-5 pt-4 border-t border-stone-200 flex items-center justify-between gap-4">
                  <span className="text-xs text-stone-500 tabular-nums">
                    {videos.length} {videos.length === 1 ? 'vídeo publicado' : 'vídeos publicados'}
                  </span>
                  <a
                    href={igProfile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1E3524] bg-[#F9F8F6] hover:bg-stone-200/70 border border-stone-300 rounded-lg transition-colors whitespace-nowrap min-h-[40px]"
                  >
                    <span>Seguir en Instagram</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Video Uploader Panel */}
        {showUploader && (
          <form
            onSubmit={handlePublishVideo}
            className="mt-8 bg-white border border-stone-300 rounded-xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#1E3524]">
                  Publicar nuevo vídeo de cocina
                </h3>
                <p className="mt-1 text-sm text-stone-600">
                  Sube un vídeo grabado desde tu dispositivo o añade un enlace directo a un Reel de
                  Instagram.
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
                      : 'Pulsa aquí para seleccionar un vídeo (MP4, WebM o MOV)'}
                  </span>
                  <span className="text-xs text-stone-500">
                    El vídeo se guarda localmente en este navegador para reproducción inmediata.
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
                {isSaving ? 'Guardando...' : 'Publicar en la galería'}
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
              {videos.map((item) => {
                const videoSrc = blobUrls[item.id];
                return (
                  <article
                    key={item.id}
                    className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {item.kind === 'file' && videoSrc ? (
                        <div className="aspect-video bg-stone-950">
                          <video
                            src={videoSrc}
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
                        <p className="text-xs text-[#9A6B2F] font-medium truncate">
                          {item.category}
                        </p>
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
                        <span className="text-xs text-stone-400">Vídeo local</span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemoveVideo(item.id)}
                        aria-label={`Eliminar ${item.title}`}
                        className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-red-700 py-1 px-2 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-white border border-stone-200 rounded-xl p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-lg bg-[#F1EFEA] text-[#233B29] flex items-center justify-center shrink-0">
                  <Film className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#1E3524]">
                    Tu galería de vídeos está lista para estrenar
                  </h3>
                  <p className="mt-1 text-sm text-stone-600 max-w-xl">
                    Sube vídeos cortos preparando la crema nishime, el prensado de lombarda o el
                    amasado del chucrut, o enlaza directamente tus Reels de Instagram.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowUploader(true)}
                className="px-4 py-2.5 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg whitespace-nowrap shrink-0 min-h-[40px]"
              >
                Subir primer vídeo
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
