"use server";

import { getSupabaseClient } from "@/lib/supabase";
import { bids } from "@/lib/bids";
import {
  FILE_SLOT_KEYS,
  FILE_SLOT_NAMES,
  SUBMISSION_DEADLINE_ISO,
  SUBMISSION_DEADLINE_LABEL,
  type BidSubmissionFields,
  type FieldErrors,
  type FileSlotKey,
  type PrecheckResult,
  type StoragePaths,
  type SubmitResult,
} from "@/lib/bid-submission";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9][0-9\s\-()]{6,24}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function findBid(slug: string) {
  return bids.find((b) => b.slug === slug);
}

function deadlinePassed(): boolean {
  return Date.now() >= Date.parse(SUBMISSION_DEADLINE_ISO);
}

/** Server-side field validation (mirrors the DB constraints in supabase/schema.sql). */
function validateFields(f: BidSubmissionFields): FieldErrors {
  const e: FieldErrors = {};
  if (f.company_name.trim().length < 2 || f.company_name.trim().length > 200) {
    e.company_name = "Company name is required (2–200 characters).";
  }
  if (f.registered_address.trim().length < 2 || f.registered_address.trim().length > 500) {
    e.registered_address = "Registered address is required (2–500 characters).";
  }
  if (f.cac_number.trim().length < 4 || f.cac_number.trim().length > 50) {
    e.cac_number = "CAC number is required (4–50 characters).";
  }
  if (f.f1_signatory.trim().length < 2 || f.f1_signatory.trim().length > 120) {
    e.f1_signatory = "Authorised signatory (name and title) is required.";
  }
  if (f.f2_signatory.trim().length < 2 || f.f2_signatory.trim().length > 120) {
    e.f2_signatory = "Authorised signatory (name and title) is required.";
  }
  if (!DATE_RE.test(f.f1_date)) e.f1_date = "A valid date is required.";
  if (!DATE_RE.test(f.f2_date)) e.f2_date = "A valid date is required.";
  if (!f.agrees_validity_30_days) {
    e.agrees_validity_30_days = "You must confirm the 30-day proposal validity.";
  }
  if (!f.agrees_no_relationship) {
    e.agrees_no_relationship = "You must confirm the Declaration of No Relationship.";
  }
  if (
    !f.contact_email.trim() ||
    f.contact_email.trim().length > 254 ||
    !EMAIL_RE.test(f.contact_email.trim())
  ) {
    e.contact_email = "A valid email address is required.";
  }
  if (!PHONE_RE.test(f.contact_phone.trim())) {
    e.contact_phone = "A valid phone number is required.";
  }
  return e;
}

/**
 * Validates the storage paths uploaded by the client before they are recorded.
 * Every path must look like submissions/{folder}/{canonical-name}.{ext} and
 * all 9 uploads must live inside the same submission folder.
 */
function validatePaths(folder: string, paths: StoragePaths): string | null {
  const names = Object.values(FILE_SLOT_NAMES).join("|");
  const re = new RegExp(`^submissions/${folder}/(${names})\\.(pdf|png|jpe?g)$`, "i");
  const slots = FILE_SLOT_KEYS as FileSlotKey[];
  const seen = new Set<string>();
  for (const slot of slots) {
    const p = paths[slot];
    if (!p || !re.test(p)) {
      return `Invalid or missing upload for "${FILE_SLOT_NAMES[slot]}".`;
    }
    if (seen.has(p)) return "Duplicate upload path detected.";
    seen.add(p);
  }
  return null;
}

/**
 * Fast server-side check (called by the client before uploading any files):
 * bid exists, bid is open, deadline has not passed, fields are valid.
 */
export async function precheckBidSubmission(
  slug: string,
  fields: BidSubmissionFields
): Promise<PrecheckResult> {
  const bid = findBid(slug);
  if (!bid) return { ok: false, error: "Unknown bid." };
  if (!bid.open) {
    return { ok: false, error: "This bid is closed and no longer accepts submissions." };
  }
  if (deadlinePassed()) {
    return {
      ok: false,
      error: `The submission deadline (${SUBMISSION_DEADLINE_LABEL}) has passed. Late proposals will not be considered.`,
    };
  }
  const fieldErrors = validateFields(fields);
  if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
  return { ok: true };
}

/**
 * Records the submission after the client has uploaded all files to Storage.
 * Re-validates everything server-side, then inserts the row. The anon role can
 * only INSERT (see supabase/schema.sql), so nothing else can be tampered with.
 */
export async function submitBidSubmission(
  slug: string,
  fields: BidSubmissionFields,
  paths: StoragePaths,
  folder: string
): Promise<SubmitResult> {
  const bid = findBid(slug);
  if (!bid) return { ok: false, error: "Unknown bid." };
  if (!bid.open) {
    return { ok: false, error: "This bid is closed and no longer accepts submissions." };
  }
  if (deadlinePassed()) {
    return {
      ok: false,
      error: `The submission deadline (${SUBMISSION_DEADLINE_LABEL}) has passed. Late proposals will not be considered.`,
    };
  }

  const fieldErrors = validateFields(fields);
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors };
  }

  if (!UUID_RE.test(folder)) return { ok: false, error: "Invalid submission folder." };
  const pathError = validatePaths(folder, paths);
  if (pathError) return { ok: false, error: pathError };

  const supabase = getSupabaseClient();
  // Explicit-id, minimal-return insert: the client-generated folder uuid IS the
  // row id, so we never request the row back. Keeps the table insert-only
  // under RLS (no SELECT policy) on every Postgres version.
  const { error } = await supabase
    .from("bid_submissions")
    .insert({
      id: folder,
      bid_slug: slug,
      rfp_reference: bid.rfpReference,
      company_name: fields.company_name.trim(),
      registered_address: fields.registered_address.trim(),
      cac_number: fields.cac_number.trim(),
      f1_signatory: fields.f1_signatory.trim(),
      f1_signature_path: paths.f1_signature,
      f1_date: fields.f1_date,
      agrees_validity_30_days: true,
      f2_signatory: fields.f2_signatory.trim(),
      f2_signature_path: paths.f2_signature,
      f2_date: fields.f2_date,
      agrees_no_relationship: true,
      contact_email: fields.contact_email.trim(),
      contact_phone: fields.contact_phone.trim(),
      doc_incorporation_path: paths.doc_incorporation,
      doc_tax_clearance_path: paths.doc_tax_clearance,
      doc_financials_path: paths.doc_financials,
      doc_bank_reference_path: paths.doc_bank_reference,
      doc_manufacturer_auth_path: paths.doc_manufacturer_auth,
      doc_completion_certificates_path: paths.doc_completion_certificates,
      doc_team_cvs_path: paths.doc_team_cvs,
      tech_cover_letter_path: paths.tech_cover_letter,
      tech_company_profile_path: paths.tech_company_profile,
      tech_proposed_solution_path: paths.tech_proposed_solution,
      tech_compliance_sheet_path: paths.tech_compliance_sheet,
      tech_storage_calculation_path: paths.tech_storage_calculation,
      tech_implementation_plan_path: paths.tech_implementation_plan,
      tech_method_statement_path: paths.tech_method_statement,
      tech_warranty_sla_path: paths.tech_warranty_sla,
      tech_team_org_chart_path: paths.tech_team_org_chart,
      fin_proposal_template_path: paths.fin_proposal_template,
    });

  if (error) {
    return { ok: false, error: `Submission failed: ${error.message}` };
  }
  return { ok: true, id: folder };
}

