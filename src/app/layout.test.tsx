import { describe, expect, it, vi } from "vitest";

vi.mock("next/font/google", () => ({
  Cormorant_Garamond: () => ({ variable: "font-serif" }),
  Jost: () => ({ variable: "font-sans" }),
}));

import RootLayout, { metadata } from "./layout";

describe("layout", () => {
  describe("metadata has the title and description from the reference", () => {
    it("title is Ponto Vê Ateliê", () => {
      expect(metadata.title).toBe("Ponto Vê Ateliê");
    });

    it("description is the spec sentence", () => {
      expect(metadata.description).toBe(
        "Peças de crochê feitas 100% à mão na Bahia, com envio para todo o Brasil. Peças prontas e sob medida.",
      );
    });
  });

  it("sets html lang to pt-BR", () => {
    const tree = RootLayout({
      children: <span>child</span>,
      params: Promise.resolve({}),
    });
    expect(tree.props.lang).toBe("pt-BR");
  });
});
