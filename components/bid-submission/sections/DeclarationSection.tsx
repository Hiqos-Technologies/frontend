import { FloatingLabelInput } from "@/components/floating-label-input";
import { BidFileField } from "@/components/bid-file-field";
import { CheckboxField, DateField, SectionCard } from "../form-controls";
import { SIGNATURE_SLOTS, type BidFormSectionProps } from "../types";

/** Appendix F.2 declaration — verbatim from the RFP document. */
const DECLARATION_F2 =
  "We declare that no director, shareholder or employee of our company has any relationship with any resident of Pinnock Beach Estate that could influence the award or execution of this contract.";

/** Step 2 — Appendix F.2 Declaration of No Relationship. */
export function DeclarationSection({ fields, files, errors, onField, onFile }: BidFormSectionProps) {
  return (
    <SectionCard title="Appendix F.2 — Declaration of No Relationship">
      <blockquote className="border-l-4 border-[#1d84d0] bg-white rounded-r-md p-4 text-sm text-gray-700 leading-relaxed mb-6">
        {DECLARATION_F2}
      </blockquote>
      <CheckboxField
        id="agrees_no_relationship"
        checked={fields.agrees_no_relationship}
        onChange={(v) => onField("agrees_no_relationship", v)}
        label="I confirm this declaration on behalf of the company."
        error={errors.agrees_no_relationship}
      />
      <FloatingLabelInput
        id="f2_signatory"
        name="f2_signatory"
        type="text"
        value={fields.f2_signatory}
        onChange={(e) => onField("f2_signatory", e.target.value)}
        placeholder="Authorised signatory (name and title)"
        error={errors.f2_signatory}
      />
      <DateField
        id="f2_date"
        label="Date"
        value={fields.f2_date}
        onChange={(v) => onField("f2_date", v)}
        error={errors.f2_date}
      />
      {SIGNATURE_SLOTS.filter((s) => s.key === "f2_signature").map((s) => (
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
  );
}
