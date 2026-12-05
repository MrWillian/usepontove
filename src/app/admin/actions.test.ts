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

import { signIn, signOut } from "./actions";

const CREDENTIALS = { email: "artesa@example.com", password: "senha-certa", userId: "artesa" };

const loginForm = (email: string, password: string) => {
  const formData = new FormData();
  formData.set("email", email);
  formData.set("password", password);
  return formData;
};

describe("actions", () => {
  beforeEach(() => {
    redirect.mockClear();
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
});
