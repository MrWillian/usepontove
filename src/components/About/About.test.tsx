import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { About } from "./About";

describe("About", () => {
  it("has id sobre", () => {
    const { container } = render(<About />);
    expect(container.querySelector("#sobre")).not.toBeNull();
  });

  it("renders eyebrow, heading and paragraphs", () => {
    render(<About />);
    expect(screen.getByText("Sobre o ateliê")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Cada peça carrega um pouco de quem faz",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "O Ponto Vê nasceu do amor pelo crochê e pelo trabalho feito à mão. Cada peça é pensada e produzida no ateliê, com fios selecionados e atenção a cada detalhe.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Aqui você encontra peças prontas para levar e também pode encomendar algo feito especialmente para você, nas cores e medidas que preferir.",
      ),
    ).toBeInTheDocument();
  });

  it("shows the photo placeholder", () => {
    render(<About />);
    expect(screen.getByText(/Foto da artesã/)).toBeInTheDocument();
    expect(screen.getByText(/ou do ateliê/)).toBeInTheDocument();
  });
});
