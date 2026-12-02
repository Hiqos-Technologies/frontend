import { FloatingLabelInput } from "@/components/floating-label-input";
import { FloatingLabelTextarea } from "@/components/floating-label-textarea";
import { BidFileField } from "@/components/bid-file-field";
import { CheckboxField, DateField, SectionCard } from "../form-controls";
import { SIGNATURE_SLOTS, type BidFormSectionProps } from "../types";

/** Appendix F.1 declaration — verbatim from the RFP document. */
const DECLARATION_F1 =
  "We, the undersigned, having examined the RFP documents and all addenda, offer to supply, install, test and commission the Phase 1 & 2 surveillance system in accordance with the RFP for the sum stated in our Financial Proposal. We confirm that our proposal remains valid for 30 days from the submission deadline.";

/** Step 1 — Appendix F.1 Bid Submission Form. */
export function BidFormSection({ fields, files, errors, onField, onFile, rfpReference }: BidFormSectionProps) {
  return (
    <>
      {/* Appendix F header */}
      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-6 text-sm text-gray-700 leading-relaxed">
        <p>
          <span className="font-semibold">To:</span> Pinnock Beach Estate, c/o HIQOS
          Technologies (Consultant)
        </p>
        <p className="mt-1">
          <span className="font-semibold">RFP reference:</span> {rfpReference}
        </p>
      </div>

      <SectionCard title="Appendix F.1 — Bid Submission Form">
        <blockquote className="border-l-4 border-[#1d84d0] bg-white rounded-r-md p-4 text-sm text-gray-700 leading-relaxed mb-6">
          {DECLARATION_F1}
        </blockquote>
        <CheckboxField
          id="agrees_validity"
          checked={fields.agrees_validity_30_days}
          onChange={(v) => onField("agrees_validity_30_days", v)}
          label="We confirm that our proposal remains valid for 30 days from the submission deadline."
          error={errors.agrees_validity_30_days}
        />
        <FloatingLabelInput
          id="company_name"
          name="company_name"
          type="text"
          value={fields.company_name}
          onChange={(e) => onField("company_name", e.target.value)}
          placeholder="Company name"
          error={errors.company_name}
        />
        <FloatingLabelTextarea
          id="registered_address"
          name="registered_address"
          value={fields.registered_address}
          onChange={(e) => onField("registered_address", e.target.value)}
          placeholder="Registered address"
          error={errors.registered_address}
        />
        <FloatingLabelInput
          id="cac_number"
          name="cac_number"
          type="text"
          value={fields.cac_number}
          onChange={(e) => onField("cac_number", e.target.value)}
          placeholder="CAC number"
          error={errors.cac_number}
        />
        <FloatingLabelInput
          id="f1_signatory"
          name="f1_signatory"
          type="text"
          value={fields.f1_signatory}
          onChange={(e) => onField("f1_signatory", e.target.value)}
          placeholder="Authorised signatory (name and title)"
          error={errors.f1_signatory}
        />
        <DateField
          id="f1_date"
          label="Date"
          value={fields.f1_date}
          onChange={(v) => onField("f1_date", v)}
          error={errors.f1_date}
        />
        {SIGNATURE_SLOTS.filter((s) => s.key === "f1_signature").map((s) => (
          <BidFileField
            key={s.key}
            label={s.label}
            description={s.description}
            file={files[s.key] ?? null}
            error={errors[s.key]}
            onFile={(f) => onFile(s.key, f)}
          />
        ))}
      </SectionCard>
    </>
  );
}
