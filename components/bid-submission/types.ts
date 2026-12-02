import type {
  BidSubmissionFields,
  FieldErrors,
  FileSlotKey,
} from "@/lib/bid-submission";

/** The wizard steps, in order. The last step is the review + submit step. */
export type StepId =
  | "f1"
  | "f2"
  | "contact"
  | "docs"
  | "technical"
  | "financial"
  | "review";

export const STEP_ORDER: StepId[] = [
  "f1",
  "f2",
  "contact",
  "docs",
  "technical",
  "financial",
  "review",
];

export const STEP_LABELS: Record<StepId, string> = {
  f1: "F.1 Bid Form",
  f2: "F.2 Declaration",
  contact: "Contact",
  docs: "Mandatory Docs",
  technical: "Technical Proposal",
  financial: "Financial Proposal",
  review: "Review & Submit",
};

/** Which text/checkbox fields belong to which step (for per-step validation). */
export const STEP_FIELDS: Record<StepId, (keyof BidSubmissionFields)[]> = {
  f1: [
    "company_name",
    "registered_address",
    "cac_number",
    "f1_signatory",
    "f1_date",
    "agrees_validity_30_days",
  ],
  f2: ["f2_signatory", "f2_date", "agrees_no_relationship"],
  contact: ["contact_email", "contact_phone"],
  docs: [],
  technical: [],
  financial: [],
  review: [],
};

/** Which file slots belong to which step (for per-step validation). */
export const STEP_FILES: Record<StepId, FileSlotKey[]> = {
  f1: ["f1_signature"],
  f2: ["f2_signature"],
  contact: [],
  docs: [
    "doc_incorporation",
    "doc_tax_clearance",
    "doc_financials",
    "doc_bank_reference",
    "doc_manufacturer_auth",
    "doc_completion_certificates",
    "doc_team_cvs",
  ],
  technical: [
    "tech_cover_letter",
    "tech_company_profile",
    "tech_proposed_solution",
    "tech_compliance_sheet",
    "tech_storage_calculation",
    "tech_implementation_plan",
    "tech_method_statement",
    "tech_warranty_sla",
    "tech_team_org_chart",
  ],
  financial: ["fin_proposal_template"],
  review: [],
};

/** Props shared by every wizard section component. */
export interface BidFormSectionProps {
  fields: BidSubmissionFields;
  files: Partial<Record<FileSlotKey, File>>;
  errors: FieldErrors;
  onField: <K extends keyof BidSubmissionFields>(
    name: K,
    value: BidSubmissionFields[K]
  ) => void;
  onFile: (slot: FileSlotKey, file: File | null) => void;
  rfpReference?: string;
}

/** Upload slot configs used by the sections and the review summary. */
export interface FileSlotConfig {
  key: FileSlotKey;
  label: string;
  description?: string;
}

export const SIGNATURE_SLOTS: FileSlotConfig[] = [
  {
    key: "f1_signature",
    label: "Signature and company stamp (Appendix F.1)",
    description: "Signed and stamped Bid Submission Form (scan or photo).",
  },
  {
    key: "f2_signature",
    label: "Signature and company stamp (Appendix F.2)",
    description: "Signed and stamped Declaration of No Relationship (scan or photo).",
  },
];

export const DOCUMENT_SLOTS: FileSlotConfig[] = [
  { key: "doc_incorporation", label: "1. Certificate of Incorporation (CAC)", description: "Certificate of Incorporation and particulars of directors." },
  { key: "doc_tax_clearance", label: "2. Tax Clearance Certificate", description: "Valid Tax Clearance Certificate for the last 2 years." },
  { key: "doc_financials", label: "3. Audited Financial Statements", description: "Audited financial statements for the last 2 years." },
  { key: "doc_bank_reference", label: "4. Bank Reference", description: "Bank reference or evidence of financial capacity." },
  { key: "doc_manufacturer_auth", label: "5. Manufacturer Authorisation Letter(s)", description: "Authorisation letter(s) for the offered equipment." },
  { key: "doc_completion_certificates", label: "6. Completion Certificate(s)", description: "Relevant IP CCTV installation completion certificate(s)." },
  { key: "doc_team_cvs", label: "7. Project Team CVs & Certifications", description: "CVs and certifications of the proposed project team." },
];

export const TECHNICAL_SLOTS: FileSlotConfig[] = [
  { key: "tech_cover_letter", label: "1. Cover letter and executive summary", description: "Addressed to Pinnock Beach Estate / HIQOS Technologies." },
  { key: "tech_company_profile", label: "2. Company profile", description: "The mandatory documents themselves are uploaded in their own step (Section 6.2)." },
  { key: "tech_proposed_solution", label: "3. Proposed solution", description: "System architecture, network and fibre design, control-room layout and integration approach." },
  { key: "tech_compliance_sheet", label: "4. Technical Compliance Sheet (Appendix E)", description: "Completed sheet with datasheets — make/model, offered spec, Comply / Exceed / Deviate." },
  { key: "tech_storage_calculation", label: "5. Storage calculation (Section 4.3)" },
  { key: "tech_implementation_plan", label: "6. Implementation plan and programme (Gantt chart)", description: "Including procurement lead times." },
  { key: "tech_method_statement", label: "7. Method statement, quality plan and HSE plan" },
  { key: "tech_warranty_sla", label: "8. Warranty, support and SLA proposal", description: "Including local spares and RMA arrangements." },
  { key: "tech_team_org_chart", label: "9. Project team and organisation chart" },
];

export const FINANCIAL_SLOTS: FileSlotConfig[] = [
  { key: "fin_proposal_template", label: "Financial Proposal Template (Appendix D) — printed and signed", description: "With acceptance of the payment terms and validity period. Prices shall not appear anywhere in the Technical Proposal." },
];
