import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Film,
  Image as ImageIcon,
  LogOut,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  COMMERCIAL_OFFERS,
  CommercialOffer,
  RECIPES,
  Recipe,
  WORKING_GROUPS,
} from '../data/workshopData';
import {
  AuthState,
  BookingRecord,
  CmsContentState,
  DEFAULT_HERO_CONFIG,
  HeroCmsConfig,
  SiteSettings,
  SubscriberRecord,
  VideoRecord,
  deleteBookingRecord,
  deletePublishedVideo,
  deleteSubscriberRecord,
  fetchAllBookings,
  fetchNewsletterSubscribers,
  registerFirstCreator,
  sanitizeAssetOrHttpUrl,
  saveCmsBlock,
  saveSiteSettings,
  signInCreator,
  signOutCreator,
  updateBookingStatus,
  uploadAndPublishVideo,
  uploadImageFileToStorage,
} from '../services/siteService';

interface CreatorPanelModalProps {
  open: boolean;
  onClose: () => void;
  authState: AuthState;
  siteSettings: SiteSettings;
  cmsContent: CmsContentState;
  videos: VideoRecord[];
  onAuthChanged: () => Promise<void>;
  onSettingsUpdated: (next: SiteSettings) => void;
  onCmsUpdated: (next: CmsContentState) => void;
  onVideosUpdated: (next: VideoRecord[]) => void;
}

type AdminTab = 'hero' | 'recipes' | 'videos' | 'offers' | 'orders' | 'settings';

