import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-only helpers for the /admin portal.
 * NEVER import this file from a client component — the service_role key must
 * stay on the server.
 */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

/** Emails allowed to use the admin portal (comma-separated env, with default). */
export const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "support@hiqos.net")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

/** True when the service_role key is present (needed for all admin reads). */
export const SERVICE_ROLE_CONFIGURED =
  typeof serviceKey === "string" && serviceKey.length > 0;

/**
 * service_role client — bypasses RLS. Server-only by convention: this module
 * must never be imported from client code.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (!url || !serviceKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not set. Add it to .env.local (Dashboard → Project Settings → API → service_role) and restart the server."
    );
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Extracts the bearer token from an Authorization header, if present. */
export function bearerToken(req: Request): string | null {
  const header = req.headers.get("authorization") || "";
  return header.toLowerCase().startsWith("bearer ")
    ? header.slice(7).trim() || null
    : null;
}

/**
 * Verifies a Supabase Auth access token belongs to a confirmed user whose
 * email is on the admin allowlist. Returns the email, or null when invalid.
 */
export async function verifyAdminToken(
  token: string | null
): Promise<string | null> {
  if (!token || !url || !anonKey) return null;
  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;
  const email = data.user.email?.toLowerCase() ?? null;
  if (!email || !ADMIN_EMAILS.includes(email)) return null;
  return email;
}

/** Shared JSON error response for admin API routes. */
export function adminErrorResponse(message: string, status: number): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/** Wraps a handler with admin-token verification. */
export async function requireAdmin(
  req: Request
): Promise<{ email: string } | Response> {
  const email = await verifyAdminToken(bearerToken(req));
  if (!email) return adminErrorResponse("Unauthorized", 401);
  if (!SERVICE_ROLE_CONFIGURED) {
    return adminErrorResponse(
      "SUPABASE_SERVICE_ROLE_KEY is not configured on the server.",
      503
    );
  }
  return { email };
}
