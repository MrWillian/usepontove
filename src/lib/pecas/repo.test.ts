import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createFakeSupabase } from "@/test/fakeSupabase";
import {
  deletePeca,
  fotoUrl,
  getPeca,
  insertPeca,
  listPecas,
  PecasError,
  removeFoto,
  updatePeca,
  uploadFoto,
} from "./repo";

const setup = (rows: Record<string, unknown>[] = []) => {
  const fake = createFakeSupabase({ rows });
  return { ...fake, db: fake.client as unknown as SupabaseClient };
};

const row = (id: string, createdAt: string) => ({
  id,
  nome: `Peça ${id}`,
  descricao: `Descrição ${id}`,
  foto_path: `${id}.jpg`,
  created_at: createdAt,
  updated_at: createdAt,
});

const write = { nome: "Bolsa", descricao: "Crochê", fotoPath: "x.png" };

afterEach(() => vi.unstubAllEnvs());

describe("repo", () => {
  it("listPecas returns pieces newest first", async () => {
    const { db, state } = setup([
      row("b", "2026-01-02T00:00:00.000Z"),
      row("c", "2026-01-03T00:00:00.000Z"),
      row("a", "2026-01-01T00:00:00.000Z"),
    ]);
    expect((await listPecas(db)).map((p) => p.id)).toEqual(["c", "b", "a"]);

    // Even if Supabase ignored the ordering, the sort rule still applies.
    const original = state.rows;
    const unordered = {
      from: () => ({
        select: () => ({
          order: async () => ({ data: original, error: null }),
        }),
      }),
    } as unknown as SupabaseClient;
    expect((await listPecas(unordered)).map((p) => p.id)).toEqual([
      "c",
      "b",
      "a",
    ]);
  });

  it("listPecas maps rows to Peca", async () => {
    const { db } = setup([row("a", "2026-01-01T00:00:00.000Z")]);
    expect(await listPecas(db)).toEqual([
      {
        id: "a",
        nome: "Peça a",
        descricao: "Descrição a",
        fotoPath: "a.jpg",
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
    ]);
  });

  it("listPecas throws PecasError when Supabase fails", async () => {
    const { db, fail } = setup();
    fail.select = { message: "down" };
    await expect(listPecas(db)).rejects.toThrow(PecasError);
    await expect(listPecas(db)).rejects.toThrow("down");
  });

  it("getPeca returns the piece with that id", async () => {
    const { db } = setup([
      row("a", "2026-01-01T00:00:00.000Z"),
      row("b", "2026-01-02T00:00:00.000Z"),
    ]);
    expect(await getPeca(db, "b")).toMatchObject({
      id: "b",
      fotoPath: "b.jpg",
    });
  });

  it("getPeca throws PecasError when the piece is missing or Supabase fails", async () => {
    const { db, fail } = setup();
    await expect(getPeca(db, "nope")).rejects.toThrow(PecasError);
    fail.select = true;
    await expect(getPeca(db, "nope")).rejects.toThrow(PecasError);
  });

  it("getPeca carries the PostgREST code: PGRST116 for a missing piece, the code of a failure otherwise", async () => {
    const { db, fail } = setup();
    await expect(getPeca(db, "nope")).rejects.toMatchObject({ code: "PGRST116" });
    fail.select = { message: "invalid input syntax for type uuid", code: "22P02" };
    await expect(getPeca(db, "x")).rejects.toMatchObject({ code: "22P02" });
    fail.select = { message: "fetch failed" };
    await expect(getPeca(db, "a")).rejects.toMatchObject({ code: undefined });
  });

  it("insertPeca stores the row and returns the piece", async () => {
    const { db, state } = setup();
    const created = await insertPeca(db, write);
    expect(created).toMatchObject(write);
    expect(state.rows).toHaveLength(1);
    expect(state.rows[0]).toMatchObject({
      nome: "Bolsa",
      descricao: "Crochê",
      foto_path: "x.png",
    });
  });

  it("insertPeca throws PecasError and stores nothing on failure", async () => {
    const { db, fail, state } = setup();
    fail.insert = true;
    await expect(insertPeca(db, write)).rejects.toThrow(PecasError);
    expect(state.rows).toEqual([]);
  });

  it("updatePeca changes only the matched row", async () => {
    const { db, state } = setup([
      row("a", "2026-01-01T00:00:00.000Z"),
      row("b", "2026-01-02T00:00:00.000Z"),
    ]);
    const updated = await updatePeca(db, "a", write);
    expect(updated).toMatchObject({ id: "a", ...write });
    expect(state.rows[0]).toMatchObject({
      nome: "Bolsa",
      descricao: "Crochê",
      foto_path: "x.png",
    });
    expect(state.rows[0].updated_at).not.toBe("2026-01-01T00:00:00.000Z");
    expect(state.rows[1]).toMatchObject({ nome: "Peça b" });
  });

  it("updatePeca throws PecasError and leaves the row untouched on failure", async () => {
    const { db, fail, state } = setup([row("a", "2026-01-01T00:00:00.000Z")]);
    fail.update = true;
    await expect(updatePeca(db, "a", write)).rejects.toThrow(PecasError);
    expect(state.rows[0]).toMatchObject({ nome: "Peça a" });
  });

  it("deletePeca removes only the matched row", async () => {
    const { db, state } = setup([
      row("a", "2026-01-01T00:00:00.000Z"),
      row("b", "2026-01-02T00:00:00.000Z"),
    ]);
    await deletePeca(db, "a");
    expect(state.rows.map((r) => r.id)).toEqual(["b"]);
  });

  it("deletePeca throws PecasError and keeps the row on failure", async () => {
    const { db, fail, state } = setup([row("a", "2026-01-01T00:00:00.000Z")]);
    fail.delete = true;
    await expect(deletePeca(db, "a")).rejects.toThrow(PecasError);
    expect(state.rows).toHaveLength(1);
  });

  it("uploadFoto stores the file at the path", async () => {
    const { db, state } = setup();
    const file = new Blob(["x"], { type: "image/png" });
    await uploadFoto(db, "abc.png", file);
    expect(state.files.get("abc.png")).toBe(file);
  });

  it("uploadFoto throws PecasError and stores nothing on failure", async () => {
    const { db, fail, state } = setup();
    fail.upload = true;
    await expect(uploadFoto(db, "abc.png", new Blob(["x"]))).rejects.toThrow(
      PecasError,
    );
    expect(state.files.size).toBe(0);
  });

  it("removeFoto deletes the file at the path", async () => {
    const { db, state } = setup();
    state.files.set("a.png", 1);
    state.files.set("b.png", 2);
    await removeFoto(db, "a.png");
    expect([...state.files.keys()]).toEqual(["b.png"]);
  });

  it("removeFoto throws PecasError and keeps the file on failure", async () => {
    const { db, fail, state } = setup();
    state.files.set("a.png", 1);
    fail.remove = true;
    await expect(removeFoto(db, "a.png")).rejects.toThrow(PecasError);
    expect(state.files.has("a.png")).toBe(true);
  });

  it("fotoUrl builds the public bucket URL", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abc.supabase.co/");
    expect(fotoUrl("a.jpg")).toBe(
      "https://abc.supabase.co/storage/v1/object/public/pecas/a.jpg",
    );
  });
});
