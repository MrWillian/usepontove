"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireArtisan } from "@/lib/auth";
import {
  deletePeca,
  getPeca,
  insertPeca,
  PecasError,
  removeFoto,
  updatePeca,
} from "@/lib/pecas/repo";
import { validatePeca } from "@/lib/pecas/rules";
import { createClient } from "@/lib/supabase/server";

export type SignInState = { error: string } | null;

export async function signIn(
  _prev: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (error) return { error: "E-mail ou senha incorretos." };
  redirect("/admin");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export type ActionError = { error: string };

export type SavePecaInput = {
  id?: string;
  nome: string;
  descricao: string;
  fotoPath?: string;
};

const SAVE_ERROR = "Não foi possível salvar. Tente novamente.";

// Creates (no id) or edits a piece. The photo is already in the bucket: the
// browser uploads it and removes it again when this returns an error.
export async function savePeca(input: SavePecaInput): Promise<ActionError> {
  await requireArtisan();

  const nome = input.nome.trim();
  const descricao = input.descricao.trim();
  const errors = validatePeca({ nome, descricao }, "edit");
  if (!input.id && !input.fotoPath) errors.foto = "Preencha este campo.";
  const invalid = Object.values(errors)[0];
  if (invalid) return { error: invalid };

  const db = await createClient();
  let ok: "salva" | "atualizada";
  try {
    if (input.id) {
      const atual = await getPeca(db, input.id);
      await updatePeca(db, input.id, {
        nome,
        descricao,
        fotoPath: input.fotoPath ?? atual.fotoPath,
      });
      if (input.fotoPath && input.fotoPath !== atual.fotoPath) {
        // The row already points at the new photo: a failed cleanup only
        // leaves an orphan file, so it must not turn the save into an error.
        await removeFoto(db, atual.fotoPath).catch(() => {});
      }
      ok = "atualizada";
    } else {
      await insertPeca(db, { nome, descricao, fotoPath: input.fotoPath! });
      ok = "salva";
    }
  } catch (error) {
    if (error instanceof PecasError) return { error: SAVE_ERROR };
    throw error;
  }

  updateTag("pecas");
  redirect(`/admin?ok=${ok}`);
}

const REMOVE_ERROR = "Não foi possível remover. Tente novamente.";

// Deletes the row first, then its photo: a failure keeps the piece whole.
export async function removePeca(id: string): Promise<ActionError> {
  await requireArtisan();

  const db = await createClient();
  try {
    const peca = await getPeca(db, id);
    await deletePeca(db, id);
    // The piece is gone: a failed cleanup only leaves an orphan file.
    await removeFoto(db, peca.fotoPath).catch(() => {});
  } catch (error) {
    if (error instanceof PecasError) return { error: REMOVE_ERROR };
    throw error;
  }

  updateTag("pecas");
  redirect("/admin?ok=removida");
}
