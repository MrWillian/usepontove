import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Footer } from "@/components/Footer/Footer";
import { Gallery } from "@/components/Gallery/Gallery";
import { Header } from "@/components/Header/Header";
import type { Peca } from "@/lib/pecas/repo";
import { getPecasPublic } from "@/lib/pecas/queries";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Peças · Ponto Vê Ateliê",
};

// Reads at request time, so the build never needs Supabase. A failed read
// is caught here and shown as the load error; it is never cached.
async function PublicGallery() {
  await connection();
  let pecas: Peca[];
  try {
    pecas = await getPecasPublic();
  } catch {
    return <Gallery error />;
  }
  return <Gallery pecas={pecas} />;
}

export default function PecasPage() {
  return (
    <>
      <Header />
      <main className={`container ${styles.main}`}>
        <h1>Peças</h1>
        <Suspense fallback={null}>
          <PublicGallery />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
