import { ZipArchive } from "archiver";
import { Readable } from "node:stream";
import {
  getSupabaseAdmin,
  requireAdmin,
  adminErrorResponse,
} from "@/lib/admin-auth";
import { BID_SUBMISSIONS_BUCKET } from "@/lib/supabase";
import {
  ALL_SLOTS,
  PATH_BY_KEY,
  buildManifest,
  slotFileName,
  zipFileName,
} from "@/lib/admin-files";

export const dynamic = "force-dynamic";

/** GET /api/admin/submissions/[id]/zip — streams all files as one ZIP archive. */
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

    const archive = new ZipArchive({ zlib: { level: 9 } });
    archive.on("warning", () => {});
    archive.on("error", () => {});

    // Gather all files first so failures are reported inside the archive.
    const pending: { name: string; blob: Blob }[] = [];
    const failures: string[] = [];
    for (let i = 0; i < ALL_SLOTS.length; i++) {
      const slot = ALL_SLOTS[i];
      const path = row[PATH_BY_KEY[slot.key]];
      if (!path) continue;
      const { data: blob, error: dlError } = await admin.storage
        .from(BID_SUBMISSIONS_BUCKET)
        .download(path);
      if (dlError || !blob) {
        failures.push(`${slot.label}: ${dlError?.message ?? "download failed"}`);
        continue;
      }
      pending.push({ name: slotFileName(i, slot.label, path), blob });
    }

    for (const { name, blob } of pending) {
      archive.append(Buffer.from(await blob.arrayBuffer()), { name });
    }
    archive.append(buildManifest(row), { name: "submission-details.txt" });
    if (failures.length > 0) {
      archive.append(
        "The following files could not be downloaded:\n" + failures.join("\n"),
        { name: "download-errors.txt" }
      );
    }

    // Stream the archive; catch the finalize promise to avoid unhandled rejections.
    void archive.finalize().catch(() => {});

    return new Response(Readable.toWeb(archive) as unknown as ReadableStream, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${zipFileName(row)}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return adminErrorResponse(
      err instanceof Error ? err.message : "Unexpected error",
      500
    );
  }
}
