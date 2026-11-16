import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HowItWorks } from "./HowItWorks";

describe("HowItWorks", () => {
  it("has id como-funciona", () => {
    const { container } = render(<HowItWorks />);
    expect(container.querySelector("#como-funciona")).not.toBeNull();
  });

  it("renders the section head", () => {
    render(<HowItWorks />);
    expect(screen.getByText("Como funciona")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Do novelo até a sua casa" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Atendimento personalizado do primeiro contato até a entrega.",
      ),
    ).toBeInTheDocument();
  });

  it("renders three cards in order", () => {
    render(<HowItWorks />);
    const titles = screen.getAllByRole("heading", { level: 3 }).map(
      (node) => node.textContent,
    );
    expect(titles).toEqual([
      "Peças prontas",
      "Sob medida",
      "Envio para todo o Brasil",
    ]);
    expect(
      screen.getByText(
        "Confira o que está disponível no Instagram e garanta a sua pelo WhatsApp.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Escolha cores, tamanhos e modelos. A gente conversa e cria a peça junto com você.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Peças embaladas com carinho e enviadas da Bahia para qualquer lugar do país.",
      ),
    ).toBeInTheDocument();
  });
});
