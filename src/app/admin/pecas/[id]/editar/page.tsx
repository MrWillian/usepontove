import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BrowserPecaForm } from "@/components/admin/BrowserPecaForm";
import { requireArtisan } from "@/lib/auth";
import { getPeca, PecasError, type Peca } from "@/lib/pecas/repo";
import { createClient } from "@/lib/supabase/server";
import { savePeca } from "../../../actions";
import styles from "../../pecas.module.css";

const MISSING_CODES = ["PGRST116", "22P02"];

type Params = Promise<{ id: string }>;

async function EditarPecaForm({ params }: { params: Params }) {
  await requireArtisan();
  const { id } = await params;
  let peca: Peca;
  try {
    peca = await getPeca(await createClient(), id);
  } catch (error) {
    // 404 only when the piece is missing (no row, or an id that is not a
    // uuid); an outage or network error must not look like a missing piece.
    if (error instanceof PecasError && MISSING_CODES.includes(error.code ?? "")) {
      notFound();
    }
    throw error;
  }
  return <BrowserPecaForm mode="edit" peca={peca} save={savePeca} />;
}

export default function EditarPecaPage({ params }: { params: Params }) {
  return (
    <section className={styles.section}>
      <h1>Editar peça</h1>
      <Suspense fallback={null}>
        <EditarPecaForm params={params} />
      </Suspense>
    </section>
  );
}
