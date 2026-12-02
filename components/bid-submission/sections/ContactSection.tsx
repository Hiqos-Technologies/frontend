import { FloatingLabelInput } from "@/components/floating-label-input";
import { SectionCard } from "../form-controls";
import type { BidFormSectionProps } from "../types";

/** Step 3 — Contact details (used by the Estate to correspond with bidders). */
export function ContactSection({ fields, errors, onField }: BidFormSectionProps) {
  return (
    <SectionCard title="Contact Details">
      <FloatingLabelInput
        id="contact_email"
        name="contact_email"
        type="email"
        value={fields.contact_email}
        onChange={(e) => onField("contact_email", e.target.value)}
        placeholder="Email address"
        error={errors.contact_email}
      />
      <FloatingLabelInput
        id="contact_phone"
        name="contact_phone"
        type="tel"
        value={fields.contact_phone}
        onChange={(e) => onField("contact_phone", e.target.value)}
        placeholder="Phone number"
        error={errors.contact_phone}
      />
    </SectionCard>
  );
}
