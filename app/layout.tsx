import "./globals.css";

import GsapCleaner from "@/components/GsapCleaner";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hiqos Tech",
  description: "",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`antialiased flex flex-col min-h-screen`}
      >
        <GsapCleaner>
          {children}
        </GsapCleaner>
      </body>
    </html>
  );
}
