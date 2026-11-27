// One-off helper: generates placeholder PDFs into public/bids/ so the bid
// pages have real documents to view/download before the official ones arrive.
// Run with:  node scripts/generate-placeholder-pdf.mjs
import { mkdirSync, writeFileSync } from "node:fs";

// Keep all text ASCII so string length == byte length (PDF offsets must be byte-accurate).
const esc = (s) =>
  s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");

function buildPdf(lines) {
  let y = 740;
  const stream = lines
    .map(([size, text]) => {
      const out = `BT /F1 ${size} Tf 72 ${y} Td (${esc(text)}) Tj ET\n`;
      y -= size + 16;
      return out;
    })
    .join("");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}endstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((o) => {
    pdf += `${String(o).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return pdf;
}

const docs = [
  {
    file: "cctv-surveillance-system-installation.pdf",
    lines: [
      [16, "HIQOS Ltd. - Bid Document"],
      [12, "CCTV Surveillance System Installation"],
      [12, ""],
      [11, "Scope: Supply, installation, testing and commissioning of a"],
      [11, "modern IP-based CCTV surveillance system for a corporate"],
      [11, "facility in Lagos."],
      [12, ""],
      [11, "Includes site survey, system design, equipment supply,"],
      [11, "commissioning, training and 12-month support."],
      [12, ""],
      [11, "Deadline: January 15, 2027"],
      [11, "Contact: business@hiqos.net | +234 806 502 2047"],
      [12, ""],
      [10, "(Placeholder document - replace with the official bid document.)"],
    ],
  },
  {
    file: "network-infrastructure-upgrade.pdf",
    lines: [
      [16, "HIQOS Ltd. - Bid Document"],
      [12, "Network Infrastructure Upgrade"],
      [12, ""],
      [11, "Scope: Design and deployment of a structured cabling and core"],
      [11, "network upgrade across a multi-campus environment."],
      [12, ""],
      [11, "Includes network audit, Cat6A and fiber backbone, core and"],
      [11, "distribution switches, redundancy and documentation."],
      [12, ""],
      [11, "Deadline: February 10, 2027"],
      [11, "Contact: business@hiqos.net | +234 806 502 2047"],
      [12, ""],
      [10, "(Placeholder document - replace with the official bid document.)"],
    ],
  },
  {
    file: "solar-power-system-deployment.pdf",
    lines: [
      [16, "HIQOS Ltd. - Bid Document"],
      [12, "Solar Power System Deployment"],
      [12, ""],
      [11, "Scope: Supply and deployment of a hybrid solar power system"],
      [11, "with battery storage for a 24/7 operations facility."],
      [12, ""],
      [11, "Includes load audit, panels, inverters, lithium storage,"],
      [11, "installation, surge protection and monitoring setup."],
      [12, ""],
      [11, "Deadline: January 31, 2027"],
      [11, "Contact: business@hiqos.net | +234 806 502 2047"],
      [12, ""],
      [10, "(Placeholder document - replace with the official bid document.)"],
    ],
  },
  {
    file: "control-room-fit-out-phase-ii.pdf",
    lines: [
      [16, "HIQOS Ltd. - Bid Document"],
      [12, "Control Room Fit-Out - Phase II"],
      [12, ""],
      [11, "Scope: Fit-out of a phase II control room including operator"],
      [11, "consoles, video walls and environmental systems."],
      [12, ""],
      [11, "Status: CLOSED. This bid is no longer accepting submissions."],
      [12, ""],
      [11, "Contact: business@hiqos.net | +234 806 502 2047"],
      [12, ""],
      [10, "(Placeholder document - replace with the official bid document.)"],
    ],
  },
];

const outDir = new URL("../public/bids/", import.meta.url);
mkdirSync(outDir, { recursive: true });

for (const doc of docs) {
  writeFileSync(new URL(`../public/bids/${doc.file}`, import.meta.url), buildPdf(doc.lines), "latin1");
  console.log(`Wrote public/bids/${doc.file}`);
}
console.log("Done.");
