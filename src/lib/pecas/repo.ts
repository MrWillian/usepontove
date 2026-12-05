import type { SupabaseClient } from "@supabase/supabase-js";
import { sortNewestFirst } from "./rules";

export type Peca = {
  id: string;
  nome: string;
  descricao: string;
  fotoPath: string;
  createdAt: string;
  updatedAt: string;
};

export type PecaWrite = {
  nome: string;
  descricao: string;
  fotoPath: string;
};

export class PecasError extends Error {
  // PostgREST error code, e.g. PGRST116 when no row matched.
  readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = "PecasError";
    this.code = code;
  }
}

type Row = {
  id: string;
  nome: string;
  descricao: string;
  foto_path: string;
  created_at: string;
  updated_at: string;
};

const toPeca = (r: Row): Peca => ({
  id: r.id,
  nome: r.nome,
  descricao: r.descricao,
  fotoPath: r.foto_path,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const toRow = (w: PecaWrite) => ({
  nome: w.nome,
  descricao: w.descricao,
  foto_path: w.fotoPath,
});

function check(error: { message: string; code?: string } | null) {
  if (error) throw new PecasError(error.message, error.code);
}

export async function listPecas(db: SupabaseClient): Promise<Peca[]> {
  const { data, error } = await db
    .from("pecas")
    .select()
    .order("created_at", { ascending: false });
  check(error);
  return sortNewestFirst((data as Row[]).map(toPeca));
}

export async function getPeca(db: SupabaseClient, id: string): Promise<Peca> {
  const { data, error } = await db
    .from("pecas")
    .select()
    .eq("id", id)
    .single();
  check(error);
  return toPeca(data as Row);
}

export async function insertPeca(
  db: SupabaseClient,
  input: PecaWrite,
): Promise<Peca> {
  const { data, error } = await db
    .from("pecas")
    .insert(toRow(input))
    .select()
    .single();
  check(error);
  return toPeca(data as Row);
}

export async function updatePeca(
  db: SupabaseClient,
  id: string,
  input: PecaWrite,
): Promise<Peca> {
  const { data, error } = await db
    .from("pecas")
    .update({ ...toRow(input), updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();
  check(error);
  return toPeca(data as Row);
}

export async function deletePeca(db: SupabaseClient, id: string): Promise<void> {
  const { error } = await db.from("pecas").delete().eq("id", id);
  check(error);
}

export async function uploadFoto(
  db: SupabaseClient,
  path: string,
  file: File | Blob,
): Promise<void> {
  const { error } = await db.storage.from("pecas").upload(path, file);
  check(error);
}

export async function removeFoto(db: SupabaseClient, path: string): Promise<void> {
  const { error } = await db.storage.from("pecas").remove([path]);
  check(error);
}

export function fotoUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/$/, "");
  return `${base}/storage/v1/object/public/pecas/${path}`;
}
