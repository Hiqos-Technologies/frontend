-- ============================================================
-- HIQOS / Pinnock Beach Estate — Bid Submissions
-- RFP reference: PBE/HIQOS/CCTV/RFP/2026/01
--
-- HOW TO RUN (once):
--   Supabase Dashboard → SQL Editor → New query → paste this file → Run
--   ("Success. No rows returned" = OK)
--
-- Creates:
--   1. public.bid_submissions table (Appendix F fields + contact +
--      Section 6.2 mandatory documents)
--   2. Row Level Security: anonymous INSERT only (no read/update/delete)
--   3. Private storage bucket "bid-submissions" (10 MB/file, PDF/PNG/JPG)
--   4. Storage policy: anonymous upload only
-- ============================================================

-- ------------------------------------------------------------
-- 1) Table
-- ------------------------------------------------------------
create table if not exists public.bid_submissions (
  id uuid primary key default gen_random_uuid(),
  bid_slug text not null,
  rfp_reference text not null,

  -- Appendix F.1 — Bid Submission Form
  company_name text not null,
  registered_address text not null,
  cac_number text not null,
  f1_signatory text not null,                -- authorised signatory (name and title)
  f1_signature_path text not null,           -- signature and company stamp (upload)
  f1_date date not null,
  agrees_validity_30_days boolean not null,  -- F1 declaration (30-day validity)

  -- Appendix F.2 — Declaration of No Relationship
  f2_signatory text not null,
  f2_signature_path text not null,
  f2_date date not null,
  agrees_no_relationship boolean not null,   -- F2 declaration

  -- Contact details
  contact_email text not null,
  contact_phone text not null,

  -- Section 6.2 mandatory documents (uploads; item 8 is this form itself)
  doc_incorporation_path text not null,      -- 1. Certificate of Incorporation + directors
  doc_tax_clearance_path text not null,      -- 2. Tax clearance (last 2 years)
  doc_financials_path text not null,         -- 3. Audited financials (last 2 years)
  doc_bank_reference_path text not null,     -- 4. Bank reference / financial capacity
  doc_manufacturer_auth_path text not null,  -- 5. Manufacturer authorisation letter(s)
  doc_completion_certificates_path text not null, -- 6. IP CCTV completion certificates
  doc_team_cvs_path text not null,           -- 7. Project team CVs and certifications

  -- Section 7.1 — Envelope 1: Technical Proposal (uploads)
  tech_cover_letter_path text not null,      -- 1. Cover letter and executive summary
  tech_company_profile_path text not null,   -- 2. Company profile (6.2 docs are the doc_* columns)
  tech_proposed_solution_path text not null, -- 3. Proposed solution / architecture / fibre design
  tech_compliance_sheet_path text not null,  -- 4. Technical Compliance Sheet (Appendix E) + datasheets
  tech_storage_calculation_path text not null, -- 5. Storage calculation (Section 4.3)
  tech_implementation_plan_path text not null, -- 6. Implementation plan / Gantt + lead times
  tech_method_statement_path text not null,  -- 7. Method statement, quality plan, HSE plan
  tech_warranty_sla_path text not null,      -- 8. Warranty, support, SLA, local spares, RMA
  tech_team_org_chart_path text not null,    -- 9. Project team and organisation chart

  -- Section 7.2 — Envelope 2: Financial Proposal (upload)
  fin_proposal_template_path text not null,  -- Appendix D template, printed and signed

  created_at timestamptz not null default now(),

  constraint bid_submissions_company_len check (char_length(company_name) between 2 and 200),
  constraint bid_submissions_address_len check (char_length(registered_address) between 2 and 500),
  constraint bid_submissions_cac_len check (char_length(cac_number) between 4 and 50),
  constraint bid_submissions_signatory1_len check (char_length(f1_signatory) between 2 and 120),
  constraint bid_submissions_signatory2_len check (char_length(f2_signatory) between 2 and 120),
  constraint bid_submissions_email_len check (char_length(contact_email) <= 254),
  constraint bid_submissions_email_fmt check (contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  constraint bid_submissions_phone_len check (char_length(contact_phone) between 7 and 25),
  constraint bid_submissions_declarations
    check (agrees_validity_30_days = true and agrees_no_relationship = true)
);

-- ------------------------------------------------------------
-- 2) Row Level Security — anonymous INSERT only
-- ------------------------------------------------------------
alter table public.bid_submissions enable row level security;

-- Wipe ANY policies on the table first (stray/duplicate policies from manual
-- dashboard edits would otherwise keep rejecting inserts), then recreate the
-- exact policy the app relies on.
do $$
declare r record;
begin
  for r in select polname from pg_policy where polrelid = 'public.bid_submissions'::regclass loop
    execute format('drop policy if exists %I on public.bid_submissions', r.polname);
  end loop;
end $$;

create policy "anon can submit bids"
  on public.bid_submissions
  for insert
  to anon
  with check (
    agrees_validity_30_days = true
    and agrees_no_relationship = true
  );

-- Explicit grants (raw-SQL tables do not receive Supabase's automatic public
-- privileges). anon may SELECT for PostgREST mechanics (e.g. RETURNING ids
-- after insert) and INSERT to submit — but RLS has no SELECT policy, so zero
-- rows are ever returned to anon.
grant select, insert on public.bid_submissions to anon;
-- Admin portal (/admin) reads via the service_role key (bypasses RLS but still
-- needs table privileges — raw-SQL tables get none by default).
grant select on public.bid_submissions to service_role;
revoke update, delete, truncate on public.bid_submissions from anon;
revoke update, delete, truncate on public.bid_submissions from authenticated;

-- ------------------------------------------------------------
-- 3) Storage bucket — private, 10 MB per file, PDF/PNG/JPG only
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'bid-submissions',
  'bid-submissions',
  false,
  10485760, -- 10 MB
  array['application/pdf', 'image/png', 'image/jpeg']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ------------------------------------------------------------
-- 4) Storage policy — anonymous upload only (no read/update/delete)
-- ------------------------------------------------------------
drop policy if exists "anon can upload bid files" on storage.objects;
create policy "anon can upload bid files"
  on storage.objects
  for insert
  to anon
  with check (bucket_id = 'bid-submissions');

-- ------------------------------------------------------------
-- 5) Section 7.1 / 7.2 proposal upload columns
--    Idempotent: safe to re-run if the table already exists from an
--    earlier version of this script (existing rows leave these nullable;
--    fresh installs get NOT NULL from the create table above).
-- ------------------------------------------------------------
alter table public.bid_submissions add column if not exists tech_cover_letter_path text;
alter table public.bid_submissions add column if not exists tech_company_profile_path text;
alter table public.bid_submissions add column if not exists tech_proposed_solution_path text;
alter table public.bid_submissions add column if not exists tech_compliance_sheet_path text;
alter table public.bid_submissions add column if not exists tech_storage_calculation_path text;
alter table public.bid_submissions add column if not exists tech_implementation_plan_path text;
alter table public.bid_submissions add column if not exists tech_method_statement_path text;
alter table public.bid_submissions add column if not exists tech_warranty_sla_path text;
alter table public.bid_submissions add column if not exists tech_team_org_chart_path text;
alter table public.bid_submissions add column if not exists fin_proposal_template_path text;

-- ============================================================
-- Done. Verify under:
--   Table Editor → bid_submissions
--   Storage → bid-submissions (Private)
-- ============================================================