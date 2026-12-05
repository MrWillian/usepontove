import { describe, expect, it } from "vitest";
import { metadata } from "./layout";

describe("admin layout", () => {
  it("metadata robots is noindex", () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
