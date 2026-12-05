import { Suspense } from "react";
import { BrowserPecaForm } from "@/components/admin/BrowserPecaForm";
import { requireArtisan } from "@/lib/auth";
import { savePeca } from "../../actions";
import styles from "../pecas.module.css";

async function NovaPecaForm() {
  await requireArtisan();
  return <BrowserPecaForm mode="create" save={savePeca} />;
}

export default function NovaPecaPage() {
  return (
    <section className={styles.section}>
      <h1>Nova peça</h1>
      <Suspense fallback={null}>
        <NovaPecaForm />
      </Suspense>
    </section>
  );
}
