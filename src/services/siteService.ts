import { SUPABASE_MEDIA_BUCKET } from '../config/supabase';
import {
  COMMERCIAL_OFFERS,
  CommercialOffer,
  RECIPES,
  Recipe,
  WORKSHOP_INFO,
} from '../data/workshopData';
import { sanitizeHttpUrl } from '../lib/sanitize';
import { supabase } from '../lib/supabaseClient';

export interface HeroKpiItem {
  value: string;
  label: string;
}

export interface HeroCmsConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  facilitator: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  posterPath: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  kpis: HeroKpiItem[];
}

export const DEFAULT_HERO_CONFIG: HeroCmsConfig = {
  eyebrow: `Barcelona · ${WORKSHOP_INFO.venue} · ${WORKSHOP_INFO.date}`,
  title: WORKSHOP_INFO.title,
  subtitle: WORKSHOP_INFO.subtitle,
  description:
    'Un puente directo entre el equilibrio Yin-Yang de George Ohsawa, la trofología mediterránea del Profesor Nicolás Capo y los Cinco Elementos de Montse Bradford.',
  facilitator: WORKSHOP_INFO.facilitator,
  date: WORKSHOP_INFO.date,
  time: WORKSHOP_INFO.time,
  venue: WORKSHOP_INFO.venue,
  address: WORKSHOP_INFO.address,
  posterPath: WORKSHOP_INFO.posterPath,
  primaryCtaLabel: 'Reservar Plaza',
  secondaryCtaLabel: 'Explorar las 15 elaboraciones',
  kpis: [
    { value: '5 horas', label: 'Práctica guiada en cocina y degustación' },
    { value: '15 recetas', label: 'Elaboraciones de otoño e invierno' },
    { value: '20 plazas', label: '5 grupos de 4 personas · Dossier incluido' },
    { value: '3 pilares', label: 'Ohsawa · Prof. Nicolás Capo · Montse Bradford' },
  ],
};

export interface CmsContentState {
  hero: HeroCmsConfig;
  recipes: Recipe[];
  offers: CommercialOffer[];
}

export const DEFAULT_CMS_CONTENT: CmsContentState = {
  hero: DEFAULT_HERO_CONFIG,
  recipes: RECIPES,
  offers: COMMERCIAL_OFFERS,
};

export function sanitizeAssetOrHttpUrl(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  return sanitizeHttpUrl(trimmed) ?? undefined;
}

export interface SiteSettings {
  instagramHandle: string;
  instagramUrl: string;
  instagramBio: string;
  bizumPhone: string;
  whatsappPhone: string;
  iban: string;
  stripeOrPaypalUrl: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  instagramHandle: '@mariadelosangeles.macrobiotica',
  instagramUrl: 'https://www.instagram.com/',
  instagramBio: 'Recetas de temporada, cocciones energéticas y vida diaria en Barcelona.',
  bizumPhone: '+34 600 000 000',
  whatsappPhone: '34600000000',
  iban: 'ES00 0000 0000 0000 0000 0000',
  stripeOrPaypalUrl: '',
};

export interface VideoRecord {
  id: string;
  title: string;
  category: string;
  kind: 'file' | 'instagram';
  storagePath?: string | null;
  videoUrl?: string | null;
  instagramUrl?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface BookingRecord {
  id?: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  offerId: string;
  offerTitle: string;
  quantity: number;
  totalEur: number;
  discountApplied: boolean;
  paymentMethod: 'bizum' | 'transferencia' | 'tarjeta';
  giftRecipient?: string | null;
  notes?: string | null;
  status: 'pendiente' | 'confirmado' | 'pagado' | 'cancelado';
  createdAt: string;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  createdAt: string;
}

export interface AuthState {
  userEmail: string | null;
  isAdmin: boolean;
  hasAdminRegistered: boolean;
  schemaReady: boolean;
}

export async function getAuthState(): Promise<AuthState> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    const { data: hasAdmin, error: hasAdminError } = await supabase.rpc('has_admin_registered');
    if (hasAdminError) {
      return {
        userEmail: session?.user?.email ?? null,
        isAdmin: false,
        hasAdminRegistered: false,
        schemaReady: false,
      };
    }

