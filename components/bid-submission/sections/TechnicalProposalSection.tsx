import { BidFileField } from "@/components/bid-file-field";
import { SectionCard } from "../form-controls";
import { TECHNICAL_SLOTS, type BidFormSectionProps } from "../types";

/** Step 5 — RFP Section 7.1, Envelope 1: Technical Proposal. */
export function TechnicalProposalSection({ files, errors, onFile }: BidFormSectionProps) {
  return (
    <SectionCard title="Envelope 1 — Technical Proposal (RFP Section 7.1)">
      <p className="text-sm text-gray-600 mb-5">
        Upload the nine items that make up your Technical Proposal. The mandatory
        documents part of item 2 are uploaded in their own step. In line with Section
        7.2, <strong>prices shall not appear anywhere in the Technical Proposal</strong>.
      </p>
      {TECHNICAL_SLOTS.map((s) => (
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
