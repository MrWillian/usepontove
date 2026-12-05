import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BrowserPecaForm } from "@/components/admin/BrowserPecaForm";
import { requireArtisan } from "@/lib/auth";
import { getPeca, PecasError, type Peca } from "@/lib/pecas/repo";
import { createClient } from "@/lib/supabase/server";
import { savePeca } from "../../../actions";
import styles from "../../pecas.module.css";

type Params = Promise<{ id: string }>;

async function EditarPecaForm({ params }: { params: Params }) {
  await requireArtisan();
  const { id } = await params;
  let peca: Peca;
  try {
    peca = await getPeca(await createClient(), id);
  } catch (error) {
    // getPeca throws PecasError when no row has this id.
    if (error instanceof PecasError) notFound();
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
