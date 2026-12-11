-- ============================================================================
-- COCINA MACROBIÓTICA Y ENERGÉTICA · MARÍA DE LOS ÁNGELES MARCOS
-- Esquema completo de Base de Datos, Políticas RLS y Storage para Supabase
-- Ejecutar íntegramente en: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. ADMINISTRACIÓN Y CONTROL DE ACCESO (Única creadora autorizada)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin reads own record" ON public.admin_users;
CREATE POLICY "Admin reads own record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.has_admin_registered()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.admin_users);
$$;

CREATE OR REPLACE FUNCTION public.claim_admin_access()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid;
  v_email text;
  v_count integer;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Debes iniciar sesión primero.';
  END IF;

  LOCK TABLE public.admin_users IN EXCLUSIVE MODE;

  SELECT count(*) INTO v_count FROM public.admin_users;
  IF v_count = 0 THEN
    SELECT email INTO v_email FROM auth.users WHERE id = v_uid;
    INSERT INTO public.admin_users (user_id, email)
    VALUES (v_uid, COALESCE(v_email, 'admin'));
    RETURN true;
  END IF;

  RETURN EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = v_uid);
END;
$$;

REVOKE ALL ON FUNCTION public.has_admin_registered() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_admin_registered() TO anon, authenticated;

REVOKE ALL ON FUNCTION public.claim_admin_access() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_admin_access() TO authenticated;

-- ----------------------------------------------------------------------------
-- 2. AJUSTES DEL SITIO (Instagram, Bizum, WhatsApp, IBAN y enlace de pago)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  instagram_handle text NOT NULL DEFAULT '@mariadelosangeles.macrobiotica',
  instagram_url text NOT NULL DEFAULT 'https://www.instagram.com/',
  instagram_bio text NOT NULL DEFAULT 'Recetas de temporada, cocciones energéticas y vida diaria en Barcelona.',
  bizum_phone text NOT NULL DEFAULT '+34 600 000 000',
  whatsapp_phone text NOT NULL DEFAULT '34600000000',
  iban text NOT NULL DEFAULT 'ES00 0000 0000 0000 0000 0000',
  stripe_or_paypal_url text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.site_settings (id) VALUES (1)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public reads site settings" ON public.site_settings;
CREATE POLICY "Public reads site settings"
  ON public.site_settings
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin updates site settings" ON public.site_settings;
CREATE POLICY "Admin updates site settings"
  ON public.site_settings
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. GALERÍA DE VÍDEOS Y REELS DE INSTAGRAM
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('file', 'instagram')),
  storage_path text,
  video_url text,
  instagram_url text,
  notes text,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS videos_created_at_idx ON public.videos (created_at DESC);

ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public reads published videos" ON public.videos;
CREATE POLICY "Public reads published videos"
  ON public.videos
  FOR SELECT
  TO anon, authenticated
  USING (published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin manages videos" ON public.videos;
CREATE POLICY "Admin manages videos"
  ON public.videos
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. RESERVAS, ASESORÍAS, PACK DIGITAL Y TARJETAS REGALO
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  offer_id text NOT NULL,
  offer_title text NOT NULL,
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 10),
  total_eur integer NOT NULL CHECK (total_eur > 0),
  discount_applied boolean NOT NULL DEFAULT false,
  payment_method text NOT NULL CHECK (payment_method IN ('bizum', 'transferencia', 'tarjeta')),
  gift_recipient text,
  notes text,
  status text NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'confirmado', 'pagado', 'cancelado')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS bookings_created_at_idx ON public.bookings (created_at DESC);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public creates valid bookings" ON public.bookings;
CREATE POLICY "Public creates valid bookings"
  ON public.bookings
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(customer_name)) >= 2
    AND customer_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    AND char_length(regexp_replace(customer_phone, '\D', '', 'g')) >= 9
    AND quantity BETWEEN 1 AND 10
    AND total_eur > 0
  );

DROP POLICY IF EXISTS "Admin manages bookings" ON public.bookings;
CREATE POLICY "Admin manages bookings"
  ON public.bookings
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin updates bookings" ON public.bookings;
CREATE POLICY "Admin updates bookings"
  ON public.bookings
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin deletes bookings" ON public.bookings;
CREATE POLICY "Admin deletes bookings"
  ON public.bookings
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. LISTA PRIORITARIA DE PRÓXIMOS TALLERES (NEWSLETTER)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public subscribes to newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Public subscribes to newsletter"
  ON public.newsletter_subscribers
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');

DROP POLICY IF EXISTS "Admin reads newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Admin reads newsletter"
  ON public.newsletter_subscribers
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin deletes newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Admin deletes newsletter"
  ON public.newsletter_subscribers
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. SUPABASE STORAGE: BUCKET PÚBLICO PARA VÍDEOS E IMÁGENES ("media")
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media',
  'media',
  true,
  52428800,
  ARRAY[
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'image/jpeg',
    'image/png',
    'image/webp'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public views media files" ON storage.objects;
CREATE POLICY "Public views media files"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'media');

DROP POLICY IF EXISTS "Admin uploads media files" ON storage.objects;
CREATE POLICY "Admin uploads media files"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin updates media files" ON storage.objects;
CREATE POLICY "Admin updates media files"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'media' AND public.is_admin())
  WITH CHECK (bucket_id = 'media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin deletes media files" ON storage.objects;
CREATE POLICY "Admin deletes media files"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'media' AND public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. CMS DE CONTENIDOS EDITABLES (Portada, Textos, Recetas, Fotos y Tarifas)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cms_blocks (
  key text PRIMARY KEY,
  payload jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.cms_blocks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public reads cms blocks" ON public.cms_blocks;
CREATE POLICY "Public reads cms blocks"
  ON public.cms_blocks
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin manages cms blocks" ON public.cms_blocks;
CREATE POLICY "Admin manages cms blocks"
  ON public.cms_blocks
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
