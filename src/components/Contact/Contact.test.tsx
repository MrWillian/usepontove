import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Contact } from "./Contact";

describe("Contact", () => {
  it("has id contato", () => {
    const { container } = render(<Contact />);
    expect(container.querySelector("#contato")).not.toBeNull();
  });

  it("Chamar no WhatsApp and the WhatsApp row open wa.me/5577998008300 in a new tab", () => {
    render(<Contact />);
    const button = screen.getByRole("link", { name: "Chamar no WhatsApp" });
    const row = screen.getByRole("link", { name: /WhatsApp.*99800-8300/ });
    for (const link of [button, row]) {
      expect(link).toHaveAttribute("href", "https://wa.me/5577998008300");
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener");
    }
  });

  it("the Instagram row opens instagram.com/usepontove in a new tab", () => {
    render(<Contact />);
    const row = screen.getByRole("link", { name: /Instagram.*usepontove/ });
    expect(row).toHaveAttribute("href", "https://instagram.com/usepontove");
    expect(row).toHaveAttribute("target", "_blank");
    expect(row).toHaveAttribute("rel", "noopener");
  });

  it("location text is not a link", () => {
    render(<Contact />);
    const location = screen.getByText("Bahia · envio para todo o Brasil");
    expect(location.closest("a")).toBeNull();
  });
});
