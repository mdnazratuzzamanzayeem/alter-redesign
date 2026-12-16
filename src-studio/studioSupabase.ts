import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isStudioAuthConfigured = Boolean(
  supabaseUrl && supabaseUrl.trim() && supabaseAnonKey && supabaseAnonKey.trim()
);

export const apiBaseUrl = ((import.meta.env.VITE_API_BASE_URL as string | undefined) || '').replace(
  /\/+$/,
  ''
);

let client: SupabaseClient | null = null;

/**
 * Browser Supabase client for Alter Studio ONLY.
 * Uses strictly the publishable anon key for Google OAuth (PKCE) + TOTP MFA.
 * Never place SUPABASE_SERVICE_ROLE_KEY or DB credentials in this module.
 * All database tables use default-deny RLS; data flows strictly through Express.
 */
export function getStudioSupabase(): SupabaseClient | null {
  if (!isStudioAuthConfigured) return null;
  if (!client) {
    client = createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        flowType: 'pkce',
        detectSessionInUrl: true,
        autoRefreshToken: true,
        persistSession: true,
      },
    });
  }
  return client;
}
