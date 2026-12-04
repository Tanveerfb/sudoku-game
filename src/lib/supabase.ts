import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { clientEnv } from '@/lib/env';

let client: SupabaseClient | undefined;

/**
 * The browser's Supabase client, made on first use. It keeps the anonymous session in this
 * device's storage, so the same player — and later the same Tinker Arcade account — owns
 * every score posted from here.
 */
export function supabaseBrowser(): SupabaseClient {
  if (client) return client;
  const env = clientEnv();
  client = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true },
  });
  return client;
}
