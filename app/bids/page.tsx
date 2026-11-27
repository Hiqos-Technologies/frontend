import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CalendarDays, Download, ExternalLink } from "lucide-react";
import BidForm from "@/components/bid-form";
import { bids, formatDate } from "@/lib/bids";

export const metadata: Metadata = {
  title: "Bids & Tenders | HIQOS",
  description:
    "Explore ongoing bids and tenders at HIQOS. View or download bid documents and submit your proposal online.",
};

export default function BidsPage() {
  const openBids = bids.filter((bid) => bid.open);
  const closedBids = bids.filter((bid) => !bid.open);

  return (
    <div className="bg-[#1b2232] min-h-screen">
      <div className="max-w-5xl mx-auto px-4 py-16 pt-28">
        <h1 className="text-4xl font-bold text-white text-center pb-4">
          Bids &amp; Tenders
        </h1>
        <p className="text-gray-300 text-center mb-10 max-w-2xl mx-auto">
          Browse our current invitations to bid. Open a bid to view or download
          the full document, then submit your proposal below.
        </p>

        {openBids.length === 0 ? (
          <div className="bg-white/5 border border-white/10 rounded-lg p-8 text-center text-gray-300">
            There are no open bids at the moment. Please check back soon.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {openBids.map((bid) => (
              <article
                key={bid.slug}
                className="bg-[#f5f5f5] rounded-lg p-6 shadow-lg flex flex-col"
              >
                <span className="w-fit text-xs font-semibold uppercase tracking-wide bg-[#1b2232] text-white px-2.5 py-1 rounded-full">
                  {bid.category}
                </span>
                <h2 className="text-xl font-bold text-gray-900 mt-3">
                  {bid.title}
                </h2>
                <p className="text-gray-600 mt-2 flex-1">
                  {bid.briefDescription}
                </p>
                <p className="text-sm text-gray-500 mt-3 flex items-center gap-1.5">
                  <CalendarDays size={16} />
                  Deadline: {formatDate(bid.deadline)}
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-5">
                  <Link
                    href={`/bids/${bid.slug}`}
                    className="bg-[#e80500] hover:bg-[#c00400] text-white text-sm font-semibold px-4 py-2 rounded-md transition-colors"
                  >
                    See full details
                  </Link>
                  <a
                    href={bid.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-gray-700 hover:text-[#e80500] font-semibold transition-colors"
                  >
                    <ExternalLink size={16} /> View PDF
                  </a>
                  <a
                    href={bid.pdfUrl}
                    download
                    className="inline-flex items-center gap-1.5 text-sm text-gray-700 hover:text-[#e80500] font-semibold transition-colors"
                  >
                    <Download size={16} /> Download
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}

        {closedBids.length > 0 && (
          <>
            <h2 className="text-2xl font-bold text-white mt-14 mb-6">
              Closed Bids
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              {closedBids.map((bid) => (
                <article
                  key={bid.slug}
                  className="bg-white/5 border border-white/10 rounded-lg p-6 opacity-75"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="w-fit text-xs font-semibold uppercase tracking-wide bg-white/10 text-white px-2.5 py-1 rounded-full">
                      {bid.category}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wide bg-red-600/20 text-red-300 px-2.5 py-1 rounded-full">
                      Closed
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white mt-3">
                    {bid.title}
                  </h3>
                  <p className="text-gray-400 text-sm mt-2">
                    {bid.briefDescription}
                  </p>
                  <Link
                    href={`/bids/${bid.slug}`}
                    className="inline-block mt-4 text-sm text-gray-300 hover:text-white underline underline-offset-4 transition-colors"
                  >
                    View details
                  </Link>
                </article>
              ))}
            </div>
          </>
        )}

        <section id="apply" className="mt-16 scroll-mt-28">
          <h2 className="text-3xl font-bold text-white text-center pb-2">
            Submit Your Bid
          </h2>
          <p className="text-gray-300 text-center mb-8 max-w-2xl mx-auto">
            Fill in the form below to submit your bid. Fields marked optional
            can be skipped.
          </p>
          <div className="max-w-2xl mx-auto">
            <Suspense
              fallback={
                <div className="bg-[#f5f5f5] rounded-lg p-8 text-center text-gray-500">
                  Loading form...
                </div>
              }
            >
              <BidForm />
            </Suspense>
          </div>
        </section>
      </div>
    </div>
  );
}
