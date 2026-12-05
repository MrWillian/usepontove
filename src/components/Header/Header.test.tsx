import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Header } from "./Header";

describe("Header", () => {
  it("logo links to # with aria-label Ponto Vê Ateliê, início", () => {
    render(<Header />);
    const logo = screen.getByRole("link", { name: "Ponto Vê Ateliê, início" });
    expect(logo).toHaveAttribute("href", "#");
    expect(logo).toHaveTextContent("Ponto Vê");
    expect(logo).toHaveTextContent("Ateliê");
  });

  it("Sobre links to /#sobre", () => {
    render(<Header />);
    expect(screen.getByRole("link", { name: "Sobre" })).toHaveAttribute(
      "href",
      "/#sobre",
    );
  });

  it("Como funciona links to /#como-funciona", () => {
    render(<Header />);
    expect(screen.getByRole("link", { name: "Como funciona" })).toHaveAttribute(
      "href",
      "/#como-funciona",
    );
  });

  it("Contato links to /#contato", () => {
    render(<Header />);
    expect(screen.getByRole("link", { name: "Contato" })).toHaveAttribute(
      "href",
      "/#contato",
    );
  });

  it("section links point to the home page sections", () => {
    render(<Header />);
    const nav = screen.getByRole("navigation");
    expect(nav.querySelectorAll("a")).toHaveLength(4);
    expect(screen.getByRole("link", { name: "Sobre" })).toHaveAttribute("href", "/#sobre");
    expect(screen.getByRole("link", { name: "Como funciona" })).toHaveAttribute(
      "href",
      "/#como-funciona",
    );
    expect(screen.getByRole("link", { name: "Contato" })).toHaveAttribute("href", "/#contato");
  });

  it("Peças links to /pecas", () => {
    render(<Header />);
    expect(screen.getByRole("link", { name: "Peças" })).toHaveAttribute(
      "href",
      "/pecas",
    );
  });
});
