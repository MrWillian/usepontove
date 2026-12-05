import { connection } from "next/server";
import { Gallery } from "@/components/Gallery/Gallery";
import type { Peca } from "@/lib/pecas/repo";
import { getPecasPublic } from "@/lib/pecas/queries";

// Reads at request time, so the build never needs Supabase. A failed read
// is caught here and shown as the load error; it is never cached.
export async function PublicGallery() {
  await connection();
  let pecas: Peca[];
  try {
    pecas = await getPecasPublic();
  } catch {
    return <Gallery error />;
  }
  return <Gallery pecas={pecas} />;
}
