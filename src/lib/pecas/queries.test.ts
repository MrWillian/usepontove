import { beforeEach, describe, expect, it, vi } from "vitest";
import { createFakeSupabase } from "@/test/fakeSupabase";

const { cacheTag, cacheLife, publicClient } = vi.hoisted(() => ({
  cacheTag: vi.fn(),
  cacheLife: vi.fn(),
  publicClient: vi.fn(),
}));
vi.mock("next/cache", () => ({ cacheTag, cacheLife }));
vi.mock("@/lib/supabase/public", () => ({ publicClient }));

import { getPecasPublic } from "./queries";

const row = (id: string, createdAt: string) => ({
  id,
  nome: id,
  descricao: id,
  foto_path: `${id}.jpg`,
  created_at: createdAt,
  updated_at: createdAt,
});

describe("queries", () => {
  beforeEach(() => {
    cacheTag.mockClear();
    cacheLife.mockClear();
  });

  it("getPecasPublic returns pieces newest first", async () => {
    publicClient.mockReturnValue(
      createFakeSupabase({
        rows: [
          row("b", "2026-01-02T00:00:00.000Z"),
          row("c", "2026-01-03T00:00:00.000Z"),
          row("a", "2026-01-01T00:00:00.000Z"),
        ],
      }).client,
    );
    expect((await getPecasPublic()).map((p) => p.id)).toEqual(["c", "b", "a"]);
  });

  it("getPecasPublic tags the cache entry pecas with hours of life", async () => {
    publicClient.mockReturnValue(createFakeSupabase().client);
    await getPecasPublic();
    expect(cacheTag).toHaveBeenCalledWith("pecas");
    expect(cacheLife).toHaveBeenCalledWith("hours");
  });

  it("getPecasPublic throws when Supabase fails", async () => {
    const fake = createFakeSupabase();
    fake.fail.select = { message: "down" };
    publicClient.mockReturnValue(fake.client);
    await expect(getPecasPublic()).rejects.toThrow("down");
  });
});
