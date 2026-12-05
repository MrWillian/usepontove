import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/server", () => ({ connection: vi.fn(async () => {}) }));
vi.mock("@/lib/pecas/queries", () => ({
  getPecasPublic: vi.fn(async () => {
    throw new Error("supabase down");
  }),
}));

import { PublicGallery } from "./PublicGallery";

describe("pecas page", () => {
  it("shows the load error when Supabase fails", async () => {
    render(await PublicGallery());

    expect(
      screen.getByText(
        "Não foi possível carregar as peças agora. Tente novamente mais tarde.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });
});
