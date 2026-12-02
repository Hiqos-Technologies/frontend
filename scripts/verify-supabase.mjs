#!/usr/bin/env node
/**
 * Supabase connection verifier for the bid submission feature.
 *
 *   node scripts/verify-supabase.mjs          -> checks reachability + table exists
 *   node scripts/verify-supabase.mjs --full   -> also inserts a test row + uploads a
 *                                                test file (delete both afterwards;
 *                                                the row is named so it is easy to spot)
 *   node scripts/verify-supabase.mjs --admin  -> also checks the service_role path
 *                                                used by the /admin portal (table
 *                                                read + storage access)
 *
 * Reads NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY from .env.local.
 * No dependencies - uses the global fetch (Node 18+).
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const envPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".env.local");
const full = process.argv.includes("--full");
const admin = process.argv.includes("--admin");

function readEnv() {
  try {
    const raw = readFileSync(envPath, "utf-8");
    const vars = {};
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m) vars[m[1]] = m[2].trim();
    }
    return vars;
  } catch {
    return {};
  }
}

const env = readEnv();
const url = (env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const key2 = env.SUPABASE_SERVICE_ROLE_KEY || "";
const headers = { apikey: key, Authorization: `Bearer ${key}` };

let failures = 0;
const ok = (msg) => console.log("  [OK] " + msg);
const bad = (msg) => { failures++; console.log("  [FAIL] " + msg); };

console.log("Supabase verifier" + (full ? " (--full)" : "") + "\n");

// 1) Configuration
if (!url || !key) {
  bad("NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are not set in .env.local");
  console.log("\n  Fix: Dashboard > Project Settings > API > copy Project URL and the");
  console.log("       anon/publishable key into .env.local, then re-run this script.");
  process.exit(1);
}
ok(`Project URL: ${url}`);
ok(`Anon key: ${key.slice(0, 12)}... (${key.length} chars)`);

// 2) Table exists (RLS hides rows, so success + empty array is expected)
console.log("\n[1/2] Table public.bid_submissions");
try {
  const res = await fetch(`${url}/rest/v1/bid_submissions?select=id&limit=1`, { headers });
  const body = await res.text();
  if (res.ok) {
    ok("Table exists and anon access behaves correctly (RLS returns no rows)");
  } else if (res.status === 404 || body.includes("Could not find the table")) {
    bad("Table does NOT exist yet - run supabase/schema.sql in the dashboard SQL Editor");
  } else {
    bad(`Unexpected REST response: HTTP ${res.status} ${body.slice(0, 200)}`);
  }
} catch (err) {
  bad(`Could not reach the REST endpoint: ${err.message}`);
}

// 3) Full end-to-end test (optional)
if (full) {
  console.log("\n[2/2] Full test (insert row + upload file)");
  const d = new Date().toISOString().slice(0, 10);
  const row = {
    bid_slug: "connection-test",
    rfp_reference: "CONNECTION-TEST",
    company_name: "SUPABASE CONNECTION TEST - safe to delete",
    registered_address: "Test address",
    cac_number: "TEST-0000",
    f1_signatory: "Test Signatory",
    f1_signature_path: "submissions/connection-test/f1-signature.png",
    f1_date: d,
    agrees_validity_30_days: true,
    f2_signatory: "Test Signatory",
    f2_signature_path: "submissions/connection-test/f2-signature.png",
    f2_date: d,
    agrees_no_relationship: true,
    contact_email: "connection-test@example.com",
    contact_phone: "+234 000 000 0000",
    doc_incorporation_path: "submissions/connection-test/doc-incorporation.png",
    doc_tax_clearance_path: "submissions/connection-test/doc-tax-clearance.png",
    doc_financials_path: "submissions/connection-test/doc-financials.png",
    doc_bank_reference_path: "submissions/connection-test/doc-bank-reference.png",
    doc_manufacturer_auth_path: "submissions/connection-test/doc-manufacturer-auth.png",
    doc_completion_certificates_path: "submissions/connection-test/doc-completion-certificates.png",
    doc_team_cvs_path: "submissions/connection-test/doc-team-cvs.png",
    tech_cover_letter_path: "submissions/connection-test/tech-cover-letter.png",
    tech_company_profile_path: "submissions/connection-test/tech-company-profile.png",
    tech_proposed_solution_path: "submissions/connection-test/tech-proposed-solution.png",
    tech_compliance_sheet_path: "submissions/connection-test/tech-compliance-sheet.png",
    tech_storage_calculation_path: "submissions/connection-test/tech-storage-calculation.png",
    tech_implementation_plan_path: "submissions/connection-test/tech-implementation-plan.png",
    tech_method_statement_path: "submissions/connection-test/tech-method-statement.png",
    tech_warranty_sla_path: "submissions/connection-test/tech-warranty-sla.png",
    tech_team_org_chart_path: "submissions/connection-test/tech-team-org-chart.png",
    fin_proposal_template_path: "submissions/connection-test/fin-proposal-template.png",
  };
  try {
    console.log("Test agreement values:", {
      agrees_validity_30_days: row.agrees_validity_30_days,
      agrees_no_relationship: row.agrees_no_relationship,
    });
    // Minimal-return insert (no Prefer: return=representation): the id is
    // generated here and stored explicitly, so we never read the row back.
    // Required because the table is insert-only under RLS (no SELECT policy).
    const testId = randomUUID();
    const res = await fetch(`${url}/rest/v1/bid_submissions`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ ...row, id: testId }),
    });
    const body = await res.text();
    if (res.status === 201 || res.status === 200) {
      ok(`Test row inserted (RLS INSERT policy works). id=${testId}`);
      console.log("     > Delete it in Table Editor: bid_submissions (company starts with SUPABASE CONNECTION TEST)");
    } else {
      bad(`Insert failed: HTTP ${res.status} ${body.slice(0, 300)}`);
    }
  } catch (err) {
    bad(`Insert request failed: ${err.message}`);
  }

  try {
    // 1x1 transparent PNG
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
      "base64"
    );
    const testName = `verify-test-${Date.now()}.png`;
    const res = await fetch(
      `${url}/storage/v1/object/bid-submissions/submissions/connection-test/${testName}`,
      { method: "POST", headers: { ...headers, "Content-Type": "image/png" }, body: png }
    );
    const body = await res.text();
    if (res.ok) {
      ok("Test file uploaded to bucket bid-submissions (storage INSERT policy works)");
      console.log(`     > Delete it in Storage > bid-submissions > submissions/connection-test/ (${testName})`);
    } else if (res.status === 400 && body.includes("KeyAlreadyExists")) {
      ok("Storage upload policy works (a previous test file already exists)");
    } else if (res.status === 404 && body.includes("Bucket not found")) {
      bad("Storage bucket bid-submissions does NOT exist - re-run supabase/schema.sql (step 3 creates it)");
    } else {
      bad(`Storage upload failed: HTTP ${res.status} ${body.slice(0, 300)}`);
    }
  } catch (err) {
    bad(`Storage request failed: ${err.message}`);
  }
}

console.log(
  "\n" + (failures === 0 ? "ALL CHECKS PASSED - Supabase is linked and ready." : `${failures} check(s) failed - see above.`)
);
// 4) Admin portal path (optional)
if (admin) {
  console.log("[admin] service_role path (powers /admin portal)");
  if (!key2) {
    bad("SUPABASE_SERVICE_ROLE_KEY is not set in .env.local - paste it from Dashboard > Project Settings > API > service_role");
  } else {
    const h2 = { apikey: key2, Authorization: `Bearer ${key2}` };
    try {
      const res = await fetch(`${url}/rest/v1/bid_submissions?select=id&limit=1`, { headers: h2 });
      const body = await res.text();
      if (res.ok) {
        ok(`service_role can read bid_submissions (rows: ${JSON.parse(body).length})`);
      } else if (body.includes("permission denied")) {
        bad("service_role lacks table privileges - run: GRANT SELECT ON public.bid_submissions TO service_role;");
      } else {
        bad(`Unexpected response: HTTP ${res.status} ${body.slice(0, 200)}`);
      }
    } catch (err) {
      bad(`service_role request failed: ${err.message}`);
    }
    try {
      const png = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
        "base64"
      );
      const probePath = `submissions/connection-test/admin-probe-${Date.now()}.png`;
      const up = await fetch(`${url}/storage/v1/object/bid-submissions/${probePath}`, {
        method: "POST", headers: { ...h2, "Content-Type": "image/png" }, body: png,
      });
      if (up.ok) {
        ok("service_role can write the bid-submissions bucket");
        const dl = await fetch(`${url}/storage/v1/object/bid-submissions/${probePath}`, { headers: h2 });
        if (dl.ok) ok("service_role can download stored files (ZIP route will work)");
        else bad(`service_role download failed: HTTP ${dl.status}`);
      } else {
        bad(`service_role storage upload failed: HTTP ${up.status} ${(await up.text()).slice(0, 200)}`);
      }
    } catch (err) {
      bad(`storage request failed: ${err.message}`);
    }
  }
}

const summary = failures === 0
  ? "ALL CHECKS PASSED - Supabase is linked and ready."
  : String(failures) + " check(s) failed - see above.";
console.log("");
console.log(summary);
process.exit(failures === 0 ? 0 : 1);
