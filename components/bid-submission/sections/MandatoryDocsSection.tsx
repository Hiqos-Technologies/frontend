import { BidFileField } from "@/components/bid-file-field";
import { SectionCard } from "../form-controls";
import { DOCUMENT_SLOTS, type BidFormSectionProps } from "../types";

/** Step 4 — RFP Section 6.2 mandatory documents. */
export function MandatoryDocsSection({ files, errors, onFile }: BidFormSectionProps) {
  return (
    <SectionCard title="Mandatory Documents (RFP Section 6.2)">
      <p className="text-sm text-gray-600 mb-5">
        Upload each of the following mandatory documents. Item 8 of Section 6.2 (signed
        Bid Submission Form and Declaration of No Relationship) is covered by the two
        signature and stamp uploads in the earlier steps.
      </p>
      {DOCUMENT_SLOTS.map((s) => (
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
