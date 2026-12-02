import { BidFileField } from "@/components/bid-file-field";
import { SectionCard } from "../form-controls";
import { FINANCIAL_SLOTS, type BidFormSectionProps } from "../types";

/** Step 6 — RFP Section 7.2, Envelope 2: Financial Proposal. */
export function FinancialProposalSection({ files, errors, onFile }: BidFormSectionProps) {
  return (
    <SectionCard title="Envelope 2 — Financial Proposal (RFP Section 7.2)">
      <p className="text-sm text-gray-600 mb-5">
        Upload your completed, printed and signed Financial Proposal Template
        (Appendix D), showing acceptance of the payment terms and validity period. The
        Excel file is only provided when the electronic copy is requested after the
        submission date (Section 7.3).
      </p>
      {FINANCIAL_SLOTS.map((s) => (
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
