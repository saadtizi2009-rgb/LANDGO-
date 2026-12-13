import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { PublicConfig } from '../types';

let cachedConfig: PublicConfig | null = null;
let supabaseInstance: SupabaseClient | null = null;

export async function fetchPublicConfig(): Promise<PublicConfig> {
  if (cachedConfig) return cachedConfig;
  try {
    const res = await fetch('/api/public-config');
    if (res.ok) {
      cachedConfig = (await res.json()) as PublicConfig;
      return cachedConfig;
    }
  } catch (err) {
    console.warn('Could not load public config:', err);
  }
  return {
    supabaseConfigured: false,
    supabaseUrl: '',
    supabaseAnonKey: '',
    settings: {
      adsense_publisher_id: '',
      adsense_enabled: false,
      adsense_slots: { homepage: '', blog: '', article: '', educational: '' },
      ai_default_language: 'ar',
      ai_image_quality: 'high',
    },
  };
}

export async function getSupabaseClient(): Promise<SupabaseClient | null> {
  if (supabaseInstance) return supabaseInstance;
  const config = await fetchPublicConfig();
  const url = config.supabaseUrl || (import.meta.env.VITE_SUPABASE_URL as string) || '';
  const key = config.supabaseAnonKey || (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || '';
  if (!url || !key) return null;

  supabaseInstance = createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
  return supabaseInstance;
}

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const client = await getSupabaseClient();
  if (!client) {
    throw new Error('Supabase authentication is not configured.');
  }
  const { data } = await client.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new Error('Please sign in to perform this action.');
  }

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(input, { ...init, headers });
}
