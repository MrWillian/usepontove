import { describe, expect, it } from "vitest";
import { createFakeSupabase, FAKE_STORAGE_BASE } from "./fakeSupabase";

type Row = Record<string, unknown>;

describe("fakeSupabase", () => {
  it("insert then select returns the row", async () => {
    const { client } = createFakeSupabase();
    await client.from("pecas").insert({ nome: "Bolsa" });
    const { data, error } = await client.from("pecas").select();
    const rows = data as Row[];
    expect(error).toBeNull();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ nome: "Bolsa" });
    expect(rows[0]).toHaveProperty("id");
  });

  it("select orders by a column, newest first when descending", async () => {
    const { client } = createFakeSupabase();
    await client.from("pecas").insert({ nome: "A" });
    await client.from("pecas").insert({ nome: "B" });
    const { data } = await client
      .from("pecas")
      .select()
      .order("created_at", { ascending: false });
    expect((data as Row[]).map((r) => r.nome)).toEqual(["B", "A"]);
  });

  it("update and delete act on the rows matched by eq", async () => {
    const { client, state } = createFakeSupabase({
      rows: [
        { id: "1", nome: "A" },
        { id: "2", nome: "B" },
      ],
    });
    await client.from("pecas").update({ nome: "A2" }).eq("id", "1");
    await client.from("pecas").delete().eq("id", "2");
    expect(state.rows).toEqual([{ id: "1", nome: "A2" }]);
  });

  it("single returns the one matching row", async () => {
    const { client } = createFakeSupabase({ rows: [{ id: "1", nome: "A" }] });
    const { data } = await client.from("pecas").select().eq("id", "1").single();
    expect(data).toEqual({ id: "1", nome: "A" });
  });

  it("a failing switch returns { error } and changes nothing", async () => {
    const { client, state, fail } = createFakeSupabase();
    fail.insert = true;
    const { error } = await client.from("pecas").insert({ nome: "A" });
    expect(error).toEqual({ message: "fake insert failed" });
    expect(state.rows).toEqual([]);

    fail.select = { message: "down" };
    const read = await client.from("pecas").select();
    expect(read).toEqual({ data: null, error: { message: "down" } });
  });

  it("storage upload, getPublicUrl and remove", async () => {
    const { client, state, fail } = createFakeSupabase();
    const bucket = client.storage.from("pecas");
    const up = await bucket.upload("a.jpg", "bytes");
    expect(up).toEqual({ data: { path: "a.jpg" }, error: null });
    expect(state.files.has("a.jpg")).toBe(true);
    expect(bucket.getPublicUrl("a.jpg").data.publicUrl).toBe(
      `${FAKE_STORAGE_BASE}/a.jpg`,
    );

    fail.remove = true;
    expect((await bucket.remove(["a.jpg"])).error).toEqual({
      message: "fake remove failed",
    });
    expect(state.files.has("a.jpg")).toBe(true);

    fail.remove = false;
    await bucket.remove(["a.jpg"]);
    expect(state.files.has("a.jpg")).toBe(false);

    fail.upload = true;
    expect((await bucket.upload("b.jpg", "x")).error).not.toBeNull();
    expect(state.files.has("b.jpg")).toBe(false);
  });

  it("getClaims returns null claims when signed out", async () => {
    const { client } = createFakeSupabase();
    expect(await client.auth.getClaims()).toEqual({
      data: { claims: null },
      error: null,
    });
  });

  it("signInWithPassword signs in with the right password and signOut ends it", async () => {
    const { client } = createFakeSupabase({
      credentials: { email: "a@b.c", password: "pw", userId: "u1" },
    });
    const wrong = await client.auth.signInWithPassword({
      email: "a@b.c",
      password: "x",
    });
    expect(wrong.error).not.toBeNull();
    expect((await client.auth.getClaims()).data?.claims).toBeNull();

    await client.auth.signInWithPassword({ email: "a@b.c", password: "pw" });
    expect((await client.auth.getClaims()).data?.claims).toEqual({ sub: "u1" });

    await client.auth.signOut();
    expect((await client.auth.getClaims()).data?.claims).toBeNull();
  });

  it("getClaims, signInWithPassword and signOut can fail on demand", async () => {
    const { client, fail } = createFakeSupabase({ userId: "u1" });
    fail.getClaims = true;
    fail.signInWithPassword = true;
    fail.signOut = true;
    expect((await client.auth.getClaims()).error).not.toBeNull();
    expect(
      (await client.auth.signInWithPassword({ email: "a", password: "b" }))
        .error,
    ).not.toBeNull();
    expect((await client.auth.signOut()).error).not.toBeNull();
  });
});
