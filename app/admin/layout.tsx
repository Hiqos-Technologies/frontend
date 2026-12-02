import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "HIQOS Admin",
  robots: { index: false, follow: false },
};

/** Minimal shell for /admin — no public navbar/footer, no search indexing. */
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#1b2232] text-white">
      <div className="max-w-5xl mx-auto px-4 py-10">{children}</div>
    </div>
  );
}
