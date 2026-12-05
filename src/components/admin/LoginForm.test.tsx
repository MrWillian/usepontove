import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LoginForm } from "./LoginForm";

describe("LoginForm", () => {
  it("renders the E-mail and Senha fields and the Entrar button", () => {
    render(<LoginForm action={vi.fn()} />);
    expect(screen.getByLabelText("E-mail")).toBeInTheDocument();
    expect(screen.getByLabelText("Senha")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entrar" })).toBeInTheDocument();
  });

  it("shows E-mail ou senha incorretos. on a failed sign-in", async () => {
    const action = vi.fn(async (_prev: unknown, _formData: FormData) => ({
      error: "E-mail ou senha incorretos.",
    }));
    render(<LoginForm action={action} />);

    fireEvent.change(screen.getByLabelText("E-mail"), {
      target: { value: "artesa@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Senha"), {
      target: { value: "senha-errada" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(
      await screen.findByText("E-mail ou senha incorretos."),
    ).toBeInTheDocument();
    expect(action).toHaveBeenCalledTimes(1);
    const submitted = action.mock.calls[0][1];
    expect(submitted.get("email")).toBe("artesa@example.com");
    expect(submitted.get("password")).toBe("senha-errada");
  });
});
