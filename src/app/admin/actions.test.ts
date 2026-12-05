import { beforeEach, describe, expect, it, vi } from "vitest";
import { createFakeSupabase } from "@/test/fakeSupabase";

const { redirect, createClient, updateTag } = vi.hoisted(() => ({
  redirect: vi.fn((path: string) => {
    // next/navigation redirect never returns: it throws.
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
  createClient: vi.fn(),
  updateTag: vi.fn(),
}));
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("next/cache", () => ({ updateTag, io: async () => {} }));
vi.mock("@/lib/supabase/server", () => ({ createClient }));

import { removePeca, savePeca, signIn, signOut } from "./actions";

const CREDENTIALS = { email: "artesa@example.com", password: "senha-certa", userId: "artesa" };

const peca = () => ({
  id: "p1",
  nome: "Bolsa rosa",
  descricao: "Bolsa de crochê.",
  foto_path: "antiga.jpg",
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
});

// The artisan is signed in and piece p1 (photo antiga.jpg) is stored.
const signedIn = () => {
  const fake = createFakeSupabase({ rows: [peca()], userId: "artesa" });
  fake.state.files.set("antiga.jpg", "foto antiga");
  createClient.mockResolvedValue(fake.client);
  return fake;
};

const loginForm = (email: string, password: string) => {
  const formData = new FormData();
  formData.set("email", email);
  formData.set("password", password);
  return formData;
};

describe("actions", () => {
  beforeEach(() => {
    redirect.mockClear();
    updateTag.mockClear();
  });

  it("signIn with the right password redirects to /admin", async () => {
    const { client, state } = createFakeSupabase({ credentials: CREDENTIALS });
    createClient.mockResolvedValue(client);
    await expect(
      signIn(null, loginForm(CREDENTIALS.email, CREDENTIALS.password)),
    ).rejects.toThrow("NEXT_REDIRECT:/admin");
    expect(redirect).toHaveBeenCalledWith("/admin");
    expect(state.userId).toBe("artesa");
  });

  it("signIn with a wrong password returns the error", async () => {
    const { client, state } = createFakeSupabase({ credentials: CREDENTIALS });
    createClient.mockResolvedValue(client);
    const result = await signIn(
      null,
      loginForm(CREDENTIALS.email, "senha-errada"),
    );
    expect(result).toEqual({ error: "E-mail ou senha incorretos." });
    expect(redirect).not.toHaveBeenCalled();
    expect(state.userId).toBeNull();
  });

  it("signOut ends the session and redirects to /admin/login", async () => {
    const { client, state } = createFakeSupabase({ userId: "artesa" });
    createClient.mockResolvedValue(client);
    await expect(signOut()).rejects.toThrow("NEXT_REDIRECT:/admin/login");
    expect(redirect).toHaveBeenCalledWith("/admin/login");
    expect(state.userId).toBeNull();
  });

  it("savePeca creates the piece and redirects to /admin?ok=salva", async () => {
    const { state } = signedIn();
    state.files.set("nova.jpg", "foto nova");
    await expect(
      savePeca({ nome: " Bolsa azul ", descricao: "Crochê azul.", fotoPath: "nova.jpg" }),
    ).rejects.toThrow("NEXT_REDIRECT:/admin?ok=salva");
    expect(state.rows).toHaveLength(2);
    expect(state.rows[1]).toMatchObject({
      nome: "Bolsa azul",
      descricao: "Crochê azul.",
      foto_path: "nova.jpg",
    });
    expect(state.files.has("nova.jpg")).toBe(true);
    expect(updateTag).toHaveBeenCalledWith("pecas");
  });

  it("savePeca refuses empty fields and writes nothing", async () => {
    const { state } = signedIn();
    const result = await savePeca({ nome: "  ", descricao: "", fotoPath: "nova.jpg" });
    expect(result).toEqual({ error: "Preencha este campo." });
    expect(state.rows).toEqual([peca()]);
    expect(redirect).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });

  it("savePeca refuses a new piece without a photo and writes nothing", async () => {
    const { state } = signedIn();
    const result = await savePeca({ nome: "Bolsa azul", descricao: "Crochê azul." });
    expect(result).toEqual({ error: "Preencha este campo." });
    expect(state.rows).toEqual([peca()]);
  });

  it("savePeca updates the piece and redirects to /admin?ok=atualizada", async () => {
    const { state } = signedIn();
    await expect(
      savePeca({ id: "p1", nome: "Bolsa vermelha", descricao: "Crochê vermelho." }),
    ).rejects.toThrow("NEXT_REDIRECT:/admin?ok=atualizada");
    expect(state.rows).toHaveLength(1);
    expect(state.rows[0]).toMatchObject({
      id: "p1",
      nome: "Bolsa vermelha",
      descricao: "Crochê vermelho.",
      foto_path: "antiga.jpg",
      created_at: "2026-01-01T00:00:00.000Z",
    });
    expect(state.rows[0].updated_at).not.toBe("2026-01-01T00:00:00.000Z");
    expect(updateTag).toHaveBeenCalledWith("pecas");
  });

  it("savePeca with a new photo deletes the old photo", async () => {
    const { state } = signedIn();
    state.files.set("nova.webp", "foto nova");
    await expect(
      savePeca({ id: "p1", nome: "Bolsa rosa", descricao: "Bolsa de crochê.", fotoPath: "nova.webp" }),
    ).rejects.toThrow("NEXT_REDIRECT:/admin?ok=atualizada");
    expect(state.rows[0].foto_path).toBe("nova.webp");
    expect(state.files.has("antiga.jpg")).toBe(false);
    expect(state.files.has("nova.webp")).toBe(true);
  });

  it("savePeca without a new photo keeps the current photo", async () => {
    const { state } = signedIn();
    await expect(
      savePeca({ id: "p1", nome: "Bolsa rosa nova", descricao: "Bolsa de crochê." }),
    ).rejects.toThrow("NEXT_REDIRECT:/admin?ok=atualizada");
    expect(state.rows[0].foto_path).toBe("antiga.jpg");
    expect(state.files.get("antiga.jpg")).toBe("foto antiga");
  });

  it("savePeca failure leaves the piece unchanged", async () => {
    const { state, fail } = signedIn();
    state.files.set("nova.png", "foto nova");
    fail.update = true;
    const result = await savePeca({
      id: "p1",
      nome: "Outro nome",
      descricao: "Outra descrição.",
      fotoPath: "nova.png",
    });
    expect(result).toEqual({ error: "Não foi possível salvar. Tente novamente." });
    expect(state.rows).toEqual([peca()]);
    expect(state.files.get("antiga.jpg")).toBe("foto antiga");
    expect(redirect).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });

  it("savePeca insert failure returns the error and stores no row", async () => {
    const { state, fail } = signedIn();
    fail.insert = true;
    const result = await savePeca({ nome: "Bolsa azul", descricao: "Crochê azul.", fotoPath: "nova.jpg" });
    expect(result).toEqual({ error: "Não foi possível salvar. Tente novamente." });
    expect(state.rows).toEqual([peca()]);
    expect(redirect).not.toHaveBeenCalled();
  });

  it("savePeca without a session writes nothing", async () => {
    const { client, state } = createFakeSupabase({ rows: [peca()], userId: null });
    createClient.mockResolvedValue(client);
    await expect(
      savePeca({ nome: "Bolsa azul", descricao: "Crochê azul.", fotoPath: "nova.jpg" }),
    ).rejects.toThrow("NEXT_REDIRECT:/admin/login");
    expect(state.rows).toEqual([peca()]);
    expect(updateTag).not.toHaveBeenCalled();
  });

  it("savePeca with an expired session redirects to /admin/login", async () => {
    // The session ran out while the form was open: the edit reaches the server without claims.
    const { client, state } = createFakeSupabase({ rows: [peca()], userId: null });
    state.files.set("antiga.jpg", "foto antiga");
    createClient.mockResolvedValue(client);
    await expect(
      savePeca({ id: "p1", nome: "Outro nome", descricao: "Outra descrição.", fotoPath: "nova.png" }),
    ).rejects.toThrow("NEXT_REDIRECT:/admin/login");
    expect(redirect).toHaveBeenCalledWith("/admin/login");
    expect(state.rows).toEqual([peca()]);
    expect(state.files.get("antiga.jpg")).toBe("foto antiga");
  });

  it("removePeca deletes the piece and its photo", async () => {
    const { state } = signedIn();
    await expect(removePeca("p1")).rejects.toThrow("NEXT_REDIRECT:/admin?ok=removida");
    expect(redirect).toHaveBeenCalledWith("/admin?ok=removida");
    expect(state.rows).toEqual([]);
    expect(state.files.has("antiga.jpg")).toBe(false);
  });

  it("removePeca failure keeps the piece", async () => {
    const { state, fail } = signedIn();
    fail.delete = true;
    const result = await removePeca("p1");
    expect(result).toEqual({ error: "Não foi possível remover. Tente novamente." });
    expect(state.rows).toEqual([peca()]);
    expect(state.files.get("antiga.jpg")).toBe("foto antiga");
    expect(redirect).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });

  it("removePeca without a session removes nothing", async () => {
    const { client, state } = createFakeSupabase({ rows: [peca()], userId: null });
    state.files.set("antiga.jpg", "foto antiga");
    createClient.mockResolvedValue(client);
    await expect(removePeca("p1")).rejects.toThrow("NEXT_REDIRECT:/admin/login");
    expect(state.rows).toEqual([peca()]);
    expect(state.files.get("antiga.jpg")).toBe("foto antiga");
    expect(updateTag).not.toHaveBeenCalled();
  });

  it("savePeca and removePeca refresh the pecas cache tag", async () => {
    signedIn();
    await expect(
      savePeca({ nome: "Bolsa azul", descricao: "Crochê azul.", fotoPath: "nova.jpg" }),
    ).rejects.toThrow("NEXT_REDIRECT:/admin?ok=salva");
    expect(updateTag).toHaveBeenCalledTimes(1);
    expect(updateTag).toHaveBeenLastCalledWith("pecas");

    await expect(removePeca("p1")).rejects.toThrow("NEXT_REDIRECT:/admin?ok=removida");
    expect(updateTag).toHaveBeenCalledTimes(2);
    expect(updateTag).toHaveBeenLastCalledWith("pecas");
  });
});
