import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Peca } from "@/lib/pecas/repo";
import { Gallery } from "./Gallery";

const peca = (id: string, nome: string): Peca => ({
  id,
  nome,
  descricao: `Descrição de ${nome}`,
  fotoPath: `${id}.jpg`,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
});

describe("Gallery", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abc.supabase.co");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("renders one card per piece in the given order", () => {
    render(
      <Gallery
        pecas={[peca("a", "Bolsa"), peca("b", "Boina"), peca("c", "Tapete")]}
      />,
    );
    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(3);
    expect(
      cards.map((card) => within(card).getByRole("heading", { level: 3 }).textContent),
    ).toEqual(["Bolsa", "Boina", "Tapete"]);
    expect(within(cards[0]).getByText("Descrição de Bolsa")).toBeInTheDocument();
    expect(
      within(cards[0]).getByRole("img", { name: "Bolsa" }),
    ).toBeInTheDocument();
  });

  it("shows Novas peças em breve. when empty", () => {
    render(<Gallery pecas={[]} />);
    expect(screen.getByText("Novas peças em breve.")).toBeInTheDocument();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });

  it("shows the load error instead of cards", () => {
    render(<Gallery error />);
    expect(
      screen.getByText(
        "Não foi possível carregar as peças agora. Tente novamente mais tarde.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(screen.queryByText("Novas peças em breve.")).toBeNull();
  });
});
