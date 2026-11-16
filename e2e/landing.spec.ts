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

async function referenceBodyText(page: Page) {
  await page.setContent(readFileSync(REFERENCE, "utf8"));
  return normalize(await page.locator("body").innerText());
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

test("hero photo placeholder is a Linho block", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator(".photo").nth(0);
  await expect(hero).toContainText("Foto de destaque");
  const background = await hero.evaluate((node) => getComputedStyle(node).backgroundColor);
  expect(background).toBe("rgb(234, 221, 205)");
});

test("about photo placeholder is a Creme block", async ({ page }) => {
  await page.goto("/");
  const about = page.locator("#sobre .photo");
  await expect(about).toContainText("Foto da artesã");
  const background = await about.evaluate((node) => getComputedStyle(node).backgroundColor);
  expect(background).toBe("rgb(252, 246, 234)");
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
