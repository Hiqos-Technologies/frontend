import { CheckCircle2 } from "lucide-react";
import { SUBMISSION_DEADLINE_LABEL } from "@/lib/bid-submission";

interface SubmissionSuccessProps {
  submissionId: string;
  rfpReference: string;
}

/** Final confirmation panel shown after a successful submission. */
export function SubmissionSuccess({ submissionId, rfpReference }: SubmissionSuccessProps) {
  return (
    <div className="bg-green-50 border border-green-300 text-green-900 rounded-lg p-8 text-center shadow-lg">
      <CheckCircle2 size={48} className="mx-auto text-green-600" />
      <h2 className="text-2xl font-bold mt-4 font-montserrat">Bid submission received</h2>
      <p className="mt-2 text-sm text-green-800">
        Your Appendix F Bid Submission Form and Declaration for RFP{" "}
        <span className="font-semibold">{rfpReference}</span> has been recorded.
      </p>
      <div className="mt-4 inline-block bg-white border border-green-200 rounded-md px-4 py-2 text-sm">
        <span className="text-red-500">Submission reference: </span>
        <span className="font-mono font-semibold">{submissionId}</span>
      </div>
      <div className="mt-6 text-left text-sm bg-white border border-green-200 rounded-md p-4 leading-relaxed">
        
        <p>
         Thank you for your submission. Deadline still remains on {" "} 
          <strong>{SUBMISSION_DEADLINE_LABEL}</strong>. 
        </p>
      </div>
    </div>
  );
}
