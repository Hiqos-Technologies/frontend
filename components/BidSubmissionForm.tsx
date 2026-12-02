"use client";

import React, { useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSupabaseClient, BID_SUBMISSIONS_BUCKET } from "@/lib/supabase";
import {
  FILE_SLOT_KEYS,
  FILE_SLOT_NAMES,
  type BidSubmissionFields,
  type FieldErrors,
  type FileSlotKey,
  type StoragePaths,
  type SubmitResult,
} from "@/lib/bid-submission";
import {
  precheckBidSubmission,
  submitBidSubmission,
} from "@/lib/bid-submit-actions";
import {
  STEP_FIELDS,
  STEP_FILES,
  STEP_LABELS,
  STEP_ORDER,
  type BidFormSectionProps,
  type StepId,
} from "./bid-submission/types";
import { validateFile, validateSubmission } from "./bid-submission/validation";
import { ProgressStepper } from "./bid-submission/ProgressStepper";
import { SubmissionSuccess } from "./bid-submission/SubmissionSuccess";
import { BidFormSection } from "./bid-submission/sections/BidFormSection";
import { DeclarationSection } from "./bid-submission/sections/DeclarationSection";
import { ContactSection } from "./bid-submission/sections/ContactSection";
import { MandatoryDocsSection } from "./bid-submission/sections/MandatoryDocsSection";
import { TechnicalProposalSection } from "./bid-submission/sections/TechnicalProposalSection";
import { FinancialProposalSection } from "./bid-submission/sections/FinancialProposalSection";
import { ReviewSection } from "./bid-submission/sections/ReviewSection";

const MIME_BY_EXT: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
};

function generateUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

interface BidSubmissionFormProps {
  slug: string;
  rfpReference: string;
}

type Status = "idle" | "uploading" | "submitting" | "success";

