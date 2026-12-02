import { getSupabaseAdmin, requireAdmin, adminErrorResponse } from "@/lib/admin-auth";
import { BID_SUBMISSIONS_BUCKET } from "@/lib/supabase";
import { ALL_SLOTS, PATH_BY_KEY } from "@/lib/admin-files";

export const dynamic = "force-dynamic";

/** GET /api/admin/submissions/[id] — full row + signed download URLs per file. */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(req);
  if (auth instanceof Response) return auth;
  const { id } = await params;

  try {
    const admin = getSupabaseAdmin();
    const { data: row, error } = await admin
      .from("bid_submissions")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !row) return adminErrorResponse("Submission not found", 404);

    // Build a signed, download-forced URL (1 hour) for every file.
    const files: { key: string; label: string; path: string; url: string }[] = [];
    for (const slot of ALL_SLOTS) {
      const path = row[PATH_BY_KEY[slot.key]];
      if (!path) continue;
      const { data: signed, error: signError } = await admin.storage
        .from(BID_SUBMISSIONS_BUCKET)
        .createSignedUrl(path, 3600, { download: true });
      if (signError || !signed?.signedUrl) {
        files.push({ key: slot.key, label: slot.label, path, url: "" });
        continue;
      }
      const link = signed.signedUrl.startsWith("http")
        ? signed.signedUrl
        : `${process.env.NEXT_PUBLIC_SUPABASE_URL}${signed.signedUrl}`;
      files.push({ key: slot.key, label: slot.label, path, url: link });
    }

    return Response.json({ submission: row, files });
  } catch (err) {
    return adminErrorResponse(
      err instanceof Error ? err.message : "Unexpected error",
      500
    );
  }
}
