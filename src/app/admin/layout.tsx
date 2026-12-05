import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer/Footer";
import { Header } from "@/components/Header/Header";

// Every /admin page stays out of search results (GAL-14).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="container">{children}</main>
      <Footer />
    </>
  );
}
