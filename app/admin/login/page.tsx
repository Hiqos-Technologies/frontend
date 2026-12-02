"use client";

import { AlertCircle, Eye, EyeOff, Loader2, LogIn } from "lucide-react";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { getSupabaseClient } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("support@hiqos.net");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: signInError } = await getSupabaseClient().auth.signInWithPassword({
      email,
      password,
    });
    setBusy(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    router.replace("/admin");
  }

  return (
    <div className="max-w-md mx-auto pt-16">
      <h1 className="text-2xl font-bold font-montserrat text-center">HIQOS Admin</h1>
      <p className="text-gray-400 text-sm text-center mt-2 mb-8">
        Sign in to review submitted bids.
      </p>

      <form onSubmit={handleSubmit} className="bg-[#f5f5f5] rounded-lg p-6 shadow-lg">
        {error && (
          <div className="mb-5 flex items-start gap-2 bg-red-50 border border-red-300 text-red-700 rounded-md p-3 text-sm">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        <label className="block text-sm font-medium text-black mb-1" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="username"
          required
          className="w-full px-4 py-3 mb-4 rounded-md border-2 border-gray-300 bg-white focus:outline-none focus:ring-2 focus:border-[#1d84d0] focus:ring-[#1d84d0] font-dm-sans text-black"
        />
        <label className="block text-sm font-medium text-black mb-1" htmlFor="password">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            className="w-full text-black px-4 py-3 pr-11 rounded-md border-2 border-gray-300 bg-white focus:outline-none focus:ring-2 focus:border-[#1d84d0] focus:ring-[#1d84d0] font-dm-sans"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition-colors"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <Button
          type="submit"
          disabled={busy}
          className="w-full h-auto mt-6 bg-[#e80500] hover:bg-[#c00400] text-white font-semibold py-3 px-6 rounded-md transition-colors inline-flex items-center justify-center gap-2"
        >
          {busy ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <LogIn size={18} />
          )}
          Sign in
        </Button>
        <p className="text-sm text-center mt-4">
          <Link href="/admin/forgot-password" className="text-[#1d84d0] hover:underline">
            Forgot password?
          </Link>
        </p>
      </form>
    </div>
  );
}
