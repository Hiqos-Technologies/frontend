export interface Bid {
  /** URL-friendly identifier used for the detail page route: /bids/[slug] */
  slug: string;
  /** Official RFP reference shown on the detail page and the submission form */
  rfpReference: string;
  title: string;
  /** Short text shown on the home page card and bids listing */
  briefDescription: string;
  /** Full text shown on the bid detail page */
  fullDescription: string;
  /** Optional extra details shown only on the bid detail page (/bids/[slug]) */
  otherInfo?: string;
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
    slug: "pinnock-beach-estate-cctv-surveillance-phase-1-2",
    rfpReference: "PBE/HIQOS/CCTV/RFP/2026/01",
    title:
      "Pinnock Beach Estate – Estate-wide IP CCTV Surveillance System (Phase 1 & 2)",
    briefDescription:
      "Supply, installation, testing and commissioning of an estate-wide IP CCTV surveillance system, surveillance control room and access control integration for Pinnock Beach Estate, Lekki, Lagos.",
    fullDescription:
      "HIQOS Technologies, the Consultant on behalf of Pinnock Beach Estate (Lekki Peninsula II, Lagos), invites qualified contractors to submit technical and financial proposals for the supply, installation, testing, commissioning, training and support of an estate-wide IP CCTV surveillance system for Phases 1 & 2 of the Estate (RFP PBE/HIQOS/CCTV/RFP/2026/01).\n\nScope of work:\n- 140 surveillance cameras at 82 camera locations (including 4 anti-corrosion PTZ cameras) covering the perimeter, internal roads and junctions, gates, school frontage and recreation areas\n- Speed tracking system: radar speed tracking cameras with ANPR and LED speed display boards\n- 4 driver face-recognition cameras at the vehicle gates\n- Central surveillance control room with field network and fibre backbone\n- Civil works, power and earthing\n- Integration of the gate access control systems into the control room\n\nBid structure:\nTwo envelopes – a Technical Proposal and a Financial Proposal.\n\nSubmission:\nProposals must be prepared and submitted in line with the format, requirements and timetable set out in the RFP document before the stated deadline. Attendance at the pre-bid briefing and site visit is mandatory. Shortlisted bidders will be contacted for technical evaluation.",
    otherInfo:   "There shall be a Pre-Bid meeting on Monday, 7th December, 2026 at 10:00 am (WAT) at the Estate Office, Pinnock Beach Estate, Jakande, Lekki, Lagos State. Attendance is mandatory for all prospective bidders.",
    category: "Security Systems",
    deadline: "2026-12-11",
    postedDate: "2026-12-01",
    pdfUrl: "/bids/Pinnock-Beach-Estate-Phase-1&2-RFP-CCTV-Surveillance.pdf",
    open: true,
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