    let isAdmin = false;
    if (session?.user) {
      const { data: adminCheck } = await supabase.rpc('is_admin');
      isAdmin = Boolean(adminCheck);
    }

    return {
      userEmail: session?.user?.email ?? null,
      isAdmin,
      hasAdminRegistered: Boolean(hasAdmin),
      schemaReady: true,
    };
  } catch {
    return {
      userEmail: null,
      isAdmin: false,
      hasAdminRegistered: false,
      schemaReady: false,
    };
  }
}

export async function signInCreator(
  email: string,
  password: string
): Promise<{ ok: boolean; isAdmin: boolean; message?: string }> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.user) {
    return {
      ok: false,
      isAdmin: false,
      message: error?.message || 'Credenciales incorrectas.',
    };
  }

  const { data: claimed, error: claimError } = await supabase.rpc('claim_admin_access');
  if (claimError) {
    return {
      ok: true,
      isAdmin: false,
      message: 'Sesión iniciada, pero falta ejecutar el SQL de administración en Supabase.',
    };
  }

  if (!claimed) {
    await supabase.auth.signOut();
    return {
      ok: false,
      isAdmin: false,
      message: 'Esta cuenta no tiene permisos de administración.',
    };
  }

  return { ok: true, isAdmin: true };
}

export async function registerFirstCreator(
  email: string,
  password: string
): Promise<{ ok: boolean; needsEmailConfirm?: boolean; message?: string }> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  if (!data.session) {
    return {
      ok: true,
      needsEmailConfirm: true,
      message:
        'Cuenta creada. Revisa tu correo para confirmar el registro y luego inicia sesión aquí.',
    };
  }

  const { data: claimed, error: claimError } = await supabase.rpc('claim_admin_access');
  if (claimError || !claimed) {
    return {
      ok: false,
      message: claimError?.message || 'Ya existe una cuenta de administradora registrada.',
    };
  }

  return { ok: true };
}

