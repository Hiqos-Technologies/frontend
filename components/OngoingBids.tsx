"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { bids, formatDate } from "@/lib/bids";

gsap.registerPlugin(ScrollTrigger);

export default function OngoingBids() {
  const sectionRef = useRef<HTMLElement>(null);
  const openBids = bids.filter((bid) => bid.open).slice(0, 3);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (sectionRef.current) {
        gsap.fromTo(
          sectionRef.current,
          { y: 60, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  // Hide the whole section when there is nothing to show
  if (openBids.length === 0) return null;

  return (
    <section ref={sectionRef} className="mx-4 md:mx-8 lg:mx-16 my-16">
      <div className="text-center mb-10">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">
          Ongoing Bids
        </h2>
        <p className="text-gray-500 mt-3 max-w-2xl mx-auto">
          Explore our current invitations to bid. Open a bid to view or download
          the full document and submit your proposal.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {openBids.map((bid) => (
          <article
            key={bid.slug}
            className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col"
          >
            <span className="w-fit text-xs font-semibold uppercase tracking-wide bg-[#1b2232] text-white px-2.5 py-1 rounded-full">
              {bid.category}
            </span>
            <h3 className="text-lg font-bold text-gray-900 mt-4">{bid.title}</h3>
            <p className="text-gray-600 text-sm mt-2 flex-1">
              {bid.briefDescription}
            </p>
            <p className="text-sm text-gray-500 mt-4 flex items-center gap-1.5">
              <CalendarDays size={16} />
              Deadline: {formatDate(bid.deadline)}
            </p>
            <Link
              href={`/bids/${bid.slug}`}
              className="mt-5 inline-flex items-center gap-1.5 text-[#e80500] hover:text-[#c00400] font-semibold text-sm transition-colors"
            >
              See more <ArrowRight size={16} />
            </Link>
          </article>
        ))}
      </div>

      <div className="text-center mt-8">
        <Link
          href="/bids"
          className="inline-flex items-center gap-2 bg-[#1b2232] hover:bg-[#141a26] text-white font-semibold px-6 py-3 rounded-lg transition-colors"
        >
          View All Bids <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}

