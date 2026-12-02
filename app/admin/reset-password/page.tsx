"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminSession } from "@/components/admin/use-admin-session";
import { getSupabaseClient } from "@/lib/supabase";

export default function AdminResetPasswordPage() {
  const router = useRouter();
  const { session, loading } = useAdminSession();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    const { error: updateError } = await getSupabaseClient().auth.updateUser({
      password,
    });
    setBusy(false);
    if (updateError) setError(updateError.message);
    else setDone(true);
  }

  if (loading) {
    return (
      <p className="text-gray-400 flex items-center gap-2 py-20 justify-center">
        <Loader2 size={16} className="animate-spin" /> Loading…
      </p>
    );
  }

  if (!session) {
    return (
      <div className="max-w-md mx-auto pt-16 text-center">
        <p className="text-gray-300 text-sm leading-relaxed bg-white/5 border border-white/10 rounded-lg p-6">
          This page opens from the reset link in your email. Open the link in the
          same browser, or{" "}
          <Link href="/admin/forgot-password" className="text-[#1d84d0] hover:underline">
            request a new reset link
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto pt-16">
      <h1 className="text-2xl font-bold font-montserrat text-center">
        Set a new password
      </h1>

      <form onSubmit={handleSubmit} className="bg-[#f5f5f5] rounded-lg p-6 shadow-lg mt-8">
        {done ? (
          <div className="flex items-start gap-2 text-green-700 bg-green-50 border border-green-300 rounded-md p-4 text-sm">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <span>
              Password updated.{" "}
              <button
                type="button"
                onClick={() => router.replace("/admin")}
                className="font-semibold text-[#1d84d0] hover:underline"
              >
                Go to the dashboard
              </button>
            </span>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-5 flex items-start gap-2 bg-red-50 border border-red-300 text-red-700 rounded-md p-3 text-sm">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="password">
              New password
            </label>
            <div className="relative mb-4">
              <input
                id="password"
                type={showPasswords ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
                minLength={8}
                className="w-full px-4 py-3 pr-11 rounded-md border-2 border-gray-300 bg-white focus:outline-none focus:ring-2 focus:border-[#1d84d0] focus:ring-[#1d84d0] font-dm-sans"
              />
              <button
                type="button"
                onClick={() => setShowPasswords((v) => !v)}
                aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition-colors"
              >
                {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="confirm">
              Confirm new password
            </label>
            <div className="relative">
              <input
                id="confirm"
                type={showPasswords ? "text" : "password"}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                required
                minLength={8}
                className="w-full px-4 py-3 pr-11 rounded-md border-2 border-gray-300 bg-white focus:outline-none focus:ring-2 focus:border-[#1d84d0] focus:ring-[#1d84d0] font-dm-sans"
              />
              <button
                type="button"
                onClick={() => setShowPasswords((v) => !v)}
                aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition-colors"
              >
                {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <Button
              type="submit"
              disabled={busy}
              className="w-full h-auto mt-6 bg-[#e80500] hover:bg-[#c00400] text-white font-semibold py-3 px-6 rounded-md transition-colors inline-flex items-center justify-center gap-2"
            >
              {busy ? <Loader2 size={18} className="animate-spin" /> : <KeyRound size={18} />}
              Update password
            </Button>
          </>
        )}
      </form>
    </div>
  );
}
