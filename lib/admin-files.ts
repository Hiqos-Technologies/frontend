import { DOCUMENT_SLOTS, FINANCIAL_SLOTS, SIGNATURE_SLOTS, TECHNICAL_SLOTS, type FileSlotConfig } from "@/components/bid-submission/types";

/** Every file slot on a submission, in a stable order. */
export const ALL_SLOTS: FileSlotConfig[] = [
  ...SIGNATURE_SLOTS,
  ...DOCUMENT_SLOTS,
  ...TECHNICAL_SLOTS,
  ...FINANCIAL_SLOTS,
];

/** Maps a FileSlotKey to its column name on public.bid_submissions. */
export const PATH_BY_KEY: Record<string, string> = {
  f1_signature: "f1_signature_path",
  f2_signature: "f2_signature_path",
  doc_incorporation: "doc_incorporation_path",
  doc_tax_clearance: "doc_tax_clearance_path",
  doc_financials: "doc_financials_path",
  doc_bank_reference: "doc_bank_reference_path",
  doc_manufacturer_auth: "doc_manufacturer_auth_path",
  doc_completion_certificates: "doc_completion_certificates_path",
  doc_team_cvs: "doc_team_cvs_path",
  tech_cover_letter: "tech_cover_letter_path",
  tech_company_profile: "tech_company_profile_path",
  tech_proposed_solution: "tech_proposed_solution_path",
  tech_compliance_sheet: "tech_compliance_sheet_path",
  tech_storage_calculation: "tech_storage_calculation_path",
  tech_implementation_plan: "tech_implementation_plan_path",
  tech_method_statement: "tech_method_statement_path",
  tech_warranty_sla: "tech_warranty_sla_path",
  tech_team_org_chart: "tech_team_org_chart_path",
  fin_proposal_template: "fin_proposal_template_path",
};

/** Filesystem-safe name for a slot label, used inside ZIP archives. */
export function slotFileName(index: number, label: string, path: string): string {
  const ext = path.includes(".") ? path.split(".").pop() : "bin";
  const base = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${String(index + 1).padStart(2, "0")}-${base}.${ext || "bin"}`;
}

/** Human-readable manifest embedded in every ZIP archive. */
export function buildManifest(row: Record<string, unknown>): string {
  const fields: [string, unknown][] = [
    ["RFP reference", row.rfp_reference],
    ["Company name", row.company_name],
    ["Registered address", row.registered_address],
    ["CAC number", row.cac_number],
    ["Authorised signatory (F.1)", row.f1_signatory],
    ["Date (F.1)", row.f1_date],
    ["30-day validity confirmed", row.agrees_validity_30_days ? "Yes" : "No"],
    ["Authorised signatory (F.2)", row.f2_signatory],
    ["Date (F.2)", row.f2_date],
    ["No-relationship declaration confirmed", row.agrees_no_relationship ? "Yes" : "No"],
    ["Contact email", row.contact_email],
    ["Contact phone", row.contact_phone],
    ["Submitted at", row.created_at],
    ["Submission id", row.id],
  ];
  const lines = fields.map(([k, v]) => `${k}: ${String(v ?? "-")}`);
  lines.push("");
  lines.push("Files included in this archive:");
  ALL_SLOTS.forEach((slot, i) => {
    const path = row[PATH_BY_KEY[slot.key]];
    if (path) lines.push(`  ${slotFileName(i, slot.label, String(path))}`);
  });
  lines.push("");
  return lines.join("\n");
}

/** ZIP filename for a submission, derived from the company name. */
export function zipFileName(row: Record<string, unknown>): string {
  const company = String(row.company_name ?? "bid")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
  return `${company || "bid"}.zip`;
}
