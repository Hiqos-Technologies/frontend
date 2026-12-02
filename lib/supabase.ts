import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Private storage bucket created by supabase/schema.sql */
export const BID_SUBMISSIONS_BUCKET = "bid-submissions";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * True once both env vars are present. Used to render a setup notice
 * instead of crashing when credentials have not been added yet.
 */
export const SUPABASE_CONFIGURED =
  typeof supabaseUrl === "string" &&
  supabaseUrl.length > 0 &&
  typeof supabaseAnonKey === "string" &&
  supabaseAnonKey.length > 0;

let cachedClient: SupabaseClient | null = null;

/**
 * Anon-key client — safe in the browser and on the server.
 * RLS (supabase/schema.sql) allows INSERTs only: no reads, updates or deletes.
 */
export function getSupabaseClient(): SupabaseClient {
  if (!SUPABASE_CONFIGURED) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local (see supabase/schema.sql)."
    );
  }
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl as string, supabaseAnonKey as string, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cachedClient;
}
