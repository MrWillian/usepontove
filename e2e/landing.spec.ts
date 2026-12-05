import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const REFERENCE = path.join(
  process.cwd(),
  ".specs/features/landing-page/captures/reference.html",
);

function normalize(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

// The reference's photo placeholders were replaced by real photos
// (commits 6e6b046, 39de5ee); their labels no longer render.
const REPLACED_PLACEHOLDERS = [
  "FOTO DE DESTAQUE DE UMA PEÇA",
  "FOTO DA ARTESÃ OU DO ATELIÊ",
];

// GAL-06 added a "Peças" link after "Contato" in the header menu; the
// reference was captured before it, so the expected nav text gets it here.
const NAV_TEXT = "Sobre Como funciona Contato";
const NAV_TEXT_WITH_PECAS = "Sobre Como funciona Contato Peças";

// AD-005 (GAL-38, GAL-39): the hero gets a third button "Ver peças" after
// "Ver no Instagram", visible at every width; the reference predates it.
const HERO_TEXT = "Ver no Instagram";
const HERO_TEXT_WITH_PECAS = "Ver no Instagram Ver peças";

async function referenceBodyText(page: Page) {
  await page.setContent(readFileSync(REFERENCE, "utf8"));
  let text = normalize(await page.locator("body").innerText());
  for (const label of REPLACED_PLACEHOLDERS) {
    text = normalize(text.replace(label, ""));
  }
  text = normalize(text.replace(NAV_TEXT, NAV_TEXT_WITH_PECAS));
  text = normalize(text.replace(HERO_TEXT, HERO_TEXT_WITH_PECAS));
  return text;
}

async function sectionTop(page: Page, id: string) {
  return page.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().top);
}

async function expectScrolledToSection(page: Page, id: string) {
  await expect
    .poll(async () => {
      const top = await sectionTop(page, id);
      if (top >= -2 && top < 2) return true;
      return page.evaluate(
        ({ sectionId }) => {
          const el = document.getElementById(sectionId);
          if (!el) return false;
          const topNow = el.getBoundingClientRect().top;
          const atEnd =
            window.scrollY + window.innerHeight >=
            document.documentElement.scrollHeight - 2;
          return atEnd && topNow >= 0 && topNow < window.innerHeight;
        },
        { sectionId: id },
      );
    })
    .toBe(true);
}

test("visible text equals the reference HTML", async ({ page, browser }) => {
  await page.goto("/");
  expect(await page.locator("html").getAttribute("lang")).toBe("pt-BR");
  const actual = normalize(await page.locator("body").innerText());

  const refPage = await browser.newPage();
  const expected = await referenceBodyText(refPage);
  await refPage.close();

  expect(actual).toBe(expected);
});

test("nav links scroll to their sections", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const nav = page.getByRole("navigation");

  await nav.getByRole("link", { name: "Sobre" }).click();
  await expectScrolledToSection(page, "sobre");

  await nav.getByRole("link", { name: "Como funciona" }).click();
  await expectScrolledToSection(page, "como-funciona");

  await nav.getByRole("link", { name: "Contato" }).click();
  await expectScrolledToSection(page, "contato");
});

test("logo scrolls to the top", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page.getByRole("navigation").getByRole("link", { name: "Contato" }).click();
  await expectScrolledToSection(page, "contato");

  await page.getByRole("link", { name: "Ponto Vê Ateliê, início" }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(2);
});

test("Ver peças is visible", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Ver peças" })).toBeVisible();
});

test("Ver peças opens the gallery", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Ver peças" }).click();
  await expect(page).toHaveURL(/\/pecas$/);
});

test("hero photo shows the featured piece", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator(".photo").nth(0).locator("img");
  await expect(hero).toBeVisible();
  await expect.poll(() => hero.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
});

test("about photo shows the atelier", async ({ page }) => {
  await page.goto("/");
  const about = page.locator("#sobre .photo img");
  await expect(about).toBeVisible();
  await expect.poll(() => about.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
});

test("at 860px nav hides and columns stack", async ({ page }) => {
  await page.setViewportSize({ width: 860, height: 800 });
  await page.goto("/");

  await expect(page.getByRole("navigation")).toBeHidden();

  const stacked = async (section: ReturnType<Page["locator"]>) => {
    const boxes = await section.locator(":scope > div > *").evaluateAll((nodes) =>
      nodes.map((node) => {
        const box = node.getBoundingClientRect();
        return { x: box.x, y: box.y, width: box.width };
      }),
    );
    expect(boxes.length).toBeGreaterThanOrEqual(2);
    expect(boxes[1].y).toBeGreaterThan(boxes[0].y);
    expect(Math.abs(boxes[0].x - boxes[1].x)).toBeLessThan(24);
  };

  await stacked(page.locator("section").nth(0));
  await stacked(page.locator("#sobre"));
  await stacked(page.locator("#contato"));

  await page.setViewportSize({ width: 390, height: 844 });
  const button = page.getByRole("link", { name: /Fale no WhatsApp/ });
  const box = await button.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThan(390 - 16 * 2 - 8);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("renders fully without JavaScript", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("#sobre")).toBeVisible();
    await expect(page.locator("#como-funciona")).toBeVisible();
    await expect(page.locator("#contato")).toBeVisible();
    await expect(page.getByText("© 2026 Ponto Vê Ateliê de Crochê")).toBeVisible();

    const hrefs = await page.locator('a[href^="http"]').evaluateAll((nodes) =>
      nodes.map((node) => (node as HTMLAnchorElement).href),
    );
    expect(hrefs.filter((href) => href.startsWith("https://wa.me/5577998008300"))).toHaveLength(3);
    expect(
      hrefs.filter((href) => href.startsWith("https://instagram.com/usepontove")),
    ).toHaveLength(2);
  });
});