export default function BidSubmissionForm({ slug, rfpReference }: BidSubmissionFormProps) {
  const [step, setStep] = useState<StepId>("f1");
  const [fields, setFields] = useState<BidSubmissionFields>({
    company_name: "",
    registered_address: "",
    cac_number: "",
    f1_signatory: "",
    f1_date: "",
    agrees_validity_30_days: false,
    f2_signatory: "",
    f2_date: "",
    agrees_no_relationship: false,
    contact_email: "",
    contact_phone: "",
  });
  const [files, setFiles] = useState<Partial<Record<FileSlotKey, File>>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState<string | null>(null);
  const [uploadLabel, setUploadLabel] = useState<string | null>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);

  const index = STEP_ORDER.indexOf(step);
  const submitting = status === "uploading" || status === "submitting";

  // Wizard steps that still contain missing required items (populated after a
  // failed submit attempt) — rendered in red on the progress stepper.
  const errorIndices = STEP_ORDER.reduce<number[]>((acc, sid, i) => {
    const owned = [...STEP_FIELDS[sid], ...STEP_FILES[sid]] as (keyof FieldErrors)[];
    if (owned.some((key) => errors[key])) acc.push(i);
    return acc;
  }, []);

  const setField = <K extends keyof BidSubmissionFields>(
    name: K,
    value: BidSubmissionFields[K]
  ) => {
    setFields((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleFile = (slot: FileSlotKey, file: File | null) => {
    setErrors((prev) => ({ ...prev, [slot]: undefined }));
    if (!file) {
      setFiles((prev) => ({ ...prev, [slot]: undefined }));
      return;
    }
    const err = validateFile(file);
    if (err) {
      setErrors((prev) => ({ ...prev, [slot]: err }));
      setFiles((prev) => ({ ...prev, [slot]: undefined }));
      return;
    }
    setFiles((prev) => ({ ...prev, [slot]: file }));
  };

  /** Finds the first wizard step that still has an error. */
  const firstStepWithErrors = (errs: FieldErrors): StepId => {
    const keys = Object.keys(errs);
    for (const sid of STEP_ORDER) {
      const owned = [...STEP_FIELDS[sid], ...STEP_FILES[sid]] as string[];
      if (keys.some((k) => owned.includes(k))) return sid;
    }
    return "review";
  };

  const goTo = (i: number) => {
    setStep(STEP_ORDER[i]);
    setFormError(null);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Soft navigation: moving forward is always allowed. The final Submit gate
  // validates everything and jumps to the earliest incomplete section.
  const handleNext = () => goTo(index + 1);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    // Final gate: everything must be valid; jump to the first incomplete step.
    const allErrors = validateSubmission(fields, files);
    const badKeys = Object.keys(allErrors);
    if (badKeys.length > 0) {
      setErrors(allErrors);
      const target = firstStepWithErrors(allErrors);
      setStep(target);
      setFormError("Some required items are missing — complete the highlighted fields, starting from the earliest section.");
      if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    try {
      // 1) Fail fast: server-side deadline + field validation before any upload
      setStatus("submitting");
      const pre = await precheckBidSubmission(slug, fields);
      if (!pre.ok) {
        setStatus("idle");
        if (pre.fieldErrors) setErrors(pre.fieldErrors);
        if (pre.error) setFormError(pre.error);
        return;
      }

      // 2) Upload the 19 files directly to Supabase Storage (anon, insert-only)
      setStatus("uploading");
      const folder = generateUuid();
      const supabase = getSupabaseClient();
      const paths = {} as StoragePaths;
      const pending = FILE_SLOT_KEYS.map((slot) => ({ slot, file: files[slot] as File }));
      for (let i = 0; i < pending.length; i++) {
        const { slot, file } = pending[i];
        setUploadLabel(`Uploading file ${i + 1} of ${pending.length}…`);
        const ext = file.name.split(".").pop()!.toLowerCase();
        const path = `submissions/${folder}/${FILE_SLOT_NAMES[slot]}.${ext}`;
        const { error } = await supabase.storage
          .from(BID_SUBMISSIONS_BUCKET)
          .upload(path, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: MIME_BY_EXT[ext] ?? "application/octet-stream",
          });
        if (error) {
          setStatus("idle");
          setUploadLabel(null);
          setFormError(`Upload failed for "${file.name}": ${error.message}`);
          return;
        }
        paths[slot] = path;
      }
      setUploadLabel(null);

      // 3) Record the submission (deadline + validation re-checked server-side)
      setStatus("submitting");
      const result: SubmitResult = await submitBidSubmission(slug, fields, paths, folder);
      if (!result.ok) {
        setStatus("idle");
        if (result.fieldErrors) setErrors(result.fieldErrors);
        setFormError(result.error);
        return;
      }
      setSubmissionId(result.id);
      setStatus("success");
      if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setStatus("idle");
      setUploadLabel(null);
      setFormError(
        err instanceof Error ? err.message : "An unexpected error occurred. Please try again."
      );
    }
  };

  const shared: BidFormSectionProps = {
    fields,
    files,
    errors,
    onField: setField,
    onFile: handleFile,
    rfpReference,
  };

  if (status === "success") {
    return <SubmissionSuccess submissionId={submissionId ?? ""} rfpReference={rfpReference} />;
  }

  const isReview = step === "review";

  return (
    <form onSubmit={handleSubmit} className="bg-[#f5f5f5] rounded-lg p-6 md:p-8 shadow-lg">
      <ProgressStepper
        labels={STEP_ORDER.map((s) => STEP_LABELS[s])}
        currentIndex={index}
        errorIndices={errorIndices}
        onStepClick={goTo}
      />

      <p className="text-xs text-gray-400 -mt-4 mb-6 flex items-center gap-1">
        Fields marked <span className="text-red-500 font-bold">*</span> are required — you
        can move ahead without filling them, but every item must be completed before the
        bid can be submitted.
      </p>

      {formError && (
        <div className="mb-6 flex items-start gap-2 bg-red-50 border border-red-300 text-red-700 rounded-md p-4 text-sm">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {step === "f1" && <BidFormSection {...shared} />}
      {step === "f2" && <DeclarationSection {...shared} />}
      {step === "contact" && <ContactSection {...shared} />}
      {step === "docs" && <MandatoryDocsSection {...shared} />}
      {step === "technical" && <TechnicalProposalSection {...shared} />}
      {step === "financial" && <FinancialProposalSection {...shared} />}
      {step === "review" && <ReviewSection {...shared} />}

      {isReview && (
        <div className="bg-[#1b2232] text-gray-300 rounded-lg p-5 mb-6 text-sm leading-relaxed">
          <p className="font-semibold text-white mb-2">
            Hard-copy submission is necessary for other documents not included in the the form
          </p>
          <p>
            This online form records your Appendix F submission and documents. In addition,
            hard copies of the other documents not part of the form must be dropped / included during 
            the pre bidding meeting at the Estate Office (P1-3 Alpine Drive, Pinnock Beach Estate,
            Jakande, Lekki, Lagos State) in their separate sealed envelopes. 
            Company name should be stated. Late
            proposals will not be considered.
          </p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {index > 0 && (
          <Button
            type="button"
            disabled={submitting}
            onClick={() => goTo(index - 1)}
            className="h-auto bg-white border-2 border-gray-300 hover:bg-gray-100 text-gray-800 font-semibold py-3 px-6 rounded-md transition-colors inline-flex items-center justify-center gap-2"
          >
            <ArrowLeft size={16} /> Back
          </Button>
        )}
        {!isReview ? (
          <Button
            type="button"
            disabled={submitting}
            onClick={handleNext}
            className="flex-1 h-auto bg-[#e80500] hover:bg-[#c00400] text-white font-semibold py-3 px-6 rounded-md transition-colors inline-flex items-center justify-center gap-2"
          >
            Continue <ArrowRight size={16} />
          </Button>
        ) : (
          <Button
            type="submit"
            disabled={submitting}
            className="flex-1 h-auto bg-[#e80500] hover:bg-[#c00400] text-white font-semibold py-3 px-6 rounded-md transition-colors inline-flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {status === "uploading"
                  ? (uploadLabel ?? "Uploading files…")
                  : "Recording submission…"}
              </>
            ) : (
              <>
                <Send size={18} /> Submit Bid
              </>
            )}
          </Button>
        )}
      </div>

      <p className="text-xs text-gray-500 mt-3 text-center">
        Step {index + 1} of {STEP_ORDER.length} — {STEP_LABELS[step]}
      </p>
    </form>
  );
}
