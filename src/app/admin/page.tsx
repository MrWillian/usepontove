import { Suspense } from "react";
import { AdminList } from "@/components/admin/AdminList";
import { requireArtisan } from "@/lib/auth";
import { listPecas } from "@/lib/pecas/repo";
import { createClient } from "@/lib/supabase/server";
import { removePeca, signOut } from "./actions";

type SearchParams = Promise<{ ok?: string | string[] }>;

// Reads the session and the pieces at request time, behind the boundary.
async function Pecas({ searchParams }: { searchParams: SearchParams }) {
  await requireArtisan();
  const { ok } = await searchParams;
  const pecas = await listPecas(await createClient());
  return (
    <AdminList
      pecas={pecas}
      ok={typeof ok === "string" ? ok : undefined}
      remove={removePeca}
      signOut={signOut}
    />
  );
}

export default function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={null}>
      <Pecas searchParams={searchParams} />
    </Suspense>
  );
}
