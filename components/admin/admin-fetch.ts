"use client";

import { getSupabaseClient } from "@/lib/supabase";

async function accessToken(): Promise<string | null> {
  const { data } = await getSupabaseClient().auth.getSession();
  return data.session?.access_token ?? null;
}

/** JSON fetch with the admin bearer token; redirects to login on 401. */
export async function adminFetch<T>(input: string): Promise<T> {
  const token = await accessToken();
  const res = await fetch(input, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });
  if (res.status === 401) {
    // Intentional hard redirect from a non-component module: clears all
    // client state and lands on the login screen.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/admin/login";
    throw new Error("Session expired — redirecting to login…");
  }
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      message = (JSON.parse(await res.text()) as { error?: string }).error || message;
    } catch {
      /* keep default */
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

/** Triggers a browser download of an admin endpoint (e.g. the ZIP route). */
export async function adminDownload(url: string, fallbackName: string): Promise<void> {
  const token = await accessToken();
  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      message = (JSON.parse(await res.text()) as { error?: string }).error || message;
    } catch {
      /* keep default */
    }
    throw new Error(message);
  }
  const blob = await res.blob();
  const header = res.headers.get("content-disposition") || "";
  const match = header.match(/filename="?([^";]+)"?/);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = match?.[1] ?? fallbackName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
}
