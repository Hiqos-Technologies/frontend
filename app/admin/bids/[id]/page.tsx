"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  Archive,
  ArrowLeft,
  CheckCircle2,
  Download,
  Loader2,
} from "lucide-react";
import { useAdminSession } from "@/components/admin/use-admin-session";
import { adminDownload, adminFetch } from "@/components/admin/admin-fetch";
import { AdminLoading } from "@/components/admin/admin-loading";
import type { SubmissionFile, SubmissionRow } from "@/components/admin/admin-types";

function Row({ label, value }: { label: string; value?: string | boolean }) {
  const display = typeof value === "boolean" ? (value ? "Yes" : "\u2014") : value || "\u2014";
  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3 py-2 border-b border-white/5 last:border-0">
      <dt className="text-sm text-gray-400 sm:w-64 shrink-0">{label}</dt>
      <dd className="text-sm text-white font-medium break-words">{display}</dd>
    </div>
  );
}

export default function AdminBidDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { session, loading } = useAdminSession();
  const router = useRouter();
  const [row, setRow] = useState<SubmissionRow | null>(null);
  const [files, setFiles] = useState<SubmissionFile[]>([]);
  const [rowLoading, setRowLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [zipping, setZipping] = useState(false);

  useEffect(() => {
    if (!loading && !session) router.replace("/admin/login");
  }, [loading, session, router]);

  useEffect(() => {
    if (!session || !id) return;
    adminFetch<{ submission: SubmissionRow; files: SubmissionFile[] }>(
      `/api/admin/submissions/${id}`
    )
      .then((d) => {
        setRow(d.submission);
        setFiles(d.files);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setRowLoading(false));
  }, [session, id]);

  async function handleZip() {
    if (!row) return;
    setZipping(true);
    setError(null);
    try {
      await adminDownload(`/api/admin/submissions/${row.id}/zip`, `${row.company_name}.zip`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Download failed");
    }
    setZipping(false);
  }

  if (loading) {
    return <AdminLoading label="Checking session..." />;
  }
  if (!session) {
    return <AdminLoading label="Redirecting to login..." />;
  }
  if (rowLoading) {
    return <AdminLoading label="Loading submission..." />;
  }

  if (error && !row) {
    return (
      <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-200 rounded-md p-4 text-sm">
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  if (!row) return null;

  return (
    <>
      <Link
        href="/admin/bids"
        className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft size={16} /> Back to all bids
      </Link>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mt-6 mb-2">
        <h1 className="text-2xl font-bold font-montserrat">{row.company_name}</h1>
        <button
          type="button"
          onClick={handleZip}
          disabled={zipping}
          className="inline-flex items-center gap-2 bg-[#e80500] hover:bg-[#c00400] text-white font-semibold px-5 py-3 rounded-md transition-colors disabled:opacity-60 text-sm"
        >
          {zipping ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Archive size={16} />
          )}
          {zipping ? "Preparing ZIP..." : "Download all files (ZIP)"}
        </button>
      </div>
      <p className="text-xs text-gray-400 mb-8">
        {row.rfp_reference} · submitted {new Date(row.created_at).toLocaleString("en-GB")} ·
        id {row.id}
      </p>

      {error && (
        <div className="mb-6 flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-200 rounded-md p-4 text-sm">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <section className="bg-white/5 border border-white/10 rounded-lg p-5">
          <h2 className="font-bold font-montserrat mb-3">Appendix F.1 — Bid form</h2>
          <dl>
            <Row label="Company name" value={row.company_name} />
            <Row label="Registered address" value={row.registered_address} />
            <Row label="CAC number" value={row.cac_number} />
            <Row label="Authorised signatory" value={row.f1_signatory} />
            <Row label="Date" value={row.f1_date} />
            <Row label="Valid 30 days confirmed" value={row.agrees_validity_30_days} />
          </dl>
        </section>
        <section className="bg-white/5 border border-white/10 rounded-lg p-5">
          <h2 className="font-bold font-montserrat mb-3">
            Appendix F.2 — No-relationship declaration
          </h2>
          <dl>
            <Row label="Authorised signatory" value={row.f2_signatory} />
            <Row label="Date" value={row.f2_date} />
            <Row label="Declaration confirmed" value={row.agrees_no_relationship} />
          </dl>
          <h2 className="font-bold font-montserrat mb-3 mt-6">Contact</h2>
          <dl>
            <Row label="Email" value={row.contact_email} />
            <Row label="Phone" value={row.contact_phone} />
          </dl>
        </section>
      </div>

      <section>
        <h2 className="font-bold font-montserrat mb-4">Documents ({files.length})</h2>
        <ul className="space-y-2">
          {files.map((f) => (
            <li
              key={f.key}
              className="flex items-center justify-between bg-white/5 border border-white/10 rounded-md px-4 py-3 text-sm"
            >
              <span className="min-w-0">
                <span className="block font-medium truncate">{f.label}</span>
                <span className="block text-xs text-gray-500 truncate">{f.path}</span>
              </span>
              {f.url ? (
                <a
                  href={f.url}
                  className="inline-flex items-center gap-2 text-sm font-semibold px-3 py-2 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0"
                >
                  <Download size={16} /> Download
                </a>
              ) : (
                <span className="text-red-300 text-xs shrink-0">unavailable</span>
              )}
            </li>
          ))}
        </ul>
        <p className="text-xs text-gray-500 mt-3 flex items-center gap-1.5">
          <CheckCircle2 size={14} /> Download links are private and expire after 1 hour —
          refresh this page to regenerate them.
        </p>
      </section>
    </>
  );
}
