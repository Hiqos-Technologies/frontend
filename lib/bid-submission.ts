/**
 * Shared constants and types for the bid submission flow.
 * Source of truth for the requirements: RFP PBE/HIQOS/CCTV/RFP/2026/01 —
 * Section 7 (Proposal Format and Submission) and Appendix F (Bid Submission
 * Form and Declaration) + Section 6.2 mandatory documents.
 */

/** Monday, 7 December 2026, 2:00 pm West Africa Time (UTC+1) */
export const SUBMISSION_DEADLINE_ISO = "2026-12-07T13:00:00.000Z";
export const SUBMISSION_DEADLINE_LABEL = "Monday, 7 December 2026, 2:00 pm (WAT)";

/**
 * True when the bid is closed or the RFP submission deadline has passed.
 * Deliberately a plain function (never inlined inside components) so that no
 * impure Date.now() call happens during render (react-hooks/purity).
 */
export function isSubmissionClosed(bidOpen: boolean): boolean {
  return !bidOpen || Date.now() >= Date.parse(SUBMISSION_DEADLINE_ISO);
}

/** 10 MB per file — mirrors the storage bucket limit in supabase/schema.sql */
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

export const ACCEPTED_FILE_EXTENSIONS = [".pdf", ".png", ".jpg", ".jpeg"] as const;
export const ACCEPTED_FILE_ACCEPT = ACCEPTED_FILE_EXTENSIONS.join(",");

export interface BidSubmissionFields {
  company_name: string;
  registered_address: string;
  cac_number: string;
  f1_signatory: string;
  f1_date: string;
  agrees_validity_30_days: boolean;
  f2_signatory: string;
  f2_date: string;
  agrees_no_relationship: boolean;
  contact_email: string;
  contact_phone: string;
}

/** Identifies one of the 19 file upload slots on the form. */
export type FileSlotKey =
  | "f1_signature"
  | "f2_signature"
  | "doc_incorporation"
  | "doc_tax_clearance"
  | "doc_financials"
  | "doc_bank_reference"
  | "doc_manufacturer_auth"
  | "doc_completion_certificates"
  | "doc_team_cvs"
  | "tech_cover_letter"
  | "tech_company_profile"
  | "tech_proposed_solution"
  | "tech_compliance_sheet"
  | "tech_storage_calculation"
  | "tech_implementation_plan"
  | "tech_method_statement"
  | "tech_warranty_sla"
  | "tech_team_org_chart"
  | "fin_proposal_template";

/** Canonical storage path (submissions/{uuid}/{name}.{ext}) per slot. */
export type StoragePaths = Record<FileSlotKey, string>;

export type FieldErrors = Partial<Record<keyof BidSubmissionFields | FileSlotKey, string>>;

export type PrecheckResult =
  | { ok: true }
  | { ok: false; error?: string; fieldErrors?: FieldErrors };

export type SubmitResult =
  | { ok: true; id: string }
  | { ok: false; error: string; fieldErrors?: FieldErrors };

/** Canonical storage file name per slot (extension appended at upload time). */
export const FILE_SLOT_NAMES: Record<FileSlotKey, string> = {
  f1_signature: "f1-signature",
  f2_signature: "f2-signature",
  doc_incorporation: "doc-incorporation",
  doc_tax_clearance: "doc-tax-clearance",
  doc_financials: "doc-financials",
  doc_bank_reference: "doc-bank-reference",
  doc_manufacturer_auth: "doc-manufacturer-auth",
  doc_completion_certificates: "doc-completion-certificates",
  doc_team_cvs: "doc-team-cvs",
  tech_cover_letter: "tech-cover-letter",
  tech_company_profile: "tech-company-profile",
  tech_proposed_solution: "tech-proposed-solution",
  tech_compliance_sheet: "tech-compliance-sheet",
  tech_storage_calculation: "tech-storage-calculation",
  tech_implementation_plan: "tech-implementation-plan",
  tech_method_statement: "tech-method-statement",
  tech_warranty_sla: "tech-warranty-sla",
  tech_team_org_chart: "tech-team-org-chart",
  fin_proposal_template: "fin-proposal-template",
};

export const FILE_SLOT_KEYS = Object.keys(FILE_SLOT_NAMES) as FileSlotKey[];
