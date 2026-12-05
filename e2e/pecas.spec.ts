import { expect, test } from "@playwright/test";

// Pieces come from e2e/fake-supabase.mjs, stored oldest first.
const NAMES_NEWEST_FIRST = ["Tapete redondo", "Boina de lã", "Bolsa de palha"];

test("shows one card per piece newest first", async ({ page }) => {
  await page.goto("/pecas");
  const cards = page.locator("article");
  await expect(cards).toHaveCount(3);
  await expect(cards.locator("h3")).toHaveText(NAMES_NEWEST_FIRST);

  for (const card of await cards.all()) {
    const photo = card.locator("img");
    await expect(photo).toBeVisible();
    await expect
      .poll(() => photo.evaluate((node: HTMLImageElement) => node.naturalWidth))
      .toBeGreaterThan(0);
    await expect(card.locator("p")).not.toHaveText("");
  }
});

test("Quero essa peça opens WhatsApp with the piece name in a new tab", async ({ page }) => {
  await page.goto("/pecas");
  const card = page.locator("article").filter({ hasText: "Boina de lã" });
  const link = card.getByRole("link", { name: "Quero essa peça" });
  await expect(link).toHaveAttribute(
    "href",
    "https://wa.me/5577998008300?text=Ol%C3%A1!%20Tenho%20interesse%20na%20pe%C3%A7a%20%22Boina%20de%20l%C3%A3%22.",
  );
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", "noopener");
});

test("Sobre opens the home page section", async ({ page }, testInfo) => {
  // The header menu is hidden at 860px and below, so the link exists on desktop only.
  test.skip(testInfo.project.name !== "desktop", "header menu is hidden on mobile");
  await page.goto("/pecas");
  await page.getByRole("navigation").getByRole("link", { name: "Sobre" }).click();
  await expect(page).toHaveURL(/\/#sobre$/);
  await expect(page.locator("#sobre")).toBeInViewport();
});

test("logo opens the home page", async ({ page }) => {
  await page.goto("/pecas");
  await page.getByRole("link", { name: "Ponto Vê Ateliê, início" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("no horizontal scroll", async ({ page }) => {
  await page.goto("/pecas");
  await expect(page.locator("article")).toHaveCount(3);
  const overflows = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflows).toBe(false);
});
