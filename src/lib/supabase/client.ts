import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Lazy proxy client: throws a friendly message only when actually used,
// so the app can still render the login screen without env vars set.
const missingEnv = !url || !anonKey;

const realClient: SupabaseClient | null = missingEnv
  ? null
  : createClient(url!, anonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });

export const supabase: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_t, prop) {
    if (!realClient) {
      throw new Error(
        "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local",
      );
    }
    // @ts-expect-error - proxy passthrough
    return realClient[prop];
  },
});

export const isSupabaseConfigured = (): boolean => !missingEnv;
