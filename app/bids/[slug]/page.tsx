import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Download, ExternalLink } from "lucide-react";
import { bids, formatDate } from "@/lib/bids";

interface Props {
  params: Promise<{ slug: string }>;
}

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

        <div className="mt-8">
          <h2 className="text-xl font-bold text-white mb-4">Bid Document</h2>
          <div className="bg-white/5 border border-white/10 rounded-lg p-4">
            <iframe
              src={bid.pdfUrl}
              loading="lazy"
              title={`${bid.title} - bid document`}
              className="w-full h-[600px] rounded-md bg-white"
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
          {bid.open ? (
            <Link
              href={`/bids?bid=${bid.slug}#apply`}
              className="inline-block bg-[#e80500] hover:bg-[#c00400] text-white font-semibold px-8 py-3 rounded-lg transition-colors"
            >
              Apply for this Bid
            </Link>
          ) : (
            <p className="text-gray-400">
              Bidding for this opportunity is closed.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

