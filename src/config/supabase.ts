function normalizeSupabaseUrl(rawUrl: string): string {
  return rawUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
}

export const SUPABASE_URL = normalizeSupabaseUrl(
  import.meta.env.VITE_SUPABASE_URL || 'https://gtsymhfngvkevnybkjci.supabase.co'
);

export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_PuhiD_WAyy6TeTzQMjh_AQ_-zQh9jlB';

export const SUPABASE_MEDIA_BUCKET = 'media';
