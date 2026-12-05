import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireArtisan(): Promise<{ id: string }> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) redirect("/admin/login");
  return { id };
}
