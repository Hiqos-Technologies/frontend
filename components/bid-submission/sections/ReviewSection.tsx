import { CheckCircle2, Circle } from "lucide-react";
import { SectionCard } from "../form-controls";
import {
  DOCUMENT_SLOTS,
  FINANCIAL_SLOTS,
  SIGNATURE_SLOTS,
  TECHNICAL_SLOTS,
  type BidFormSectionProps,
  type FileSlotConfig,
} from "../types";

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3 py-2 border-b border-gray-100 last:border-0">
      <dt className="text-sm text-gray-500 sm:w-56 shrink-0">{label}</dt>
      <dd className="text-sm text-gray-900 font-medium break-words">{value || "—"}</dd>
    </div>
  );
}

function FileRows({
  title,
  slots,
  files,
}: {
  title: string;
  slots: FileSlotConfig[];
  files: Partial<Record<string, File>>;
}) {
  return (
    <div className="mt-4">
      <h3 className="text-sm font-bold text-gray-800 mb-2">{title}</h3>
      <ul className="space-y-1.5">
        {slots.map((s) => {
          const file = files[s.key];
          return (
            <li key={s.key} className="flex items-start gap-2 text-sm">
              {file ? (
                <CheckCircle2 size={16} className="text-green-600 mt-0.5 shrink-0" />
              ) : (
                <Circle size={16} className="text-gray-300 mt-0.5 shrink-0" />
              )}
              <span className="text-gray-700">
                {s.label}
                {file && (
                  <span className="block text-xs text-gray-500 truncate">{file.name}</span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Step 7 — full review of every entry before the final submission. */
export function ReviewSection({ fields, files }: BidFormSectionProps) {
  return (
    <SectionCard title="Review Your Submission">
      <dl className="mb-2">
        <Row label="Company name" value={fields.company_name} />
        <Row label="Registered address" value={fields.registered_address} />
        <Row label="CAC number" value={fields.cac_number} />
        <Row label="Authorised signatory (F.1)" value={fields.f1_signatory} />
        <Row label="Date (F.1)" value={fields.f1_date} />
        <Row label="Authorised signatory (F.2)" value={fields.f2_signatory} />
        <Row label="Date (F.2)" value={fields.f2_date} />
        <Row label="Email" value={fields.contact_email} />
        <Row label="Phone" value={fields.contact_phone} />
        <Row
          label="30-day validity confirmed"
          value={fields.agrees_validity_30_days ? "Yes" : ""}
        />
        <Row
          label="No-relationship declaration confirmed"
          value={fields.agrees_no_relationship ? "Yes" : ""}
        />
      </dl>

      <FileRows title="Signatures & stamps" slots={SIGNATURE_SLOTS} files={files} />
      <FileRows title="Mandatory documents (Section 6.2)" slots={DOCUMENT_SLOTS} files={files} />
      <FileRows title="Technical Proposal (Section 7.1)" slots={TECHNICAL_SLOTS} files={files} />
      <FileRows title="Financial Proposal (Section 7.2)" slots={FINANCIAL_SLOTS} files={files} />

      <p className="mt-5 text-xs text-gray-500">
        Use the Back button (or click a completed step above) to change anything before
        submitting. All uploads are final once submitted.
      </p>
    </SectionCard>
  );
}
