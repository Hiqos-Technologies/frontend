"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSupabaseClient } from "@/lib/supabase";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("support@hiqos.net");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: resetError } = await getSupabaseClient().auth.resetPasswordForEmail(
      email,
      { redirectTo: `${window.location.origin}/admin/reset-password` }
    );
    setBusy(false);
    if (resetError) setError(resetError.message);
    else setSent(true);
  }

  return (
    <div className="max-w-md mx-auto pt-16">
      <h1 className="text-2xl font-bold font-montserrat text-center">
        Reset admin password
      </h1>
      <p className="text-gray-400 text-sm text-center mt-2 mb-8">
        We&apos;ll email a reset link to the admin address.
      </p>

      <form onSubmit={handleSubmit} className="bg-[#f5f5f5] rounded-lg p-6 shadow-lg">
        {sent ? (
          <div className="flex items-start gap-2 text-green-700 bg-green-50 border border-green-300 rounded-md p-4 text-sm">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <span>
              Reset link sent to <strong>{email}</strong>. Check the inbox and follow
              the link to set a new password.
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
            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-md border-2 border-gray-300 bg-white focus:outline-none focus:ring-2 focus:border-[#1d84d0] focus:ring-[#1d84d0] font-dm-sans"
            />
            <Button
              type="submit"
              disabled={busy}
              className="w-full h-auto mt-6 bg-[#e80500] hover:bg-[#c00400] text-white font-semibold py-3 px-6 rounded-md transition-colors inline-flex items-center justify-center gap-2"
            >
              {busy ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />}
              Send reset link
            </Button>
          </>
        )}
        <p className="text-sm text-center mt-4">
          <Link href="/admin/login" className="text-[#1d84d0] hover:underline">
            Back to sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
