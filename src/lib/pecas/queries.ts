import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "@/lib/supabase/public";
import { listPecas, type Peca } from "./repo";

export async function getPecasPublic(): Promise<Peca[]> {
  "use cache";
  cacheTag("pecas");
  cacheLife("hours");
  // A failed read throws, so the failure is never cached.
  return listPecas(publicClient());
}
