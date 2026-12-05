import { describe, expect, it } from "vitest";
import {
  fotoPath,
  sortNewestFirst,
  validatePeca,
  whatsappHref,
} from "./rules";

const MB5 = 5 * 1024 * 1024;
const foto = { type: "image/jpeg", size: 1000 };
const valid = { nome: "Bolsa", descricao: "Bolsa de crochê", foto };

describe("rules", () => {
  it("validatePeca accepts a complete piece", () => {
    expect(validatePeca(valid, "create")).toEqual({});
  });

  it("validatePeca shows Preencha este campo. beside each empty field on create", () => {
    expect(validatePeca({ nome: "", descricao: "", foto: undefined }, "create")).toEqual({
      nome: "Preencha este campo.",
      descricao: "Preencha este campo.",
      foto: "Preencha este campo.",
    });
  });

  it("validatePeca treats a blank name or description as empty", () => {
    expect(
      validatePeca({ nome: "   ", descricao: " \n ", foto }, "create"),
    ).toEqual({
      nome: "Preencha este campo.",
      descricao: "Preencha este campo.",
    });
  });

  it("validatePeca does not require a photo on edit", () => {
    expect(
      validatePeca({ nome: "Bolsa", descricao: "Bolsa" }, "edit"),
    ).toEqual({});
  });

  it("validatePeca still requires nome and descricao on edit", () => {
    expect(validatePeca({ nome: "", descricao: "" }, "edit")).toEqual({
      nome: "Preencha este campo.",
      descricao: "Preencha este campo.",
    });
  });

  it("validatePeca accepts JPEG, PNG and WebP", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      expect(validatePeca({ ...valid, foto: { type, size: 10 } }, "create")).toEqual({});
    }
  });

  it("validatePeca refuses a photo that is not JPG, PNG or WebP", () => {
    for (const type of ["image/gif", "application/pdf", "image/svg+xml", ""]) {
      expect(validatePeca({ ...valid, foto: { type, size: 10 } }, "create")).toEqual({
        foto: "Use uma foto JPG, PNG ou WebP.",
      });
    }
  });

  it("validatePeca refuses a photo over 5 MB and accepts exactly 5 MB", () => {
    expect(
      validatePeca({ ...valid, foto: { type: "image/png", size: MB5 } }, "create"),
    ).toEqual({});
    expect(
      validatePeca({ ...valid, foto: { type: "image/png", size: MB5 + 1 } }, "create"),
    ).toEqual({ foto: "A foto deve ter no máximo 5 MB." });
  });

  it("validatePeca refuses 81-character names and 601-character descriptions", () => {
    expect(
      validatePeca({ ...valid, nome: "a".repeat(80), descricao: "b".repeat(600) }, "create"),
    ).toEqual({});
    const errors = validatePeca(
      { ...valid, nome: "a".repeat(81), descricao: "b".repeat(601) },
      "create",
    );
    expect(errors).toEqual({
      nome: "Use no máximo 80 caracteres.",
      descricao: "Use no máximo 600 caracteres.",
    });
  });

  it("validatePeca counts the trimmed text against the limits", () => {
    expect(
      validatePeca({ ...valid, nome: ` ${"a".repeat(80)} ` }, "create"),
    ).toEqual({});
  });

  it("whatsappHref encodes the message with the piece name", () => {
    expect(whatsappHref("Bolsa Mar")).toBe(
      "https://wa.me/5577998008300?text=" +
        encodeURIComponent('Olá! Tenho interesse na peça "Bolsa Mar".'),
    );
    expect(whatsappHref("Bolsa Mar")).toBe(
      "https://wa.me/5577998008300?text=Ol%C3%A1!%20Tenho%20interesse%20na%20pe%C3%A7a%20%22Bolsa%20Mar%22.",
    );
  });

  it("whatsappHref keeps quotes and line breaks in the name as encoded text", () => {
    const href = whatsappHref('Bolsa "Mar"\nazul & <b>');
    const text = new URL(href).searchParams.get("text");
    expect(text).toBe('Olá! Tenho interesse na peça "Bolsa "Mar"\nazul & <b>".');
    expect(href).not.toMatch(/[\n"<> ]/);
  });

  it("sortNewestFirst puts the latest createdAt first without changing the input", () => {
    const input = [
      { id: "a", createdAt: "2026-01-01T00:00:00Z" },
      { id: "c", createdAt: "2026-03-01T00:00:00Z" },
      { id: "b", createdAt: "2026-02-01T00:00:00Z" },
    ];
    expect(sortNewestFirst(input).map((p) => p.id)).toEqual(["c", "b", "a"]);
    expect(input.map((p) => p.id)).toEqual(["a", "c", "b"]);
  });

  it("fotoPath builds <id>.<ext> inside the bucket from the mime type", () => {
    expect(fotoPath("abc", "image/jpeg")).toBe("abc.jpg");
    expect(fotoPath("abc", "image/png")).toBe("abc.png");
    expect(fotoPath("abc", "image/webp")).toBe("abc.webp");
  });
});
