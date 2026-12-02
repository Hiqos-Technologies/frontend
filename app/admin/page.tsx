"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, FileStack, LogOut } from "lucide-react";
import { useAdminSession } from "@/components/admin/use-admin-session";
import { adminFetch } from "@/components/admin/admin-fetch";
import { AdminLoading } from "@/components/admin/admin-loading";
import { getSupabaseClient } from "@/lib/supabase";
import type { SubmissionRow } from "@/components/admin/admin-types";

function StatCard({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-lg p-5">
      <p className="text-xs uppercase tracking-wide text-gray-400">{label}</p>
      <p className="text-3xl font-bold mt-1 font-montserrat">{value}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const { session, loading } = useAdminSession();
  const router = useRouter();
  const [rows, setRows] = useState<SubmissionRow[] | null>(null);
  const [rowsLoading, setRowsLoading] = useState(true);
  const [weekCount, setWeekCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !session) router.replace("/admin/login");
  }, [loading, session, router]);

  useEffect(() => {
    if (!session) return;
    adminFetch<{ submissions: SubmissionRow[] }>("/api/admin/submissions")
      .then((d) => {
        setRows(d.submissions);
        const weekAgo = Date.now() - 7 * 864e5;
        setWeekCount(d.submissions.filter((r) => new Date(r.created_at).getTime() >= weekAgo).length);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setRowsLoading(false));
  }, [session]);

  if (loading) {
    return <AdminLoading label="Checking session…" />;
  }
  if (!session) {
    return <AdminLoading label="Redirecting to login…" />;
  }
  if (rowsLoading) {
    return <AdminLoading label="Loading submissions…" />;
  }

  const total = rows?.length ?? 0;
  const recent = rows?.slice(0, 5) ?? [];

  async function logout() {
    await getSupabaseClient().auth.signOut();
    router.replace("/admin/login");
  }

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold font-montserrat">HIQOS Admin</h1>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
        >
          <LogOut size={16} /> Log out
        </button>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-200 rounded-md p-4 text-sm">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <StatCard label="Total bids submitted" value={total} />
        <StatCard label="Last 7 days" value={weekCount} />
        <StatCard label="Signed in as" value="support@hiqos.net" />
      </div>

      <Link
        href="/admin/bids"
        className="inline-flex items-center gap-2 bg-[#e80500] hover:bg-[#c00400] text-white font-semibold px-5 py-3 rounded-md transition-colors"
      >
        <FileStack size={18} /> View all bids ({total})
      </Link>

      <h2 className="text-lg font-bold font-montserrat mt-10 mb-4">
        Recent submissions
      </h2>
      {rows && recent.length === 0 ? (
        <p className="text-gray-400 text-sm">No bids have been submitted yet.</p>
      ) : (
        <ul className="space-y-2">
          {recent.map((r) => (
            <li key={r.id}>
              <Link
                href={`/admin/bids/${r.id}`}
                className="flex items-center justify-between bg-white/5 hover:bg-white/10 border border-white/10 rounded-md px-4 py-3 text-sm transition-colors"
              >
                <span className="font-semibold">{r.company_name}</span>
                <span className="text-gray-400">
                  {new Date(r.created_at).toLocaleString("en-GB")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
