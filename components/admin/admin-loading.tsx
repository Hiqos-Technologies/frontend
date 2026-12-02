"use client";

import { Loader2 } from "lucide-react";

/** Centered spinner + label used across the /admin pages while data loads. */
export function AdminLoading({
  label = "Loading…",
}: {
  label?: string;
}) {
  return (
    <p className="text-gray-400 flex items-center justify-center gap-2 py-16">
      <Loader2 size={18} className="animate-spin" /> {label}
    </p>
  );
}