export async function signOutCreator(): Promise<void> {
  await supabase.auth.signOut();
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (error || !data) return DEFAULT_SITE_SETTINGS;

    return {
      instagramHandle: data.instagram_handle || DEFAULT_SITE_SETTINGS.instagramHandle,
      instagramUrl: sanitizeHttpUrl(data.instagram_url) || DEFAULT_SITE_SETTINGS.instagramUrl,
      instagramBio: data.instagram_bio || DEFAULT_SITE_SETTINGS.instagramBio,
      bizumPhone: data.bizum_phone || DEFAULT_SITE_SETTINGS.bizumPhone,
      whatsappPhone: data.whatsapp_phone || DEFAULT_SITE_SETTINGS.whatsappPhone,
      iban: data.iban || DEFAULT_SITE_SETTINGS.iban,
      stripeOrPaypalUrl: sanitizeHttpUrl(data.stripe_or_paypal_url) || '',
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<SiteSettings> {
  const cleanHandle = settings.instagramHandle.trim() || DEFAULT_SITE_SETTINGS.instagramHandle;
  const normalizedHandle = cleanHandle.startsWith('@') ? cleanHandle : `@${cleanHandle}`;
  const cleanIgUrl =
    sanitizeHttpUrl(settings.instagramUrl) ||
    `https://www.instagram.com/${normalizedHandle.replace(/^@/, '')}/`;
  const cleanPayUrl = sanitizeHttpUrl(settings.stripeOrPaypalUrl) || '';
  const cleanWa = settings.whatsappPhone.replace(/[^\d]/g, '') || DEFAULT_SITE_SETTINGS.whatsappPhone;

  const payload = {
    id: 1,
    instagram_handle: normalizedHandle,
    instagram_url: cleanIgUrl,
    instagram_bio: settings.instagramBio.trim() || DEFAULT_SITE_SETTINGS.instagramBio,
    bizum_phone: settings.bizumPhone.trim() || DEFAULT_SITE_SETTINGS.bizumPhone,
    whatsapp_phone: cleanWa,
    iban: settings.iban.trim() || DEFAULT_SITE_SETTINGS.iban,
    stripe_or_paypal_url: cleanPayUrl,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from('site_settings').upsert(payload);
  if (error) {
    throw new Error(error.message);
  }

  return {
    instagramHandle: payload.instagram_handle,
    instagramUrl: payload.instagram_url,
    instagramBio: payload.instagram_bio,
    bizumPhone: payload.bizum_phone,
    whatsappPhone: payload.whatsapp_phone,
    iban: payload.iban,
    stripeOrPaypalUrl: payload.stripe_or_paypal_url,
  };
}

export async function fetchPublishedVideos(): Promise<VideoRecord[]> {
  try {
    const { data, error } = await supabase
      .from('videos')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false });

    if (error || !data) return [];

    return data.map((row) => ({
      id: row.id,
      title: row.title,
      category: row.category,
      kind: row.kind,
      storagePath: row.storage_path,
      videoUrl: sanitizeHttpUrl(row.video_url) ?? null,
      instagramUrl: sanitizeHttpUrl(row.instagram_url) ?? null,
      notes: row.notes,
      createdAt: row.created_at,
    }));
  } catch {
    return [];
  }
}

export async function uploadAndPublishVideo(input: {
  title: string;
  category: string;
  kind: 'file' | 'instagram';
  file?: File | null;
  instagramUrl?: string;
  notes?: string;
}): Promise<VideoRecord> {
  let storagePath: string | null = null;
  let videoUrl: string | null = null;

  if (input.kind === 'file') {
    if (!input.file) {
      throw new Error('Selecciona un archivo de vídeo válido.');
    }
    const safeExt = input.file.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'mp4';
    const filePath = `videos/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

    const { error: uploadError } = await supabase.storage
      .from(SUPABASE_MEDIA_BUCKET)
      .upload(filePath, input.file, {
        cacheControl: '3600',
        upsert: false,
        contentType: input.file.type || 'video/mp4',
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data: urlData } = supabase.storage
      .from(SUPABASE_MEDIA_BUCKET)
      .getPublicUrl(filePath);

    storagePath = filePath;
    videoUrl = urlData.publicUrl;
  }

  const safeIgUrl = sanitizeHttpUrl(input.instagramUrl) ?? null;

  const { data, error } = await supabase
    .from('videos')
    .insert({
      title: input.title.trim(),
      category: input.category,
      kind: input.kind,
      storage_path: storagePath,
      video_url: videoUrl,
      instagram_url: safeIgUrl,
      notes: input.notes?.trim() || null,
      published: true,
    })
    .select()
    .single();

  if (error || !data) {
    if (storagePath) {
      await supabase.storage.from(SUPABASE_MEDIA_BUCKET).remove([storagePath]);
    }
    throw new Error(error?.message || 'No se pudo publicar el vídeo.');
  }

  return {
    id: data.id,
    title: data.title,
    category: data.category,
    kind: data.kind,
    storagePath: data.storage_path,
    videoUrl: sanitizeHttpUrl(data.video_url) ?? null,
    instagramUrl: sanitizeHttpUrl(data.instagram_url) ?? null,
    notes: data.notes,
    createdAt: data.created_at,
  };
}

export async function deletePublishedVideo(video: VideoRecord): Promise<void> {
  if (video.storagePath) {
    await supabase.storage.from(SUPABASE_MEDIA_BUCKET).remove([video.storagePath]);
  }
  const { error } = await supabase.from('videos').delete().eq('id', video.id);
  if (error) {
    throw new Error(error.message);
  }
}

export async function createBookingRecord(
  booking: Omit<BookingRecord, 'id' | 'status' | 'createdAt'>
): Promise<{ savedInCloud: boolean }> {
  try {
    const { error } = await supabase.from('bookings').insert({
      reference: booking.reference,
      customer_name: booking.customerName,
      customer_email: booking.customerEmail,
      customer_phone: booking.customerPhone,
      offer_id: booking.offerId,
      offer_title: booking.offerTitle,
      quantity: booking.quantity,
      total_eur: booking.totalEur,
      discount_applied: booking.discountApplied,
      payment_method: booking.paymentMethod,
      gift_recipient: booking.giftRecipient || null,
      notes: booking.notes || null,
      status: 'pendiente',
    });

    return { savedInCloud: !error };
  } catch {
    return { savedInCloud: false };
  }
}

export async function fetchAllBookings(): Promise<BookingRecord[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    reference: row.reference,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    offerId: row.offer_id,
    offerTitle: row.offer_title,
    quantity: row.quantity,
    totalEur: row.total_eur,
    discountApplied: row.discount_applied,
    paymentMethod: row.payment_method,
    giftRecipient: row.gift_recipient,
    notes: row.notes,
    status: row.status,
    createdAt: row.created_at,
  }));
}

export async function updateBookingStatus(
  id: string,
  status: BookingRecord['status']
): Promise<void> {
  const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteBookingRecord(id: string): Promise<void> {
  const { error } = await supabase.from('bookings').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteSubscriberRecord(id: string): Promise<void> {
  const { error } = await supabase.from('newsletter_subscribers').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function subscribeNewsletterEmail(
  email: string
): Promise<{ ok: boolean; alreadyExists?: boolean; message?: string }> {
  const cleaned = email.trim().toLowerCase();
  const { error } = await supabase.from('newsletter_subscribers').insert({ email: cleaned });

  if (error) {
    if (error.code === '23505') {
      return { ok: true, alreadyExists: true };
    }
    return { ok: false, message: error.message };
  }
  return { ok: true };
}

export async function fetchNewsletterSubscribers(): Promise<SubscriberRecord[]> {
  const { data, error } = await supabase
    .from('newsletter_subscribers')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id,
    email: row.email,
    createdAt: row.created_at,
  }));
}

export async function uploadImageFileToStorage(
  file: File,
  folder: 'covers' | 'dishes'
): Promise<{ storagePath: string; publicUrl: string }> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Formato no válido. Usa una imagen JPG, PNG o WebP.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('La imagen supera el máximo recomendado de 10 MB.');
  }

  const safeExt =
    file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const filePath = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  const { error: uploadError } = await supabase.storage
    .from(SUPABASE_MEDIA_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data: urlData } = supabase.storage
    .from(SUPABASE_MEDIA_BUCKET)
    .getPublicUrl(filePath);

  return {
    storagePath: filePath,
    publicUrl: urlData.publicUrl,
  };
}

export async function fetchCmsContent(): Promise<CmsContentState> {
  try {
    const { data, error } = await supabase.from('cms_blocks').select('key, payload');
    if (error || !data || data.length === 0) {
      return DEFAULT_CMS_CONTENT;
    }

    let hero = DEFAULT_HERO_CONFIG;
    let recipes = RECIPES;
    let offers = COMMERCIAL_OFFERS;

    for (const row of data) {
      if (row.key === 'hero' && row.payload && typeof row.payload === 'object') {
        const raw = row.payload as Partial<HeroCmsConfig>;
        hero = {
          ...DEFAULT_HERO_CONFIG,
          ...raw,
          posterPath:
            sanitizeAssetOrHttpUrl(raw.posterPath) ?? DEFAULT_HERO_CONFIG.posterPath,
          kpis:
            Array.isArray(raw.kpis) && raw.kpis.length === 4
              ? raw.kpis.map((item, idx) => ({
                  value: String(item?.value ?? DEFAULT_HERO_CONFIG.kpis[idx].value),
                  label: String(item?.label ?? DEFAULT_HERO_CONFIG.kpis[idx].label),
                }))
              : DEFAULT_HERO_CONFIG.kpis,
        };
      } else if (row.key === 'recipes' && Array.isArray(row.payload)) {
        const parsed = (row.payload as Recipe[])
          .filter((r) => r && typeof r.title === 'string' && typeof r.id === 'number')
          .map((r) => ({
            ...r,
            image: sanitizeAssetOrHttpUrl(r.image),
            ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
            steps: Array.isArray(r.steps) ? r.steps : [],
          }));
        if (parsed.length > 0) {
          recipes = parsed;
        }
      } else if (row.key === 'offers' && Array.isArray(row.payload)) {
        const parsed = (row.payload as CommercialOffer[]).filter(
          (o) => o && typeof o.id === 'string' && typeof o.title === 'string'
        );
        if (parsed.length > 0) {
          offers = parsed;
        }
      }
    }

    return { hero, recipes, offers };
  } catch {
    return DEFAULT_CMS_CONTENT;
  }
}

export async function saveCmsBlock(
  key: 'hero' | 'recipes' | 'offers',
  payload: unknown
): Promise<void> {
  const { error } = await supabase.from('cms_blocks').upsert({
    key,
    payload,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    throw new Error(error.message);
  }
}

