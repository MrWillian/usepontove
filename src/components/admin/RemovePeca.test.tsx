import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { ActionError } from "@/app/admin/actions";
import { RemovePeca } from "./RemovePeca";

// jsdom has no showModal/close on <dialog>: give it the open/closed behaviour.
beforeAll(() => {
  const proto = HTMLDialogElement.prototype;
  proto.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  proto.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});

type Remove = (id: string) => Promise<ActionError>;

// React entangles pending async transitions across tests: settle the ones a
// test leaves hanging (a successful removal redirects and never settles).
let unsettled: ((result: ActionError) => void)[] = [];
const hanging: Remove = () =>
  new Promise<ActionError>((resolve) => {
    unsettled.push(resolve);
  });

function renderRemove(remove: Remove = hanging) {
  const action = vi.fn<Remove>(remove);
  render(<RemovePeca id="p1" nome='Bolsa "rosa"' remove={action} />);
  fireEvent.click(screen.getByRole("button", { name: "Remover" }));
  return action;
}

describe("RemovePeca", () => {
  afterEach(() => {
    unsettled.forEach((resolve) => resolve({ error: "" }));
    unsettled = [];
  });

  it("asks to confirm with the piece name", () => {
    renderRemove();
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent(
      'Remover a peça "Bolsa "rosa""? Isso não pode ser desfeito.',
    );
    expect(within(dialog).getByRole("button", { name: "Remover" })).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Cancelar" })).toBeInTheDocument();
  });

  it("is closed until Remover is used", () => {
    render(<RemovePeca id="p1" nome="Bolsa rosa" remove={vi.fn()} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("Remover in the question removes the piece by its id", async () => {
    const action = renderRemove();
    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Remover" }));

    await waitFor(() => expect(action).toHaveBeenCalledWith("p1"));
    expect(within(dialog).getByRole("button", { name: "Remover" })).toBeDisabled();
    expect(within(dialog).getByRole("button", { name: "Cancelar" })).toBeDisabled();
  });

  it("Cancelar closes and keeps the piece", () => {
    const action = renderRemove();
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Cancelar" }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(action).not.toHaveBeenCalled();
  });

  it("shows the error when removal fails", async () => {
    const action = renderRemove(async () => ({
      error: "Não foi possível remover. Tente novamente.",
    }));
    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Remover" }));

    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Não foi possível remover. Tente novamente.",
    );
    expect(action).toHaveBeenCalledWith("p1");
    expect(within(dialog).getByRole("button", { name: "Remover" })).toBeEnabled();
  });
});
