"use client";

import { Button } from "@/components/ui/button";
import { FloatingLabelInput } from "@/components/floating-label-input";
import { FloatingLabelTextarea } from "@/components/floating-label-textarea";
import { bids } from "@/lib/bids";
import { useForm } from "@formspree/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

// TODO: Create a dedicated form at https://formspree.io (e.g. named "Bids")
// and replace the ID below so bid submissions land in their own inbox,
// separate from the contact form.
const BID_FORM_ID = "xkoveogz";

interface FormData {
  fullname: string;
  company: string;
  email: string;
  phone: string;
  bidAmount: string;
  message: string;
}

interface FormErrors {
  fullname?: string;
  email?: string;
  message?: string;
}

export default function BidForm() {
  const [state, formspreeSubmit] = useForm(BID_FORM_ID);
  const searchParams = useSearchParams();
  const selectedBid = bids.find((bid) => bid.slug === searchParams.get("bid"));

  const [formData, setFormData] = useState<FormData>({
    fullname: "",
    company: "",
    email: "",
    phone: "",
    bidAmount: "",
    message: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.fullname.trim()) {
      newErrors.fullname = "Full name is required";
    } else if (formData.fullname.trim().length < 2) {
      newErrors.fullname = "Full name must be at least 2 characters";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Proposal summary is required";
    } else if (formData.message.trim().length < 10) {
      newErrors.message = "Proposal summary must be at least 10 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name as keyof FormErrors]: undefined,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validateForm()) {
      await formspreeSubmit(e);
    }
  };

  if (state.succeeded) {
    return (
      <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-8 rounded-lg text-center">
        <p className="text-lg font-semibold">
          Thank you! Your bid has been received.
        </p>
        <p className="mt-2">
          {selectedBid
            ? `We will review your proposal for "${selectedBid.title}" and get back to you.`
            : "We will review your proposal and get back to you soon."}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#f5f5f5] rounded-lg p-8 shadow-lg">
      {selectedBid && (
        <div className="mb-6 inline-flex items-center gap-2 bg-[#1b2232] text-white text-sm font-semibold px-3 py-1.5 rounded-full">
          Bidding for: {selectedBid.title}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <input
          type="hidden"
          name="bidTitle"
          value={selectedBid ? selectedBid.title : "General Bid Submission"}
        />

        <FloatingLabelInput
          id="fullname"
          name="fullname"
          type="text"
          value={formData.fullname}
          onChange={handleChange}
          placeholder="Full Name"
          error={errors.fullname}
        />

        <FloatingLabelInput
          id="company"
          name="company"
          type="text"
          value={formData.company}
          onChange={handleChange}
          placeholder="Company / Organisation"
          optional={true}
        />
        <FloatingLabelInput
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Email Address"
          error={errors.email}
        />
        <FloatingLabelInput
          id="phone"
          name="phone"
          type="tel"
          value={formData.phone}
          onChange={handleChange}
          placeholder="Phone Number"
          optional={true}
        />
        <FloatingLabelInput
          id="bidAmount"
          name="bidAmount"
          type="text"
          value={formData.bidAmount}
          onChange={handleChange}
          placeholder="Bid Amount (optional)"
          optional={true}
        />
        <FloatingLabelTextarea
          id="message"
          name="message"
          value={formData.message}
          onChange={handleChange}
          placeholder="Proposal Summary"
          error={errors.message}
        />

        <Button
          type="submit"
          disabled={state.submitting}
          className="w-full h-11.25 bg-[#e80500] hover:bg-[#c00400] text-white font-semibold py-3 px-6 rounded-md transition-colors flex items-center justify-center gap-2"
        >
          {state.submitting ? (
            <>
              <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Submitting...
            </>
          ) : (
            "Submit Bid"
          )}
        </Button>
      </form>
    </div>
  );
}
