import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireArtisan(): Promise<{ id: string }> {
  const supabase = await createClient();
  // getClaims compares the token expiry with Date.now(): keep it out of prerenders.
  await io();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) redirect("/admin/login");
  return { id };
}
