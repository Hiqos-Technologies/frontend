"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Archive, Eye, Loader2, LogOut } from "lucide-react";
import { useAdminSession } from "@/components/admin/use-admin-session";
import { adminDownload, adminFetch } from "@/components/admin/admin-fetch";
import { AdminLoading } from "@/components/admin/admin-loading";
import type { SubmissionRow } from "@/components/admin/admin-types";

export default function AdminBidsListPage() {
  const { session, loading } = useAdminSession();
  const router = useRouter();
  const [rows, setRows] = useState<SubmissionRow[] | null>(null);
  const [rowsLoading, setRowsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [zippingId, setZippingId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !session) router.replace("/admin/login");
  }, [loading, session, router]);

  useEffect(() => {
    if (!session) return;
    adminFetch<{ submissions: SubmissionRow[] }>("/api/admin/submissions")
      .then((d) => setRows(d.submissions))
      .catch((e: Error) => setError(e.message))
      .finally(() => setRowsLoading(false));
  }, [session]);

  async function handleZip(r: SubmissionRow) {
    setZippingId(r.id);
    setError(null);
    try {
      await adminDownload(
        `/api/admin/submissions/${r.id}/zip`,
        `${r.company_name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.zip`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Download failed");
    }
    setZippingId(null);
  }

  if (loading) {
    return <AdminLoading label="Checking session…" />;
  }
  if (!session) {
    return <AdminLoading label="Redirecting to login…" />;
  }
  if (rowsLoading) {
    return <AdminLoading label="Loading bids…" />;
  }

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold font-montserrat">All bids</h1>
        <button
          type="button"
          onClick={() => router.replace("/admin")}
          className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
        >
          <LogOut size={16} /> Dashboard
        </button>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-200 rounded-md p-4 text-sm">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {rowsLoading ? (
        <AdminLoading label="Loading bids…" />
      ) : rows && rows.length === 0 ? (
        <p className="text-gray-400 text-sm">No bids have been submitted yet.</p>
      ) : (
        <ul className="space-y-3">
          {(rows ?? []).map((r) => (
            <li
              key={r.id}
              className="bg-white/5 border border-white/10 rounded-lg p-5 flex flex-col lg:flex-row lg:items-center gap-4"
            >
              <div className="min-w-0 flex-1">
                <p className="font-bold">{r.company_name}</p>
                <p className="text-xs text-gray-400 mt-1">
                  CAC {r.cac_number} · {r.contact_email} · {r.contact_phone}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {r.rfp_reference} — submitted{" "}
                  {new Date(r.created_at).toLocaleString("en-GB")}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={`/admin/bids/${r.id}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <Eye size={16} /> View
                </Link>
                <button
                  type="button"
                  disabled={zippingId === r.id}
                  onClick={() => handleZip(r)}
                  className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-md bg-[#e80500] hover:bg-[#c00400] text-white transition-colors disabled:opacity-60"
                >
                  {zippingId === r.id ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Archive size={16} />
                  )}
                  {zippingId === r.id ? "Zipping…" : "Download ZIP"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