export function CreatorPanelModal({
  open,
  onClose,
  authState,
  siteSettings,
  cmsContent,
  videos,
  onAuthChanged,
  onSettingsUpdated,
  onCmsUpdated,
  onVideosUpdated,
}: CreatorPanelModalProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [authError, setAuthError] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('hero');
  const [statusNotice, setStatusNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Hero CMS draft
  const [draftHero, setDraftHero] = useState<HeroCmsConfig>(cmsContent.hero);
  const [savingHero, setSavingHero] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  // Recipes CMS draft
  const [draftRecipes, setDraftRecipes] = useState<Recipe[]>(cmsContent.recipes);
  const [selectedRecipeId, setSelectedRecipeId] = useState<number>(
    cmsContent.recipes[0]?.id ?? 1
  );
  const [ingredientsText, setIngredientsText] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [uploadingDishImg, setUploadingDishImg] = useState(false);
  const [savingRecipes, setSavingRecipes] = useState(false);

  // Videos upload draft
  const [uploadKind, setUploadKind] = useState<'file' | 'instagram'>('file');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoCategory, setVideoCategory] = useState('Cocina en directo y técnicas');
  const [videoIgUrl, setVideoIgUrl] = useState('');
  const [videoNotes, setVideoNotes] = useState('');
  const [selectedVideoFile, setSelectedVideoFile] = useState<File | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  // Offers CMS draft
  const [draftOffers, setDraftOffers] = useState<CommercialOffer[]>(cmsContent.offers);
  const [savingOffers, setSavingOffers] = useState(false);

  // Orders & Subscribers
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);
  const [copiedEmails, setCopiedEmails] = useState(false);

  // Site settings draft
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(siteSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setDraftSettings(siteSettings);
  }, [siteSettings]);

  useEffect(() => {
    setDraftHero(cmsContent.hero);
    setDraftRecipes(cmsContent.recipes);
    setDraftOffers(cmsContent.offers);
    if (!cmsContent.recipes.some((r) => r.id === selectedRecipeId)) {
      setSelectedRecipeId(cmsContent.recipes[0]?.id ?? 1);
    }
  }, [cmsContent, selectedRecipeId]);

  const activeDraftRecipe =
    draftRecipes.find((r) => r.id === selectedRecipeId) ?? draftRecipes[0] ?? null;

  useEffect(() => {
    if (!activeDraftRecipe) return;
    setIngredientsText(activeDraftRecipe.ingredients.join('\n'));
    setStepsText(activeDraftRecipe.steps.join('\n'));
  }, [activeDraftRecipe?.id]);

  useEffect(() => {
    if (!open) return;
    setStatusNotice(null);
    setAuthMode(authState.hasAdminRegistered ? 'login' : 'register');
  }, [open, authState.hasAdminRegistered]);

  useEffect(() => {
    if (!open || !authState.isAdmin) return;
    setLoadingAdminData(true);
    Promise.all([fetchAllBookings(), fetchNewsletterSubscribers()])
      .then(([b, s]) => {
        setBookings(b);
        setSubscribers(s);
      })
      .finally(() => setLoadingAdminData(false));
  }, [open, authState.isAdmin]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const notify = (type: 'ok' | 'err', text: string) => {
    setStatusNotice({ type, text });
  };

  // --- AUTH ---
  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthMessage('');
    setSubmittingAuth(true);

    try {
      if (authMode === 'register') {
        const res = await registerFirstCreator(email, password);
        if (!res.ok) {
          setAuthError(res.message || 'No se pudo registrar la cuenta.');
        } else if (res.needsEmailConfirm) {
          setAuthMessage(res.message || 'Confirma tu correo y vuelve a iniciar sesión.');
          setAuthMode('login');
        } else {
          await onAuthChanged();
        }
      } else {
        const res = await signInCreator(email, password);
        if (!res.ok) {
          setAuthError(res.message || 'No se pudo iniciar sesión.');
        } else {
          await onAuthChanged();
        }
      }
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleSignOut = async () => {
    await signOutCreator();
    await onAuthChanged();
  };

  // --- HERO CMS ---
  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setStatusNotice(null);
    try {
      const { publicUrl } = await uploadImageFileToStorage(file, 'covers');
      setDraftHero((prev) => ({ ...prev, posterPath: publicUrl }));
      notify('ok', 'Imagen de portada subida. Pulsa "Guardar portada" para publicarla.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error subiendo la imagen.');
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleSaveHero = async (e: FormEvent) => {
    e.preventDefault();
    setSavingHero(true);
    setStatusNotice(null);
    try {
      const cleanHero: HeroCmsConfig = {
        ...draftHero,
        posterPath:
          sanitizeAssetOrHttpUrl(draftHero.posterPath) ?? DEFAULT_HERO_CONFIG.posterPath,
      };
      await saveCmsBlock('hero', cleanHero);
      onCmsUpdated({ ...cmsContent, hero: cleanHero });
      notify('ok', 'Portada y textos principales actualizados para todos los visitantes.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'No se pudo guardar la portada.');
    } finally {
      setSavingHero(false);
    }
  };

  const handleResetHero = async () => {
    setDraftHero(DEFAULT_HERO_CONFIG);
    setSavingHero(true);
    try {
      await saveCmsBlock('hero', DEFAULT_HERO_CONFIG);
      onCmsUpdated({ ...cmsContent, hero: DEFAULT_HERO_CONFIG });
      notify('ok', 'Portada restaurada a los valores iniciales.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'No se pudo restaurar.');
    } finally {
      setSavingHero(false);
    }
  };

  // --- RECIPES CMS ---
  const updateActiveRecipeField = (patch: Partial<Recipe>) => {
    if (!activeDraftRecipe) return;
    setDraftRecipes((prev) =>
      prev.map((r) => (r.id === activeDraftRecipe.id ? { ...r, ...patch } : r))
    );
  };

  const syncRecipeTextareasToDraft = (recipesList: Recipe[]): Recipe[] => {
    if (!activeDraftRecipe) return recipesList;
    const ingArray = ingredientsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const stepArray = stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    return recipesList.map((r) =>
      r.id === activeDraftRecipe.id
        ? {
            ...r,
            ingredients: ingArray,
            steps: stepArray,
            image: sanitizeAssetOrHttpUrl(r.image),
          }
        : r
    );
  };

  const handleSelectRecipeInEditor = (nextId: number) => {
    const synced = syncRecipeTextareasToDraft(draftRecipes);
    setDraftRecipes(synced);
    setSelectedRecipeId(nextId);
    const target = synced.find((r) => r.id === nextId);
    if (target) {
      setIngredientsText(target.ingredients.join('\n'));
      setStepsText(target.steps.join('\n'));
    }
  };

  const handleDishPhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeDraftRecipe) return;
    setUploadingDishImg(true);
    setStatusNotice(null);
    try {
      const { publicUrl } = await uploadImageFileToStorage(file, 'dishes');
      updateActiveRecipeField({ image: publicUrl });
      notify('ok', 'Foto del plato subida. Pulsa "Guardar recetario" para publicar.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error subiendo la foto del plato.');
    } finally {
      setUploadingDishImg(false);
      e.target.value = '';
    }
  };

  const handleAddNewRecipe = () => {
    const synced = syncRecipeTextareasToDraft(draftRecipes);
    const nextId = synced.reduce((max, r) => Math.max(max, r.id), 0) + 1;
    const newRecipe: Recipe = {
      id: nextId,
      groupId: 1,
      groupName: 'El Eje Central',
      course: 'Primero',
      title: `Nueva Elaboración ${nextId}`,
      authorBase: 'María de los Ángeles Marcos',
      energeticEffect: 'Describe aquí el efecto energético y trofológico del plato.',
      ingredients: ['Ingrediente principal 1', 'Ingrediente secundario 2'],
      steps: ['Primer paso de preparación.', 'Segundo paso y emplatado.'],
      colorNote: '',
    };
    const nextList = [...synced, newRecipe];
    setDraftRecipes(nextList);
    setSelectedRecipeId(nextId);
    setIngredientsText(newRecipe.ingredients.join('\n'));
    setStepsText(newRecipe.steps.join('\n'));
  };

  const handleDeleteActiveRecipe = () => {
    if (!activeDraftRecipe || draftRecipes.length <= 1) {
      notify('err', 'Debe quedar al menos una receta en el catálogo.');
      return;
    }
    const remaining = draftRecipes.filter((r) => r.id !== activeDraftRecipe.id);
    setDraftRecipes(remaining);
    const nextTarget = remaining[0];
    setSelectedRecipeId(nextTarget.id);
    setIngredientsText(nextTarget.ingredients.join('\n'));
    setStepsText(nextTarget.steps.join('\n'));
    notify('ok', 'Plato eliminado del borrador. Pulsa "Guardar recetario" para confirmar.');
  };

  const handleSaveRecipes = async () => {
    setSavingRecipes(true);
    setStatusNotice(null);
    try {
      const finalRecipes = syncRecipeTextareasToDraft(draftRecipes);
      setDraftRecipes(finalRecipes);
      await saveCmsBlock('recipes', finalRecipes);
      onCmsUpdated({ ...cmsContent, recipes: finalRecipes });
      notify('ok', `Recetario guardado (${finalRecipes.length} platos publicados).`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'No se pudo guardar el recetario.');
    } finally {
      setSavingRecipes(false);
    }
  };

  const handleResetRecipes = async () => {
    setSavingRecipes(true);
    try {
      setDraftRecipes(RECIPES);
      setSelectedRecipeId(RECIPES[0].id);
      setIngredientsText(RECIPES[0].ingredients.join('\n'));
      setStepsText(RECIPES[0].steps.join('\n'));
      await saveCmsBlock('recipes', RECIPES);
      onCmsUpdated({ ...cmsContent, recipes: RECIPES });
      notify('ok', 'Recetario restaurado a las 15 elaboraciones originales.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'No se pudo restaurar el recetario.');
    } finally {
      setSavingRecipes(false);
    }
  };

  // --- VIDEOS ---
  const handleVideoFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    setStatusNotice(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setSelectedVideoFile(null);
      return;
    }
    if (!file.type.startsWith('video/')) {
      notify('err', 'Selecciona un vídeo válido (MP4, WebM o MOV).');
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      notify('err', 'El archivo supera los 50 MB permitidos.');
      return;
    }
    setSelectedVideoFile(file);
    if (!videoTitle.trim()) {
      setVideoTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }
  };

  const handlePublishVideo = async (e: FormEvent) => {
    e.preventDefault();
    setStatusNotice(null);
    if (videoTitle.trim().length < 2) {
      notify('err', 'Escribe un título para el vídeo.');
      return;
    }
    if (uploadKind === 'file' && !selectedVideoFile) {
      notify('err', 'Selecciona un archivo de vídeo.');
      return;
    }
    if (uploadKind === 'instagram' && !videoIgUrl.trim()) {
      notify('err', 'Introduce el enlace del Reel de Instagram.');
      return;
    }

    setUploadingVideo(true);
    try {
      const created = await uploadAndPublishVideo({
        title: videoTitle.trim(),
        category: videoCategory,
        kind: uploadKind,
        file: selectedVideoFile,
        instagramUrl: videoIgUrl.trim(),
        notes: videoNotes.trim(),
      });
      onVideosUpdated([created, ...videos]);
      setVideoTitle('');
      setVideoIgUrl('');
      setVideoNotes('');
      setSelectedVideoFile(null);
      notify('ok', 'Vídeo publicado en la galería pública.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'No se pudo publicar el vídeo.');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleRemoveVideo = async (video: VideoRecord) => {
    setStatusNotice(null);
    try {
      await deletePublishedVideo(video);
      onVideosUpdated(videos.filter((v) => v.id !== video.id));
      notify('ok', 'Vídeo eliminado.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'No se pudo eliminar el vídeo.');
    }
  };

  // --- OFFERS ---
  const handleAddOffer = () => {
    const num = draftOffers.length + 1;
    const newOffer: CommercialOffer = {
      id: `servicio-${Date.now()}`,
      index: String(num).padStart(2, '0'),
      title: 'Nuevo Servicio o Taller',
      priceEur: 65,
      unitLabel: 'por persona · reserva directa',
      summary: 'Descripción breve del nuevo servicio disponible.',
      includes: ['Incluye material didáctico', 'Atención personalizada'],
      ctaLabel: 'Reservar ahora',
    };
    setDraftOffers((prev) => [...prev, newOffer]);
  };

  const handleSaveOffers = async (e: FormEvent) => {
    e.preventDefault();
    setSavingOffers(true);
    setStatusNotice(null);
    try {
      await saveCmsBlock('offers', draftOffers);
      onCmsUpdated({ ...cmsContent, offers: draftOffers });
      notify('ok', 'Tarifas y modalidades guardadas.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'No se pudieron guardar las tarifas.');
    } finally {
      setSavingOffers(false);
    }
  };

  const handleResetOffers = async () => {
    setSavingOffers(true);
    try {
      setDraftOffers(COMMERCIAL_OFFERS);
      await saveCmsBlock('offers', COMMERCIAL_OFFERS);
      onCmsUpdated({ ...cmsContent, offers: COMMERCIAL_OFFERS });
      notify('ok', 'Tarifas restauradas a las 4 modalidades base.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Error restaurando tarifas.');
    } finally {
      setSavingOffers(false);
    }
  };

  // --- ORDERS & SUBSCRIBERS ---
  const handleStatusChange = async (id: string | undefined, nextStatus: BookingRecord['status']) => {
    if (!id) return;
    await updateBookingStatus(id, nextStatus);
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: nextStatus } : b)));
  };

  const handleDeleteBooking = async (id: string | undefined) => {
    if (!id) return;
    await deleteBookingRecord(id);
    setBookings((prev) => prev.filter((b) => b.id !== id));
  };

  const handleDeleteSubscriber = async (id: string) => {
    await deleteSubscriberRecord(id);
    setSubscribers((prev) => prev.filter((s) => s.id !== id));
  };

  const handleCopySubscribers = async () => {
    if (subscribers.length === 0) return;
    await navigator.clipboard.writeText(subscribers.map((s) => s.email).join(', '));
    setCopiedEmails(true);
    setTimeout(() => setCopiedEmails(false), 2000);
  };

  // --- SETTINGS ---
  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setStatusNotice(null);
    try {
      const updated = await saveSiteSettings(draftSettings);
      onSettingsUpdated(updated);
      notify('ok', 'Datos de Instagram y cobro guardados.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'No se pudieron guardar los ajustes.');
    } finally {
      setSavingSettings(false);
    }
  };

  const dishCategories = [
    'Cocina en directo y técnicas',
    ...draftRecipes.map((r) => `Plato ${String(r.id).padStart(2, '0')} · ${r.title}`),
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="creator-panel-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-950/65 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-white border border-stone-200 rounded-xl p-5 sm:p-8 shadow-2xl">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-stone-200">
          <div>
            <p className="text-xs font-mono text-stone-500">
              CONSOLA PRIVADA DE MANTENIMIENTO · SUPABASE CMS
            </p>
            <h2
              id="creator-panel-title"
              className="mt-1 font-display text-2xl font-semibold text-[#1E3524]"
            >
              Panel de Operador · Gestión Integral del Sitio
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar consola de mantenimiento"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!authState.schemaReady && (
          <div className="mt-5 p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-950">
            Falta ejecutar <code className="font-mono text-xs">supabase/schema.sql</code> en el SQL
            Editor de Supabase para activar la base de datos, el CMS y Storage.
          </div>
        )}

        {!authState.isAdmin ? (
          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4 max-w-md">
            <div className="flex items-center gap-2 text-sm font-medium text-[#1E3524]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>
                {authMode === 'register'
                  ? 'Primer acceso: registrar cuenta única de administración'
                  : 'Acceso restringido al operador / administradora'}
              </span>
            </div>

            {authError && (
              <div
                role="alert"
                className="p-3 text-sm text-red-900 bg-red-50 border border-red-200 rounded-lg"
              >
                {authError}
              </div>
            )}

            {authMessage && (
              <div className="p-3 text-sm text-[#1E3524] bg-[#F1EFEA] border border-stone-200 rounded-lg">
                {authMessage}
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-stone-800 mb-1">
                Correo electrónico
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operador@dominio.es"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-stone-800 mb-1"
              >
                Contraseña (mín. 6 caracteres)
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="submit"
                disabled={submittingAuth || !authState.schemaReady}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg min-h-[40px] disabled:opacity-50"
              >
                {submittingAuth
                  ? 'Verificando...'
                  : authMode === 'register'
                    ? 'Registrar cuenta maestra'
                    : 'Entrar al panel'}
              </button>

              {!authState.hasAdminRegistered && (
                <button
                  type="button"
                  onClick={() => setAuthMode(authMode === 'register' ? 'login' : 'register')}
                  className="text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-4"
                >
                  {authMode === 'register'
                    ? 'Ya tengo cuenta, iniciar sesión'
                    : 'Registrar primera cuenta'}
                </button>
              )}
            </div>
          </form>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Navigation & Sign Out */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1EFEA] rounded-lg">
                {(
                  [
                    ['hero', 'Portada'],
                    ['recipes', `Platos y Fotos (${draftRecipes.length})`],
                    ['videos', `Vídeos (${videos.length})`],
                    ['offers', `Tarifas (${draftOffers.length})`],
                    ['orders', `Pedidos (${bookings.length})`],
                    ['settings', 'Cobros e IG'],
                  ] as Array<[AdminTab, string]>
                ).map(([tabKey, tabLabel]) => (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => {
                      setActiveTab(tabKey);
                      setStatusNotice(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md min-h-[36px] whitespace-nowrap ${
                      activeTab === tabKey
                        ? 'bg-white text-[#1E3524] shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {tabLabel}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-600 hover:text-red-700 border border-stone-200 rounded-lg"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Salir ({authState.userEmail})</span>
              </button>
            </div>

            {statusNotice && (
              <div
                role={statusNotice.type === 'err' ? 'alert' : 'status'}
                className={`p-3 text-xs font-medium rounded-lg border ${
                  statusNotice.type === 'err'
                    ? 'text-red-900 bg-red-50 border-red-200'
                    : 'text-[#1E3524] bg-[#F1EFEA] border-stone-200'
                }`}
              >
                {statusNotice.text}
              </div>
            )}

            {/* TAB 1: HERO & TEXTOS */}
            {activeTab === 'hero' && (
              <form onSubmit={handleSaveHero} className="space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-8 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Título principal
                        </label>
                        <input
                          type="text"
                          value={draftHero.title}
                          onChange={(e) => setDraftHero({ ...draftHero, title: e.target.value })}
                          className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Nombre facilitadora
                        </label>
                        <input
                          type="text"
                          value={draftHero.facilitator}
                          onChange={(e) =>
                            setDraftHero({ ...draftHero, facilitator: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Línea superior (Ciudad · Lugar · Fecha)
                      </label>
                      <input
                        type="text"
                        value={draftHero.eyebrow}
                        onChange={(e) => setDraftHero({ ...draftHero, eyebrow: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Subtítulo
                      </label>
                      <input
                        type="text"
                        value={draftHero.subtitle}
                        onChange={(e) => setDraftHero({ ...draftHero, subtitle: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Descripción de cabecera
                      </label>
                      <textarea
                        rows={2}
                        value={draftHero.description}
                        onChange={(e) =>
                          setDraftHero({ ...draftHero, description: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Fecha del próximo taller
                        </label>
                        <input
                          type="text"
                          value={draftHero.date}
                          onChange={(e) => setDraftHero({ ...draftHero, date: e.target.value })}
                          className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Horario
                        </label>
                        <input
                          type="text"
                          value={draftHero.time}
                          onChange={(e) => setDraftHero({ ...draftHero, time: e.target.value })}
                          className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Espacio / Lugar
                        </label>
                        <input
                          type="text"
                          value={draftHero.venue}
                          onChange={(e) => setDraftHero({ ...draftHero, venue: e.target.value })}
                          className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Dirección completa
                        </label>
                        <input
                          type="text"
                          value={draftHero.address}
                          onChange={(e) => setDraftHero({ ...draftHero, address: e.target.value })}
                          className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Cover image uploader */}
                  <div className="lg:col-span-4 space-y-3 bg-[#F9F8F6] border border-stone-200 rounded-xl p-4">
                    <p className="text-xs font-semibold text-stone-800">Cartel / Imagen de portada</p>
                    <div className="aspect-[3/4] w-full rounded-lg overflow-hidden bg-[#F1EFEA] border border-stone-200">
                      <img
                        src={draftHero.posterPath}
                        alt="Vista previa portada"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <label className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#1E3524] bg-white hover:bg-stone-100 border border-stone-300 rounded-lg cursor-pointer">
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{uploadingCover ? 'Subiendo foto...' : 'Subir nueva foto'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleCoverUpload}
                        className="sr-only"
                      />
                    </label>
                    <input
                      type="text"
                      value={draftHero.posterPath}
                      onChange={(e) => setDraftHero({ ...draftHero, posterPath: e.target.value })}
                      placeholder="Ruta o URL de imagen"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-md"
                    />
                  </div>
                </div>

                {/* 4 KPI cards */}
                <div className="pt-4 border-t border-stone-200">
                  <p className="text-xs font-semibold text-stone-700 mb-3">
                    4 Bloques numéricos de resumen bajo la portada
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {draftHero.kpis.map((kpi, idx) => (
                      <div key={idx} className="p-3 bg-[#F9F8F6] border border-stone-200 rounded-lg space-y-2">
                        <input
                          type="text"
                          value={kpi.value}
                          onChange={(e) => {
                            const next = [...draftHero.kpis];
                            next[idx] = { ...next[idx], value: e.target.value };
                            setDraftHero({ ...draftHero, kpis: next });
                          }}
                          className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-stone-300 rounded-md"
                        />
                        <input
                          type="text"
                          value={kpi.label}
                          onChange={(e) => {
                            const next = [...draftHero.kpis];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setDraftHero({ ...draftHero, kpis: next });
                          }}
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-md"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleResetHero}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 border border-stone-300 rounded-lg"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Restaurar portada original</span>
                  </button>
                  <button
                    type="submit"
                    disabled={savingHero}
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg min-h-[40px] disabled:opacity-50"
                  >
                    {savingHero ? 'Guardando...' : 'Guardar portada en Supabase'}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 2: RECIPES & DISH PHOTOS */}
            {activeTab === 'recipes' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-stone-600">
                    Selecciona un plato para editar sus textos, ingredientes, pasos o subirle una
                    fotografía real.
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAddNewRecipe}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1E3524] bg-[#F1EFEA] hover:bg-stone-200 rounded-lg"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Nuevo plato</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetRecipes}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-600 border border-stone-300 rounded-lg"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Restaurar 15 platos</span>
                    </button>
                    <button
                      type="button"
                      disabled={savingRecipes}
                      onClick={handleSaveRecipes}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg disabled:opacity-50"
                    >
                      {savingRecipes ? 'Guardando...' : 'Guardar recetario'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Recipe selector list */}
                  <div className="lg:col-span-4 max-h-[520px] overflow-y-auto border border-stone-200 rounded-xl divide-y divide-stone-200 bg-[#F9F8F6]">
                    {draftRecipes.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleSelectRecipeInEditor(r.id)}
                        className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between gap-2 transition-colors ${
                          r.id === activeDraftRecipe?.id
                            ? 'bg-[#233B29] text-white'
                            : 'hover:bg-stone-200/60 text-stone-800'
                        }`}
                      >
                        <span className="truncate font-medium">
                          {String(r.id).padStart(2, '0')}. {r.title}
                        </span>
                        {r.image && (
                          <ImageIcon
                            className={`w-3.5 h-3.5 shrink-0 ${
                              r.id === activeDraftRecipe?.id ? 'text-stone-200' : 'text-[#9A6B2F]'
                            }`}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Active Recipe Editor */}
                  {activeDraftRecipe && (
                    <div className="lg:col-span-8 bg-[#F9F8F6] border border-stone-200 rounded-xl p-5 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-lg font-semibold text-[#1E3524]">
                          Editando Plato {String(activeDraftRecipe.id).padStart(2, '0')}
                        </h3>
                        <button
                          type="button"
                          onClick={handleDeleteActiveRecipe}
                          className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Eliminar plato</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-stone-700 mb-1">
                            Nombre del plato
                          </label>
                          <input
                            type="text"
                            value={activeDraftRecipe.title}
                            onChange={(e) => updateActiveRecipeField({ title: e.target.value })}
                            className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">
                            Tiempo del menú
                          </label>
                          <select
                            value={activeDraftRecipe.course}
                            onChange={(e) =>
                              updateActiveRecipeField({
                                course: e.target.value as Recipe['course'],
                              })
                            }
                            className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"
                          >
                            <option value="Entrante">Entrante</option>
                            <option value="Primero">Primero</option>
                            <option value="Segundo">Segundo</option>
                            <option value="Postre">Postre</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">
                            Grupo de trabajo
                          </label>
                          <select
                            value={activeDraftRecipe.groupId}
                            onChange={(e) => {
                              const gid = Number(e.target.value);
                              const grp = WORKING_GROUPS.find((g) => g.id === gid);
                              updateActiveRecipeField({
                                groupId: gid,
                                groupName: grp ? grp.name.replace(/^Grupo \d+ · /, '') : '',
                              });
                            }}
                            className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"
                          >
                            {WORKING_GROUPS.map((g) => (
                              <option key={g.id} value={g.id}>
                                {g.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">
                            Base de autor / Inspiración
                          </label>
                          <input
                            type="text"
                            value={activeDraftRecipe.authorBase}
                            onChange={(e) =>
                              updateActiveRecipeField({ authorBase: e.target.value })
                            }
                            className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Fundamento energético y trofológico
                        </label>
                        <textarea
                          rows={2}
                          value={activeDraftRecipe.energeticEffect}
                          onChange={(e) =>
                            updateActiveRecipeField({ energeticEffect: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"
                        />
                      </div>

                      {/* Dish photo upload */}
                      <div className="p-3.5 bg-white border border-stone-200 rounded-lg space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-stone-800">
                            Fotografía del plato (aparece en la galería destacada y en la ficha)
                          </span>
                          <div className="flex items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-md cursor-pointer">
                              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{uploadingDishImg ? 'Subiendo...' : 'Subir foto'}</span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleDishPhotoUpload}
                                className="sr-only"
                              />
                            </label>
                            {activeDraftRecipe.image && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateActiveRecipeField({ image: undefined, colorNote: '' })
                                }
                                className="px-2.5 py-1.5 text-xs text-red-700 border border-red-200 rounded-md"
                              >
                                Quitar foto
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                          {activeDraftRecipe.image && (
                            <div className="sm:col-span-4 aspect-[4/3] rounded-md overflow-hidden border border-stone-200 bg-[#F1EFEA]">
                              <img
                                src={activeDraftRecipe.image}
                                alt={activeDraftRecipe.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          <div className={activeDraftRecipe.image ? 'sm:col-span-8 space-y-2' : 'sm:col-span-12 space-y-2'}>
                            <input
                              type="text"
                              value={activeDraftRecipe.image ?? ''}
                              onChange={(e) =>
                                updateActiveRecipeField({ image: e.target.value || undefined })
                              }
                              placeholder="URL de foto o sube una imagen arriba"
                              className="w-full px-2.5 py-1.5 text-xs bg-[#F9F8F6] border border-stone-300 rounded-md"
                            />
                            <input
                              type="text"
                              value={activeDraftRecipe.colorNote ?? ''}
                              onChange={(e) =>
                                updateActiveRecipeField({ colorNote: e.target.value })
                              }
                              placeholder="Nota cromática (ej. Verde clorofila vivo con sésamo)"
                              className="w-full px-2.5 py-1.5 text-xs bg-[#F9F8F6] border border-stone-300 rounded-md"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">
                            Ingredientes (uno por línea)
                          </label>
                          <textarea
                            rows={5}
                            value={ingredientsText}
                            onChange={(e) => setIngredientsText(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">
                            Pasos de elaboración (uno por línea)
                          </label>
                          <textarea
                            rows={5}
                            value={stepsText}
                            onChange={(e) => setStepsText(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: VIDEOS & REELS */}
            {activeTab === 'videos' && (
              <div className="space-y-6">
                <form
                  onSubmit={handlePublishVideo}
                  className="bg-[#F9F8F6] border border-stone-200 rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold text-[#1E3524]">
                      Subir vídeo o enlazar Reel de Instagram
                    </h3>
                    <div className="inline-flex p-1 bg-stone-200/70 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setUploadKind('file')}
                        className={`px-3 py-1 text-xs font-medium rounded-md ${
                          uploadKind === 'file' ? 'bg-white text-[#1E3524]' : 'text-stone-600'
                        }`}
                      >
                        Archivo MP4/MOV
                      </button>
                      <button
                        type="button"
                        onClick={() => setUploadKind('instagram')}
                        className={`px-3 py-1 text-xs font-medium rounded-md ${
                          uploadKind === 'instagram'
                            ? 'bg-white text-[#1E3524]'
                            : 'text-stone-600'
                        }`}
                      >
                        Reel Instagram
                      </button>
                    </div>
                  </div>

                  {uploadKind === 'file' && (
                    <label className="flex flex-col items-center justify-center gap-1.5 p-4 border border-dashed border-stone-300 hover:border-[#233B29] rounded-lg bg-white cursor-pointer">
                      <Upload className="w-5 h-5 text-[#233B29]" aria-hidden="true" />
                      <span className="text-xs font-medium text-[#1E3524]">
                        {selectedVideoFile
                          ? `Archivo: ${selectedVideoFile.name}`
                          : 'Seleccionar vídeo (MP4, WebM o MOV · máx. 50 MB)'}
                      </span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        onChange={handleVideoFileSelect}
                        className="sr-only"
                      />
                    </label>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Título del vídeo
                      </label>
                      <input
                        type="text"
                        required
                        value={videoTitle}
                        onChange={(e) => setVideoTitle(e.target.value)}
                        placeholder="Ej. Cómo preparar gomashio en suribachi"
                        className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Plato o categoría
                      </label>
                      <select
                        value={videoCategory}
                        onChange={(e) => setVideoCategory(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"
                      >
                        {dishCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Enlace Instagram {uploadKind === 'instagram' ? '(obligatorio)' : '(opcional)'}
                      </label>
                      <input
                        type="url"
                        required={uploadKind === 'instagram'}
                        value={videoIgUrl}
                        onChange={(e) => setVideoIgUrl(e.target.value)}
                        placeholder="https://www.instagram.com/reel/..."
                        className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Nota breve (opcional)
                      </label>
                      <input
                        type="text"
                        value={videoNotes}
                        onChange={(e) => setVideoNotes(e.target.value)}
                        placeholder="Cocción lenta sin aceite..."
                        className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={uploadingVideo}
                      className="px-5 py-2 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg min-h-[40px] disabled:opacity-50"
                    >
                      {uploadingVideo ? 'Subiendo...' : 'Publicar vídeo en la web'}
                    </button>
                  </div>
                </form>

                {/* Existing videos list */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold text-stone-700">
                    Vídeos publicados actualmente ({videos.length})
                  </h4>
                  {videos.length === 0 ? (
                    <div className="p-6 text-center text-xs text-stone-500 bg-[#F9F8F6] border border-stone-200 rounded-lg flex items-center justify-center gap-2">
                      <Film className="w-4 h-4" aria-hidden="true" />
                      <span>Todavía no hay vídeos publicados.</span>
                    </div>
                  ) : (
                    <div className="divide-y divide-stone-200 border border-stone-200 rounded-xl bg-[#F9F8F6]">
                      {videos.map((v) => (
                        <div key={v.id} className="p-3.5 flex items-center justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-xs font-mono text-[#9A6B2F] truncate">
                              {v.kind === 'file' ? 'STORAGE MP4' : 'INSTAGRAM REEL'} · {v.category}
                            </p>
                            <p className="text-sm font-semibold text-[#1E3524] truncate">{v.title}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveVideo(v)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-red-700 hover:bg-red-50 border border-red-200 rounded-md shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Eliminar</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: COMMERCIAL OFFERS / TARIFAS */}
            {activeTab === 'offers' && (
              <form onSubmit={handleSaveOffers} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-stone-600">
                    Edita precios, descripciones, elementos incluidos o añade nuevas modalidades.
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAddOffer}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1E3524] bg-[#F1EFEA] hover:bg-stone-200 rounded-lg"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Nueva tarifa</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetOffers}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-600 border border-stone-300 rounded-lg"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Restaurar originales</span>
                    </button>
                    <button
                      type="submit"
                      disabled={savingOffers}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg disabled:opacity-50"
                    >
                      {savingOffers ? 'Guardando...' : 'Guardar tarifas'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {draftOffers.map((offer, idx) => (
                    <div
                      key={offer.id}
                      className="p-4 bg-[#F9F8F6] border border-stone-200 rounded-xl space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#9A6B2F]">
                          TARIFA {offer.index}
                        </span>
                        {draftOffers.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraftOffers((prev) => prev.filter((o) => o.id !== offer.id))
                            }
                            className="text-xs text-red-700 hover:underline"
                          >
                            Eliminar
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                        <div className="sm:col-span-3">
                          <label className="block text-xs font-semibold text-stone-700 mb-1">
                            Título
                          </label>
                          <input
                            type="text"
                            value={offer.title}
                            onChange={(e) => {
                              const next = [...draftOffers];
                              next[idx] = { ...next[idx], title: e.target.value };
                              setDraftOffers(next);
                            }}
                            className="w-full px-2.5 py-1.5 text-sm bg-white border border-stone-300 rounded-md"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">
                            Precio (€)
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={offer.priceEur}
                            onChange={(e) => {
                              const next = [...draftOffers];
                              next[idx] = {
                                ...next[idx],
                                priceEur: Math.max(1, Number(e.target.value) || 0),
                              };
                              setDraftOffers(next);
                            }}
                            className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-stone-300 rounded-md"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">
                            Etiqueta unidad
                          </label>
                          <input
                            type="text"
                            value={offer.unitLabel}
                            onChange={(e) => {
                              const next = [...draftOffers];
                              next[idx] = { ...next[idx], unitLabel: e.target.value };
                              setDraftOffers(next);
                            }}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-md"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">
                            Texto del botón
                          </label>
                          <input
                            type="text"
                            value={offer.ctaLabel}
                            onChange={(e) => {
                              const next = [...draftOffers];
                              next[idx] = { ...next[idx], ctaLabel: e.target.value };
                              setDraftOffers(next);
                            }}
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-md"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Resumen
                        </label>
                        <textarea
                          rows={2}
                          value={offer.summary}
                          onChange={(e) => {
                            const next = [...draftOffers];
                            next[idx] = { ...next[idx], summary: e.target.value };
                            setDraftOffers(next);
                          }}
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-md"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Puntos incluidos (uno por línea)
                        </label>
                        <textarea
                          rows={3}
                          value={offer.includes.join('\n')}
                          onChange={(e) => {
                            const next = [...draftOffers];
                            next[idx] = {
                              ...next[idx],
                              includes: e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            };
                            setDraftOffers(next);
                          }}
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-md"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </form>
            )}

            {/* TAB 5: ORDERS & SUBSCRIBERS */}
            {activeTab === 'orders' && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-sm font-semibold text-[#1E3524] mb-3">
                    Reservas y Pedidos ({bookings.length})
                  </h3>
                  {loadingAdminData ? (
                    <p className="text-sm text-stone-500 py-4">Cargando pedidos...</p>
                  ) : bookings.length === 0 ? (
                    <p className="text-sm text-stone-600 py-6 bg-[#F9F8F6] rounded-lg px-5 border border-stone-200">
                      Todavía no hay pedidos ni reservas registradas.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {bookings.map((b) => (
                        <div
                          key={b.id}
                          className="p-4 bg-[#F9F8F6] border border-stone-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm"
                        >
                          <div>
                            <p className="text-xs font-mono text-stone-500 tabular-nums">
                              {b.reference} · {b.totalEur} € · {b.paymentMethod.toUpperCase()}
                            </p>
                            <p className="mt-1 font-semibold text-[#1E3524]">
                              {b.customerName} — {b.offerTitle} (×{b.quantity})
                            </p>
                            <p className="text-xs text-stone-600">
                              {b.customerEmail} · {b.customerPhone}
                              {b.giftRecipient ? ` · Regalo para: ${b.giftRecipient}` : ''}
                            </p>
                            {b.notes && <p className="mt-1 text-xs text-stone-500">{b.notes}</p>}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <select
                              aria-label={`Estado de ${b.reference}`}
                              value={b.status}
                              onChange={(e) =>
                                handleStatusChange(b.id, e.target.value as BookingRecord['status'])
                              }
                              className="px-3 py-1.5 text-xs font-medium bg-white border border-stone-300 rounded-lg"
                            >
                              <option value="pendiente">Pendiente</option>
                              <option value="confirmado">Confirmado</option>
                              <option value="pagado">Pagado</option>
                              <option value="cancelado">Cancelado</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => handleDeleteBooking(b.id)}
                              aria-label={`Eliminar pedido ${b.reference}`}
                              className="p-2 text-stone-400 hover:text-red-700 rounded-lg"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Subscribers */}
                <div className="pt-6 border-t border-stone-200">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <h3 className="text-sm font-semibold text-[#1E3524]">
                      Lista Prioritaria ({subscribers.length})
                    </h3>
                    {subscribers.length > 0 && (
                      <button
                        type="button"
                        onClick={handleCopySubscribers}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1E3524] bg-[#F1EFEA] hover:bg-stone-200 rounded-lg"
                      >
                        {copiedEmails ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{copiedEmails ? 'Correos copiados' : 'Copiar lista'}</span>
                      </button>
                    )}
                  </div>

                  {subscribers.length === 0 ? (
                    <p className="text-sm text-stone-600 py-6 bg-[#F9F8F6] rounded-lg px-5 border border-stone-200">
                      Aún no hay correos registrados en la lista prioritaria.
                    </p>
                  ) : (
                    <div className="bg-[#F9F8F6] border border-stone-200 rounded-lg divide-y divide-stone-200">
                      {subscribers.map((sub) => (
                        <div
                          key={sub.id}
                          className="px-4 py-2.5 flex items-center justify-between text-sm"
                        >
                          <span className="font-medium text-stone-800">{sub.email}</span>
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-mono text-stone-500 tabular-nums">
                              {new Date(sub.createdAt).toLocaleDateString('es-ES')}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteSubscriber(sub.id)}
                              aria-label={`Eliminar ${sub.email}`}
                              className="p-1 text-stone-400 hover:text-red-700"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 6: SETTINGS (IG + PAYMENTS) */}
            {activeTab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="set-ig-handle"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      Usuario de Instagram
                    </label>
                    <input
                      id="set-ig-handle"
                      type="text"
                      value={draftSettings.instagramHandle}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, instagramHandle: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="set-ig-url"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      URL de Instagram
                    </label>
                    <input
                      id="set-ig-url"
                      type="url"
                      value={draftSettings.instagramUrl}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, instagramUrl: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="set-ig-bio"
                    className="block text-xs font-semibold text-stone-700 mb-1"
                  >
                    Descripción en la tarjeta de Instagram
                  </label>
                  <input
                    id="set-ig-bio"
                    type="text"
                    value={draftSettings.instagramBio}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, instagramBio: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="set-bizum"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      Teléfono para Bizum
                    </label>
                    <input
                      id="set-bizum"
                      type="text"
                      value={draftSettings.bizumPhone}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, bizumPhone: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="set-wa"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      WhatsApp con prefijo país (ej. 34612345678)
                    </label>
                    <input
                      id="set-wa"
                      type="text"
                      value={draftSettings.whatsappPhone}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, whatsappPhone: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="set-iban"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      IBAN bancario
                    </label>
                    <input
                      id="set-iban"
                      type="text"
                      value={draftSettings.iban}
                      onChange={(e) => setDraftSettings({ ...draftSettings, iban: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="set-pay"
                      className="block text-xs font-semibold text-stone-700 mb-1"
                    >
                      Enlace Stripe / PayPal (opcional)
                    </label>
                    <input
                      id="set-pay"
                      type="url"
                      value={draftSettings.stripeOrPaypalUrl}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, stripeOrPaypalUrl: e.target.value })
                      }
                      placeholder="https://buy.stripe.com/..."
                      className="w-full px-3 py-2 text-sm bg-[#F9F8F6] border border-stone-300 rounded-lg"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#233B29] hover:bg-[#192B1E] rounded-lg min-h-[40px] disabled:opacity-50"
                >
                  {savingSettings ? 'Guardando...' : 'Guardar ajustes en Supabase'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
