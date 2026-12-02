import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { SidebarProvider } from "@/components/SidebarContext";

/** Chrome (navbar/sidebar/footer) shared by all public pages. */
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <Sidebar />
    </SidebarProvider>
  );
}
