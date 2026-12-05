import { beforeEach, describe, expect, it, vi } from "vitest";
import { createFakeSupabase } from "@/test/fakeSupabase";

const { redirect, createClient } = vi.hoisted(() => ({
  redirect: vi.fn((path: string) => {
    // next/navigation redirect never returns: it throws.
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
  createClient: vi.fn(),
}));
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("@/lib/supabase/server", () => ({ createClient }));

import { requireArtisan } from "./auth";

describe("auth", () => {
  beforeEach(() => {
    redirect.mockClear();
  });

  it("requireArtisan redirects to /admin/login when signed out", async () => {
    createClient.mockResolvedValue(createFakeSupabase({ userId: null }).client);
    await expect(requireArtisan()).rejects.toThrow("NEXT_REDIRECT:/admin/login");
    expect(redirect).toHaveBeenCalledWith("/admin/login");
  });

  it("requireArtisan redirects to /admin/login when the claims read fails", async () => {
    const fake = createFakeSupabase({ userId: "u1" });
    fake.fail.getClaims = true;
    createClient.mockResolvedValue(fake.client);
    await expect(requireArtisan()).rejects.toThrow("NEXT_REDIRECT:/admin/login");
  });

  it("requireArtisan returns the user id when signed in", async () => {
    createClient.mockResolvedValue(createFakeSupabase({ userId: "u1" }).client);
    await expect(requireArtisan()).resolves.toEqual({ id: "u1" });
    expect(redirect).not.toHaveBeenCalled();
  });
});
