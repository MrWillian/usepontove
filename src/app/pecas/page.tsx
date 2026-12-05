import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/components/Footer/Footer";
import { Header } from "@/components/Header/Header";
import styles from "./page.module.css";
import { PublicGallery } from "./PublicGallery";

export const metadata: Metadata = {
  title: "Peças · Ponto Vê Ateliê",
};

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
