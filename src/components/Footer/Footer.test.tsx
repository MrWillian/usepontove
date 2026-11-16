import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Footer } from "./Footer";

describe("Footer", () => {
  it("renders both texts", () => {
    render(<Footer />);
    expect(
      screen.getByText("© 2026 Ponto Vê Ateliê de Crochê"),
    ).toBeInTheDocument();
    expect(screen.getByText("Feito à mão, com carinho.")).toBeInTheDocument();
  });
});
