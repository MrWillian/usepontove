import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Peca } from "@/lib/pecas/repo";
import { AdminList } from "./AdminList";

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

const peca = (id: string, nome: string, createdAt: string): Peca => ({
  id,
  nome,
  descricao: `Descrição de ${nome}.`,
  fotoPath: `${id}.jpg`,
  createdAt,
  updatedAt: createdAt,
});

// listPecas hands the list newest first; AdminList keeps that order.
const PECAS = [
  peca("p2", "Bolsa azul", "2026-02-01T00:00:00.000Z"),
  peca("p1", "Bolsa rosa", "2026-01-01T00:00:00.000Z"),
];

function renderList(props: { pecas?: Peca[]; ok?: string } = {}) {
  const remove = vi.fn(async () => ({ error: "" }));
  const signOut = vi.fn(async () => {});
  render(
    <AdminList
      pecas={props.pecas ?? PECAS}
      ok={props.ok}
      remove={remove}
      signOut={signOut}
    />,
  );
  return { remove, signOut };
}

describe("AdminList", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abc.supabase.co");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("lists each piece with photo, name, Editar and Remover", () => {
    renderList();
    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(2);

    const expected = [
      { id: "p2", nome: "Bolsa azul" },
      { id: "p1", nome: "Bolsa rosa" },
    ];
    rows.forEach((row, i) => {
      const { id, nome } = expected[i];
      const r = within(row);
      expect(r.getByRole("img", { name: nome })).toBeInTheDocument();
      expect(r.getByText(nome)).toBeInTheDocument();
      expect(r.getByRole("link", { name: "Editar" })).toHaveAttribute(
        "href",
        `/admin/pecas/${id}/editar`,
      );
      expect(r.getByRole("button", { name: "Remover" })).toBeInTheDocument();
    });
  });

  it("Remover asks about the piece of its own row", () => {
    renderList();
    const row = screen.getAllByRole("listitem")[1];
    fireEvent.click(within(row).getByRole("button", { name: "Remover" }));
    expect(screen.getByRole("dialog")).toHaveTextContent(
      'Remover a peça "Bolsa rosa"? Isso não pode ser desfeito.',
    );
  });

  it("links Nova peça to the new-piece page", () => {
    renderList();
    expect(screen.getByRole("link", { name: "Nova peça" })).toHaveAttribute(
      "href",
      "/admin/pecas/nova",
    );
  });

  it("shows Nenhuma peça cadastrada ainda. when empty", () => {
    renderList({ pecas: [] });
    expect(screen.getByText("Nenhuma peça cadastrada ainda.")).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    expect(screen.getByRole("link", { name: "Nova peça" })).toBeInTheDocument();
  });

  it("shows Peça salva. after a save", () => {
    renderList({ ok: "salva" });
    expect(screen.getByRole("status")).toHaveTextContent("Peça salva.");
  });

  it("shows Peça atualizada. after an edit", () => {
    renderList({ ok: "atualizada" });
    expect(screen.getByRole("status")).toHaveTextContent("Peça atualizada.");
  });

  it("shows Peça removida. after a removal", () => {
    renderList({ ok: "removida" });
    expect(screen.getByRole("status")).toHaveTextContent("Peça removida.");
  });

  it("shows no message without a known ok", () => {
    renderList({ ok: "qualquer" });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    renderList();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("Sair signs the artisan out", async () => {
    const { signOut } = renderList();
    fireEvent.click(screen.getByRole("button", { name: "Sair" }));
    await waitFor(() => expect(signOut).toHaveBeenCalledTimes(1));
  });
});
