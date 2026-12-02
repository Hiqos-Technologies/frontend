"use client";

import React, { useId, useRef } from "react";
import { FileText, UploadCloud } from "lucide-react";
import { ACCEPTED_FILE_ACCEPT, MAX_FILE_SIZE_BYTES } from "@/lib/bid-submission";

interface BidFileFieldProps {
  label: string;
  description?: string;
  file: File | null;
  error?: string;
  onFile: (file: File | null) => void;
}

/**
 * A single required upload slot on the bid submission form
 * (signature/stamp scans and the Section 6.2 mandatory documents).
 */
export function BidFileField({ label, description, file, error, onFile }: BidFileFieldProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="mb-5 font-dm-sans">
      <label htmlFor={id} className="block text-sm font-semibold text-gray-800">
        {label} <span className="text-red-500">*</span>
      </label>
      {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={ACCEPTED_FILE_ACCEPT}
        className="hidden"
        onChange={(e) => {
          const selected = e.target.files?.[0] ?? null;
          onFile(selected);
          // Reset so the same file can be re-selected after a removal
          e.target.value = "";
        }}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={`mt-2 w-full flex items-center gap-3 rounded-md border-2 border-dashed px-4 py-3 text-left transition-colors ${
          error
            ? "border-red-400 bg-red-50"
            : file
              ? "border-[#1d84d0] bg-[#1d84d0]/5"
              : "border-gray-300 bg-white hover:border-[#1d84d0]"
        }`}
      >
        {file ? (
          <FileText size={20} className="text-[#1d84d0] shrink-0" />
        ) : (
          <UploadCloud size={20} className="text-gray-400 shrink-0" />
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-gray-800 truncate">
            {file ? file.name : "Choose a file"}
          </span>
          <span className="block text-xs text-gray-500">
            {file
              ? `${(file.size / 1024 / 1024).toFixed(2)} MB — click to replace`
              : `PDF, PNG or JPG — max ${MAX_FILE_SIZE_BYTES / (1024 * 1024)} MB`}
          </span>
        </span>
      </button>

      {file && (
        <button
          type="button"
          onClick={() => onFile(null)}
          className="mt-1 text-xs text-red-500 hover:text-red-600 underline"
        >
          Remove file
        </button>
      )}
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
}
