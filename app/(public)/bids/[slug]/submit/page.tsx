import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileSignature } from "lucide-react";
import { bids, formatDate } from "@/lib/bids";
import { isSubmissionClosed, SUBMISSION_DEADLINE_LABEL } from "@/lib/bid-submission";
import { SUPABASE_CONFIGURED } from "@/lib/supabase";
import BidSubmissionForm from "@/components/BidSubmissionForm";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const bid = bids.find((b) => b.slug === slug);
  if (!bid) return { title: "Submit a Bid | HIQOS" };
  return {
    title: `Submit a Bid | ${bid.title} | HIQOS Bids & Tenders`,
    description: `Submit the Appendix F Bid Submission Form and Declaration for ${bid.rfpReference}.`,
  };
}

export default async function SubmitBidPage({ params }: Props) {
  const { slug } = await params;
  const bid = bids.find((b) => b.slug === slug);

  if (!bid) notFound();

  const closed = isSubmissionClosed(bid.open);

  return (
    <div className="bg-[#1b2232] min-h-screen">
      <div className="max-w-3xl mx-auto px-4 py-16 pt-28">
        <Link
          href={`/bids/${bid.slug}`}
          className="inline-flex items-center gap-1.5 text-sm text-gray-300 hover:text-white transition-colors"
        >
          <ArrowLeft size={16} /> Back to bid
        </Link>

        <h1 className="text-3xl md:text-4xl font-bold text-white mt-6">
          Submit a Bid
        </h1>
        <p className="text-gray-300 mt-3">{bid.title}</p>

        <div className="bg-white/5 border border-white/10 rounded-lg p-4 mt-4 text-sm text-gray-300">
          <p>
            <span className="text-gray-400">RFP reference:</span>{" "}
            <span className="text-white font-medium">{bid.rfpReference}</span>
          </p>
          <p className="mt-1">
            <span className="text-gray-400">Deadline:</span>{" "}
            <span className="text-white font-medium">{SUBMISSION_DEADLINE_LABEL}</span>{" "}
            <span className="text-gray-400">
              ({formatDate(bid.deadline)})
            </span>
          </p>
        </div>

        <div className="mt-8">
          {closed ? (
            <div className="bg-red-500/10 border border-red-500/30 text-red-200 rounded-lg p-6 text-sm leading-relaxed">
              <p className="font-semibold text-red-100 mb-2">
                {bid.open ? "Submission deadline passed" : "Bidding closed"}
              </p>
              <p>
                {bid.open
                  ? `The submission deadline (${SUBMISSION_DEADLINE_LABEL}) has passed. In line with Section 7.3 of the RFP, late proposals will not be considered.`
                  : "Bidding for this opportunity is closed."}
              </p>
            </div>
          ) : !SUPABASE_CONFIGURED ? (
            <div className="bg-yellow-50 border border-yellow-300 text-yellow-900 rounded-lg p-6 text-sm leading-relaxed">
              <p className="font-bold text-base mb-2">Supabase is not configured yet</p>
              <p className="mb-3">
                This form needs Supabase credentials to store submissions. Set-up takes
                about 5 minutes:
              </p>
              <ol className="list-decimal list-inside space-y-2">
                <li>
                  Create a free project at{" "}
                  <span className="font-mono">supabase.com</span> (region: London).
                </li>
                <li>
                  In <span className="font-mono">.env.local</span>, set{" "}
                  <span className="font-mono">NEXT_PUBLIC_SUPABASE_URL</span> and{" "}
                  <span className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</span> from{" "}
                  <span className="font-mono">Project Settings → API</span>.
                </li>
                <li>
                  Run <span className="font-mono">supabase/schema.sql</span> in the
                  Supabase SQL Editor (creates the table, RLS and the storage bucket).
                </li>
                <li>Restart the dev server.</li>
              </ol>
            </div>
          ) : (
            <BidSubmissionForm slug={bid.slug} rfpReference={bid.rfpReference} />
          )}
        </div>

        {!closed && (
          <p className="text-gray-400 text-xs mt-6 flex items-center gap-1.5">
            <FileSignature size={14} />
            Appendix F — Bid Submission Form and Declaration (RFP Section 7 / Appendix F).
          </p>
        )}
      </div>
    </div>
  );
}
