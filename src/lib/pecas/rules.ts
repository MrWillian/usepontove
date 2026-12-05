import { WHATSAPP_URL } from "@/lib/contact";

export const NOME_MAX = 80;
export const DESCRICAO_MAX = 600;
export const FOTO_MAX_BYTES = 5 * 1024 * 1024;

const FOTO_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export type PecaInput = {
  nome: string;
  descricao: string;
  foto?: { type: string; size: number };
};

export type PecaErrors = Partial<Record<"nome" | "descricao" | "foto", string>>;

const REQUIRED = "Preencha este campo.";

export function validatePeca(
  input: PecaInput,
  mode: "create" | "edit",
): PecaErrors {
  const errors: PecaErrors = {};

  const nome = input.nome.trim();
  if (nome.length === 0) errors.nome = REQUIRED;
  else if (nome.length > NOME_MAX)
    errors.nome = `Use no máximo ${NOME_MAX} caracteres.`;

  const descricao = input.descricao.trim();
  if (descricao.length === 0) errors.descricao = REQUIRED;
  else if (descricao.length > DESCRICAO_MAX)
    errors.descricao = `Use no máximo ${DESCRICAO_MAX} caracteres.`;

  if (!input.foto) {
    if (mode === "create") errors.foto = REQUIRED;
  } else if (!(input.foto.type in FOTO_EXTENSIONS)) {
    errors.foto = "Use uma foto JPG, PNG ou WebP.";
  } else if (input.foto.size > FOTO_MAX_BYTES) {
    errors.foto = "A foto deve ter no máximo 5 MB.";
  }

  return errors;
}

export function whatsappHref(nome: string): string {
  const message = `Olá! Tenho interesse na peça "${nome}".`;
  return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}

export function sortNewestFirst<T extends { createdAt: string }>(
  pecas: readonly T[],
): T[] {
  return [...pecas].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
}

export function fotoPath(id: string, mime: string): string {
  return `pecas/${id}.${FOTO_EXTENSIONS[mime]}`;
}
