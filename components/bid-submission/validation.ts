import {
  ACCEPTED_FILE_EXTENSIONS,
  type BidSubmissionFields,
  type FieldErrors,
  type FileSlotKey,
} from "@/lib/bid-submission";

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9][0-9\s\-()]{6,24}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function validateFile(file: File): string | null {
  const dot = file.name.lastIndexOf(".");
  const ext = dot === -1 ? "" : `.${file.name.slice(dot + 1).toLowerCase()}`;
  if (!ACCEPTED_FILE_EXTENSIONS.includes(ext as (typeof ACCEPTED_FILE_EXTENSIONS)[number])) {
    return "Unsupported file type — allowed: PDF, PNG, JPG.";
  }
  if (file.size === 0) return "The selected file is empty.";
  if (file.size > MAX_FILE_SIZE_BYTES) return "File exceeds the 10 MB limit.";
  return null;
}

function todayInLagos(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Lagos",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return "";
  }
}

/**
 * Full validation across every wizard step. The orchestrator filters this
 * result per step using STEP_FIELDS / STEP_FILES.
 */
export function validateSubmission(
  fields: BidSubmissionFields,
  files: Partial<Record<FileSlotKey, File>>
): FieldErrors {
  const e: FieldErrors = {};
  if (fields.company_name.trim().length < 2 || fields.company_name.trim().length > 200) {
    e.company_name = "Company name is required (2–200 characters).";
  }
  if (fields.registered_address.trim().length < 2 || fields.registered_address.trim().length > 500) {
    e.registered_address = "Registered address is required (2–500 characters).";
  }
  if (fields.cac_number.trim().length < 4 || fields.cac_number.trim().length > 50) {
    e.cac_number = "CAC number is required (4–50 characters).";
  }
  if (fields.f1_signatory.trim().length < 2 || fields.f1_signatory.trim().length > 120) {
    e.f1_signatory = "Authorised signatory (name and title) is required.";
  }
  if (fields.f2_signatory.trim().length < 2 || fields.f2_signatory.trim().length > 120) {
    e.f2_signatory = "Authorised signatory (name and title) is required.";
  }
  if (!DATE_RE.test(fields.f1_date)) e.f1_date = "A valid date is required.";
  if (!DATE_RE.test(fields.f2_date)) e.f2_date = "A valid date is required.";
  if (!fields.agrees_validity_30_days) {
    e.agrees_validity_30_days = "You must confirm the 30-day proposal validity.";
  }
  if (!fields.agrees_no_relationship) {
    e.agrees_no_relationship = "You must confirm the Declaration of No Relationship.";
  }
  if (!EMAIL_RE.test(fields.contact_email.trim())) {
    e.contact_email = "A valid email address is required.";
  }
  if (!PHONE_RE.test(fields.contact_phone.trim())) {
    e.contact_phone = "A valid phone number is required.";
  }
  const today = todayInLagos();
  if (!e.f1_date && today && fields.f1_date > today) e.f1_date = "Date cannot be in the future.";
  if (!e.f2_date && today && fields.f2_date > today) e.f2_date = "Date cannot be in the future.";
  for (const slot of Object.keys(files) as FileSlotKey[]) {
    const file = files[slot];
    if (file) {
      const err = validateFile(file);
      if (err) e[slot] = err;
    }
  }
  return e;
}
