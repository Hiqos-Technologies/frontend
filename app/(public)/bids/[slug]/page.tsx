import { ArrowLeft, CalendarDays, Download, ExternalLink, Send } from "lucide-react";
import { bids, formatDate } from "@/lib/bids";

import Link from "next/link";
import type { Metadata } from "next";
import { isSubmissionClosed } from "@/lib/bid-submission";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return bids.map((bid) => ({ slug: bid.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const bid = bids.find((b) => b.slug === slug);
  if (!bid) return { title: "Bid Not Found | HIQOS" };
  return {
    title: `${bid.title} | HIQOS Bids & Tenders`,
    description: bid.briefDescription,
  };
}

export default async function BidDetailPage({ params }: Props) {
  const { slug } = await params;
  const bid = bids.find((b) => b.slug === slug);

  if (!bid) notFound();

  return (
    <div className="bg-[#1b2232] min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-16 pt-28">
        <Link
          href="/bids"
          className="inline-flex items-center gap-1.5 text-sm text-gray-300 hover:text-white transition-colors"
        >
          <ArrowLeft size={16} /> Back to all bids
        </Link>

        <div className="flex flex-wrap items-center gap-3 mt-6">
          <span className="w-fit text-xs font-semibold uppercase tracking-wide bg-white/10 text-white px-2.5 py-1 rounded-full">
            {bid.category}
          </span>
          {bid.open ? (
            <span className="text-xs font-semibold uppercase tracking-wide bg-green-500/20 text-green-300 px-2.5 py-1 rounded-full">
              Open for bids
            </span>
          ) : (
            <span className="text-xs font-semibold uppercase tracking-wide bg-red-600/20 text-red-300 px-2.5 py-1 rounded-full">
              Closed
            </span>
          )}
        </div>

        <h1 className="text-3xl md:text-4xl font-bold text-white mt-4">
          {bid.title}
        </h1>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-300 mt-4">
          <span>Posted: {formatDate(bid.postedDate)}</span>
          <span className="flex items-center gap-1.5">
            <CalendarDays size={16} /> Deadline: {formatDate(bid.deadline)}
          </span>
        </div>

        <div className="bg-[#f5f5f5] rounded-lg p-8 mt-8 text-gray-700 whitespace-pre-line leading-relaxed">
          {bid.fullDescription}
        </div>

        {bid.otherInfo && (
          <div className="mt-6">
            <h2 className="text-xl font-bold text-white mb-4">
              Please Note:
            </h2>
            <div className="bg-white/5 border border-white/10 rounded-lg p-6 font-bold text-gray-100 whitespace-pre-line leading-relaxed">
              {bid.otherInfo}
            </div>
          </div>
        )}

        <div className="mt-8">
          <h2 className="text-xl font-bold text-white mb-4">Bid Document</h2>
          <div className="bg-white/5 border border-white/10 rounded-lg p-4">
            <iframe
              src={bid.pdfUrl}
              loading="lazy"
              title={`${bid.title} - bid document`}
              className="w-full h-150 rounded-md bg-white"
            />
          </div>
          <div className="flex flex-wrap gap-3 mt-4">
            <a
              href={bid.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold px-4 py-2 rounded-md transition-colors"
            >
              <ExternalLink size={16} /> View PDF
            </a>
            <a
              href={bid.pdfUrl}
              download
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold px-4 py-2 rounded-md transition-colors"
            >
              <Download size={16} /> Download PDF
            </a>
          </div>
        </div>

        <div className="mt-12 text-center">
          {!isSubmissionClosed(bid.open) ? (
            <>
              <Link
                href={`/bids/${bid.slug}/submit`}
                className="inline-flex items-center gap-2 bg-[#e80500] hover:bg-[#c00400] text-white font-semibold px-6 py-3 rounded-md transition-colors"
              >
                <Send size={18} /> Submit a Bid
              </Link>
              <p className="text-gray-200 text-sm mt-4 max-w-xl mx-auto leading-relaxed">
                Complete the Appendix F Bid Submission Form and Declaration of No
                Relationship online, your Technical and
                Financial Proposals  before {" "}
                {formatDate(bid.deadline)}, 2:00 pm.
              </p>
            </>
          ) : (
            <p className="text-gray-400">
              {bid.open
                ? "The submission deadline for this opportunity has passed. Late proposals will not be considered."
                : "Bidding for this opportunity is closed."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

