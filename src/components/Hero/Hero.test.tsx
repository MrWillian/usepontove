import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Hero } from "./Hero";

describe("Hero", () => {
  it("renders eyebrow, heading and lead", () => {
    render(<Hero />);
    expect(screen.getByText("Ateliê de crochê · Bahia")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Peças artesanais feitas 100% à mão",
    );
    expect(
      screen.getByText(
        "Crochê feito com calma e cuidado, ponto a ponto. Peças prontas e sob medida, com envio para todo o Brasil.",
      ),
    ).toBeInTheDocument();
  });

  it("Fale no WhatsApp opens wa.me/5577998008300 in a new tab", () => {
    render(<Hero />);
    const link = screen.getByRole("link", { name: /Fale no WhatsApp/ });
    expect(link).toHaveAttribute("href", "https://wa.me/5577998008300");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener");
  });

  it("Ver no Instagram opens instagram.com/usepontove in a new tab", () => {
    render(<Hero />);
    const link = screen.getByRole("link", { name: "Ver no Instagram" });
    expect(link).toHaveAttribute("href", "https://instagram.com/usepontove");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener");
  });

  it("Ver peças links to /pecas", () => {
    render(<Hero />);
    expect(screen.getByRole("link", { name: "Ver peças" })).toHaveAttribute(
      "href",
      "/pecas",
    );
  });

  it("shows the featured piece photo", () => {
    render(<Hero />);
    expect(
      screen.getByRole("img", { name: /Peça de crochê creme/ }),
    ).toBeInTheDocument();
  });
});
