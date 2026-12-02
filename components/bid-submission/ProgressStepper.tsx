"use client";

import { AlertCircle, Check } from "lucide-react";

interface ProgressStepperProps {
  labels: string[];
  currentIndex: number;
  /** Indices of steps that still contain missing required items. */
  errorIndices: number[];
  onStepClick: (index: number) => void;
}

/**
 * Horizontal wizard progress indicator.
 * - Current step: highlighted.
 * - Completed steps: green, clickable to jump back.
 * - Steps with missing items (after a submit attempt): red, clickable to jump
 *   straight to them - regardless of whether they are before or after the
 *   current step.
 */
export function ProgressStepper({
  labels,
  currentIndex,
  errorIndices,
  onStepClick,
}: ProgressStepperProps) {
  return (
    <ol className="mb-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
      {labels.map((label, i) => {
        const done = i < currentIndex && !errorIndices.includes(i);
        const hasError = errorIndices.includes(i) && i !== currentIndex;
        const current = i === currentIndex;
        const clickable = i < currentIndex || hasError;
        return (
          <li key={label}>
            <button
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onStepClick(i)}
              className={`w-full flex items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs font-medium border transition-colors ${
                current
                  ? "bg-[#e80500] text-white border-[#e80500]"
                  : hasError
                    ? "bg-red-50 text-red-700 border-red-300 hover:bg-red-100 cursor-pointer"
                    : done
                      ? "bg-green-50 text-green-800 border-green-300 hover:bg-green-100 cursor-pointer"
                      : "bg-white/5 text-gray-400 border-white/10 cursor-default"
              }`}
              aria-current={current ? "step" : undefined}
            >
              <span
                className={`flex items-center justify-center h-5 w-5 rounded-full shrink-0 text-[10px] font-bold ${
                  current
                    ? "bg-white text-[#e80500]"
                    : hasError
                      ? "bg-red-600 text-white"
                      : done
                        ? "bg-green-600 text-white"
                        : "bg-white/10 text-gray-400"
                }`}
              >
                {done ? <Check size={12} /> : hasError ? <AlertCircle size={12} /> : i + 1}
              </span>
              <span className="truncate">{label}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
