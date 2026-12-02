import { getSupabaseAdmin, requireAdmin, adminErrorResponse } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

/** GET /api/admin/submissions — list every submission, newest first. */
export async function GET(req: Request) {
  const auth = await requireAdmin(req);
  if (auth instanceof Response) return auth;

  try {
    const admin = getSupabaseAdmin();
    const { data, error } = await admin
      .from("bid_submissions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return adminErrorResponse(error.message, 500);
    return Response.json({ submissions: data ?? [] });
  } catch (err) {
    return adminErrorResponse(
      err instanceof Error ? err.message : "Unexpected error",
      500
    );
  }
}
