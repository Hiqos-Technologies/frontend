export interface SubmissionRow {
  id: string;
  bid_slug: string;
  rfp_reference: string;
  company_name: string;
  registered_address: string;
  cac_number: string;
  f1_signatory: string;
  f1_signature_path: string;
  f1_date: string;
  agrees_validity_30_days: boolean;
  f2_signatory: string;
  f2_signature_path: string;
  f2_date: string;
  agrees_no_relationship: boolean;
  contact_email: string;
  contact_phone: string;
  created_at: string;
}

export interface SubmissionFile {
  key: string;
  label: string;
  path: string;
  url: string;
}
