export interface Bid {
  /** URL-friendly identifier used for the detail page route: /bids/[slug] */
  slug: string;
  title: string;
  /** Short text shown on the home page card and bids listing */
  briefDescription: string;
  /** Full text shown on the bid detail page */
  fullDescription: string;
  category: string;
  /** ISO date string (YYYY-MM-DD) */
  deadline: string;
  /** ISO date string (YYYY-MM-DD) */
  postedDate: string;
  /** Path to the PDF inside /public, e.g. "/bids/my-bid.pdf" */
  pdfUrl: string;
  /** Controls whether the bid accepts submissions */
  open: boolean;
}

/**
 * Add or update bids here, then drop the matching PDF into /public/bids/.
 * Set `open: false` to stop accepting submissions for a bid.
 */
export const bids: Bid[] = [
  {
    slug: "cctv-surveillance-system-installation",
    title: "CCTV Surveillance System Installation",
    briefDescription:
      "Supply, installation and configuration of a modern IP surveillance system for a corporate facility in Lagos.",
    fullDescription:
      "HIQOS Ltd. invites qualified vendors to bid for the supply, installation, testing and commissioning of a modern IP-based CCTV surveillance system for a corporate facility in Lagos.\n\nScope of work:\n- Site survey and system design\n- Supply of IP cameras, NVRs and mounting accessories\n- Installation, configuration and commissioning\n- End-user training and 12-month post-installation support\n\nSubmission:\nComplete the bid form on the Bids page before the stated deadline. Shortlisted vendors will be contacted for a technical evaluation.",
    category: "Security Systems",
    deadline: "2027-01-15",
    postedDate: "2026-11-20",
    pdfUrl: "/bids/cctv-surveillance-system-installation.pdf",
    open: true,
  },
  {
    slug: "network-infrastructure-upgrade",
    title: "Network Infrastructure Upgrade",
    briefDescription:
      "Design and deployment of a structured cabling and core network upgrade for a multi-campus environment.",
    fullDescription:
      "HIQOS Ltd. invites bids for the design and deployment of a structured cabling and core network infrastructure upgrade across a multi-campus environment.\n\nScope of work:\n- Network audit and redesign proposal\n- Structured cabling (Cat6A and fiber backbone)\n- Supply and configuration of core and distribution switches\n- Redundancy, monitoring and documentation\n\nSubmission:\nComplete the bid form on the Bids page before the stated deadline. All bids are treated as confidential.",
    category: "Networking",
    deadline: "2027-02-10",
    postedDate: "2026-11-24",
    pdfUrl: "/bids/network-infrastructure-upgrade.pdf",
    open: true,
  },
  {
    slug: "solar-power-system-deployment",
    title: "Solar Power System Deployment",
    briefDescription:
      "Supply and deployment of a hybrid solar power system with battery storage for a 24/7 operations facility.",
    fullDescription:
      "HIQOS Ltd. invites bids for the supply and deployment of a hybrid solar power system with battery storage to support a 24/7 operations facility.\n\nScope of work:\n- Load audit and energy requirement analysis\n- Supply of panels, inverters and lithium battery storage\n- Installation, earthing and surge protection\n- Performance monitoring setup and handover documentation\n\nSubmission:\nComplete the bid form on the Bids page before the stated deadline.",
    category: "Power Solutions",
    deadline: "2027-01-31",
    postedDate: "2026-11-26",
    pdfUrl: "/bids/solar-power-system-deployment.pdf",
    open: true,
  },
  {
    slug: "control-room-fit-out-phase-ii",
    title: "Control Room Fit-Out - Phase II",
    briefDescription:
      "Fit-out of a phase II control room including consoles, video walls and environmental systems.",
    fullDescription:
      "This phase II control room fit-out bid has closed. Thank you to all vendors who submitted entries. Shortlisted vendors have been contacted directly.\n\nFor future opportunities, please monitor this page or contact business@hiqos.net.",
    category: "Control Rooms",
    deadline: "2026-11-10",
    postedDate: "2026-09-30",
    pdfUrl: "/bids/control-room-fit-out-phase-ii.pdf",
    open: false,
  },
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Deterministic date formatting (avoids server/client locale mismatches). */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}
