import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Peca } from "@/lib/pecas/repo";
import { PecaCard } from "./PecaCard";

const peca = (overrides: Partial<Peca> = {}): Peca => ({
  id: "p1",
  nome: "Bolsa rosa",
  descricao: "Bolsa de crochê com alça longa.",
  fotoPath: "p1.jpg",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

describe("PecaCard", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abc.supabase.co");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("photo alt is the piece name", () => {
    render(<PecaCard peca={peca({ nome: "Bolsa rosa" })} />);
    expect(screen.getByRole("img", { name: "Bolsa rosa" })).toBeInTheDocument();
  });

  it("Quero essa peça opens WhatsApp with the piece name in a new tab", () => {
    render(<PecaCard peca={peca({ nome: "Bolsa rosa" })} />);
    const link = screen.getByRole("link", { name: "Quero essa peça" });
    expect(link).toHaveAttribute(
      "href",
      "https://wa.me/5577998008300?text=Ol%C3%A1!%20Tenho%20interesse%20na%20pe%C3%A7a%20%22Bolsa%20rosa%22.",
    );
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener");
  });

  it("renders markup in name and description as text", () => {
    const { container } = render(
      <PecaCard
        peca={peca({
          nome: 'Bolsa <b>"rosa"</b>',
          descricao: "<i>linha 1</i>\nlinha 2",
        })}
      />,
    );
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent(
      'Bolsa <b>"rosa"</b>',
    );
    expect(container.querySelector("b")).toBeNull();
    expect(container.querySelector("i")).toBeNull();
    expect(screen.getByText(/<i>linha 1<\/i>/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Quero essa peça" })).toHaveAttribute(
      "href",
      "https://wa.me/5577998008300?text=Ol%C3%A1!%20Tenho%20interesse%20na%20pe%C3%A7a%20%22Bolsa%20%3Cb%3E%22rosa%22%3C%2Fb%3E%22.",
    );
  });
});
