import { createClient } from '@supabase/supabase-js';

/**
 * Supabase istemci yapılandırması.
 * Öncelikli olarak VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY ortam değişkenleri kullanılır.
 * GitHub Pages gibi statik derleme ortamlarında varsayılan herkese açık (anon) proje ayarları devreye girer.
 */
const DEFAULT_SUPABASE_URL = 'https://gyucjnqmcyjsssvyohod.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd5dWNqbnFtY3lqc3NzdnlvaG9kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgxMzI2ODQsImV4cCI6MjExMzcwODY4NH0.PMNNBrn4QcXSLY36MnhAHPE7bvRw_duN0QSyUIlXTzQ';

function normalizeSupabaseUrl(raw: string): string {
  return raw.trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
}

export const SUPABASE_URL = normalizeSupabaseUrl(
  import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL
);

export const SUPABASE_ANON_KEY = (
  import.meta.env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY
).trim();

export const SUPABASE_PROJECT_ID = 'gyucjnqmcyjsssvyohod';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

export function isSchemaMissingError(message?: string): boolean {
  if (!message) return false;
  const lower = message.toLowerCase();
  return (
    lower.includes('could not find the function') ||
    lower.includes('does not exist') ||
    lower.includes('schema cache') ||
    lower.includes('pgrst202')
  );
}
