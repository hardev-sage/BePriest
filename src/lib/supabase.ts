import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

/** Mock mode is on when explicitly requested or when Supabase is not configured. */
export const isMockMode =
  process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true" || !isSupabaseConfigured;

let client: SupabaseClient | null = null;

/** The only place a Supabase client is created. Uses the anon key; RLS applies. */
export function getSupabase(): SupabaseClient {
  if (!url || !anonKey) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  client ??= createClient(url, anonKey);
  return client;
}
