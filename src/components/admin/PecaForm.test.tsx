import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionError, SavePecaInput } from "@/app/admin/actions";
import type { Peca } from "@/lib/pecas/repo";
import { PecaForm } from "./PecaForm";

const SUPABASE_URL = "https://abc.supabase.co";

const peca: Peca = {
  id: "p1",
  nome: "Bolsa rosa",
  descricao: "Bolsa de crochê com alça longa.",
  fotoPath: "antiga.jpg",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const jpeg = (name = "bolsa.jpg") => new File(["foto"], name, { type: "image/jpeg" });

// The bucket as the form sees it: upload puts a file, removeUpload takes it out.
function fakeBucket() {
  const files = new Map<string, File>();
  return {
    files,
    upload: vi.fn(async (path: string, file: File) => {
      files.set(path, file);
    }),
    removeUpload: vi.fn(async (path: string) => {
      files.delete(path);
    }),
  };
}

type Save = (input: SavePecaInput) => Promise<ActionError>;

// React keeps every pending async transition entangled: a save left hanging
// by one test would keep "Salvando…" on in the next one. Settle them after each test.
let unsettled: ((result: ActionError) => void)[] = [];

function renderForm(
  options: { mode?: "create" | "edit"; save?: Save; bucket?: ReturnType<typeof fakeBucket> } = {},
) {
  const bucket = options.bucket ?? fakeBucket();
  // By default the action behaves like a successful save: it redirects, so
  // the call does not settle while the test looks at the form.
  const save = vi.fn<Save>(
    options.save ??
      (() =>
        new Promise<ActionError>((resolve) => {
          unsettled.push(resolve);
        })),
  );
  const mode = options.mode ?? "create";
  render(
    <PecaForm
      mode={mode}
      peca={mode === "edit" ? peca : undefined}
      save={save}
      upload={bucket.upload}
      removeUpload={bucket.removeUpload}
    />,
  );
  return { bucket, save };
}

const nome = () => screen.getByLabelText("Nome");
const descricao = () => screen.getByLabelText("Descrição");
const foto = () => screen.getByLabelText("Foto");
const salvar = () => screen.getByRole("button", { name: /Salvar|Salvando…/ });

function fill(values: { nome?: string; descricao?: string; foto?: File }) {
  if (values.nome !== undefined) fireEvent.change(nome(), { target: { value: values.nome } });
  if (values.descricao !== undefined)
    fireEvent.change(descricao(), { target: { value: values.descricao } });
  if (values.foto) fireEvent.change(foto(), { target: { files: [values.foto] } });
}

describe("PecaForm", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", SUPABASE_URL);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    unsettled.forEach((resolve) => resolve({ error: "" }));
    unsettled = [];
  });

  it("renders Nome, Descrição, Foto and Salvar", () => {
    renderForm();
    expect(nome()).toBeInTheDocument();
    expect(descricao()).toBeInTheDocument();
    expect(foto()).toHaveAttribute("type", "file");
    expect(foto()).toHaveAttribute("accept", "image/jpeg,image/png,image/webp");
    expect(screen.getByRole("button", { name: "Salvar" })).toBeEnabled();
  });

  it("shows Preencha este campo. beside each empty field and uploads nothing", async () => {
    const { bucket, save } = renderForm();
    fireEvent.click(salvar());

    expect(await screen.findAllByText("Preencha este campo.")).toHaveLength(3);
    expect(nome()).toHaveAccessibleDescription("Preencha este campo.");
    expect(descricao()).toHaveAccessibleDescription("Preencha este campo.");
    expect(foto()).toHaveAccessibleDescription("Preencha este campo.");
    expect(bucket.files.size).toBe(0);
    expect(bucket.upload).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });

  it("refuses a photo that is not JPG, PNG or WebP", async () => {
    const { bucket, save } = renderForm();
    fill({
      nome: "Bolsa rosa",
      descricao: "Crochê.",
      foto: new File(["gif"], "bolsa.gif", { type: "image/gif" }),
    });
    fireEvent.click(salvar());

    expect(await screen.findByText("Use uma foto JPG, PNG ou WebP.")).toBeInTheDocument();
    expect(foto()).toHaveAccessibleDescription("Use uma foto JPG, PNG ou WebP.");
    expect(bucket.files.size).toBe(0);
    expect(save).not.toHaveBeenCalled();
  });

  it("refuses a photo over 5 MB", async () => {
    const { bucket, save } = renderForm();
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "grande.jpg", {
      type: "image/jpeg",
    });
    fill({ nome: "Bolsa rosa", descricao: "Crochê.", foto: big });
    fireEvent.click(salvar());

    expect(await screen.findByText("A foto deve ter no máximo 5 MB.")).toBeInTheDocument();
    expect(bucket.files.size).toBe(0);
    expect(save).not.toHaveBeenCalled();
  });

  it("caps Nome at 80 and Descrição at 600 characters", async () => {
    const { bucket, save } = renderForm();
    expect(nome()).toHaveAttribute("maxLength", "80");
    expect(descricao()).toHaveAttribute("maxLength", "600");

    // A pasted value can bypass maxLength: validation still refuses it.
    fill({ nome: "a".repeat(81), descricao: "b".repeat(601), foto: jpeg() });
    fireEvent.click(salvar());

    expect(await screen.findByText("Use no máximo 80 caracteres.")).toBeInTheDocument();
    expect(screen.getByText("Use no máximo 600 caracteres.")).toBeInTheDocument();
    expect(nome()).toHaveAccessibleDescription("Use no máximo 80 caracteres.");
    expect(descricao()).toHaveAccessibleDescription("Use no máximo 600 caracteres.");
    expect(bucket.files.size).toBe(0);
    expect(save).not.toHaveBeenCalled();
  });

  it("uploads the photo and saves the piece with its path", async () => {
    const { bucket, save } = renderForm();
    const file = jpeg();
    fill({ nome: "Bolsa rosa", descricao: "Crochê.", foto: file });
    fireEvent.click(salvar());

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const input = save.mock.calls[0][0];
    expect(input).toEqual({
      id: undefined,
      nome: "Bolsa rosa",
      descricao: "Crochê.",
      fotoPath: expect.stringMatching(/^[0-9a-f-]{36}\.jpg$/),
    });
    expect(bucket.files.get(input.fotoPath!)).toBe(file);
  });

  it("removes the uploaded photo and keeps the form when saving fails", async () => {
    const { bucket, save } = renderForm({
      save: async () => ({ error: "Não foi possível salvar. Tente novamente." }),
    });
    fill({ nome: "Bolsa rosa", descricao: "Crochê.", foto: jpeg() });
    fireEvent.click(salvar());

    expect(
      await screen.findByText("Não foi possível salvar. Tente novamente."),
    ).toBeInTheDocument();
    const uploaded = bucket.upload.mock.calls[0][0];
    expect(save.mock.calls[0][0].fotoPath).toBe(uploaded);
    expect(bucket.removeUpload).toHaveBeenCalledWith(uploaded);
    expect(bucket.files.size).toBe(0);
    expect(nome()).toHaveValue("Bolsa rosa");
    expect(descricao()).toHaveValue("Crochê.");
    expect(salvar()).toBeEnabled();
    expect(salvar()).toHaveTextContent("Salvar");
  });

  it("shows the save error and saves nothing when the upload fails", async () => {
    const bucket = fakeBucket();
    bucket.upload.mockRejectedValueOnce(new Error("upload failed"));
    const { save } = renderForm({ bucket });
    fill({ nome: "Bolsa rosa", descricao: "Crochê.", foto: jpeg() });
    fireEvent.click(salvar());

    expect(
      await screen.findByText("Não foi possível salvar. Tente novamente."),
    ).toBeInTheDocument();
    expect(save).not.toHaveBeenCalled();
    expect(bucket.files.size).toBe(0);
    expect(nome()).toHaveValue("Bolsa rosa");
  });

  it("disables Salvar and shows Salvando… while saving", async () => {
    let finish: (result: ActionError) => void = () => {};
    renderForm({
      save: () =>
        new Promise<ActionError>((resolve) => {
          finish = resolve;
        }),
    });
    fill({ nome: "Bolsa rosa", descricao: "Crochê.", foto: jpeg() });
    fireEvent.click(salvar());

    const pending = await screen.findByRole("button", { name: "Salvando…" });
    expect(pending).toBeDisabled();

    finish({ error: "Não foi possível salvar. Tente novamente." });
    expect(await screen.findByRole("button", { name: "Salvar" })).toBeEnabled();
  });

  it("edit mode shows the current name, description and photo", () => {
    renderForm({ mode: "edit" });
    expect(nome()).toHaveValue("Bolsa rosa");
    expect(descricao()).toHaveValue("Bolsa de crochê com alça longa.");
    const photo = screen.getByRole("img", { name: "Foto atual de Bolsa rosa" });
    expect(photo.getAttribute("src")).toContain(
      encodeURIComponent(`${SUPABASE_URL}/storage/v1/object/public/pecas/antiga.jpg`),
    );
  });

  it("edit mode saves the text without a new photo", async () => {
    const { bucket, save } = renderForm({ mode: "edit" });
    fill({ nome: "Bolsa vermelha" });
    fireEvent.click(salvar());

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(save.mock.calls[0][0]).toEqual({
      id: "p1",
      nome: "Bolsa vermelha",
      descricao: "Bolsa de crochê com alça longa.",
      fotoPath: undefined,
    });
    expect(bucket.upload).not.toHaveBeenCalled();
  });
});
