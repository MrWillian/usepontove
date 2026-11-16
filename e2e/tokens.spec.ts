import { expect, test } from "@playwright/test";

const PALETTE = {
  "--creme": "#FCF6EA",
  "--linho": "#EADDCD",
  "--areia": "#C3B0A1",
  "--mocha": "#856B5A",
  "--cafe": "#45200A",
  "--terracota": "#B5694A",
} as const;

test("root defines the six palette colours", async ({ page }) => {
  await page.goto("/");
  const values = await page.evaluate((names) => {
    const style = getComputedStyle(document.documentElement);
    return Object.fromEntries(
      names.map((name) => [name, style.getPropertyValue(name).trim()]),
    );
  }, Object.keys(PALETTE));

  for (const [name, hex] of Object.entries(PALETTE)) {
    expect(values[name].toLowerCase()).toBe(hex.toLowerCase());
  }
});

test("font fallbacks when web fonts fail", async ({ page }) => {
  await page.route(/\.(woff2?|ttf|otf)(\?|$)/i, (route) => route.abort());
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
  await page.goto("/");

  const fonts = await page.evaluate(() => {
    const heading = document.createElement("h1");
    heading.textContent = "T";
    document.body.appendChild(heading);
    return {
      h1Family: getComputedStyle(heading).fontFamily,
      bodyFamily: getComputedStyle(document.body).fontFamily,
    };
  });

  expect(fonts.h1Family).toMatch(/Georgia/i);
  expect(fonts.bodyFamily).toMatch(/Helvetica Neue/i);
  expect(fonts.bodyFamily).toMatch(/Arial/i);
  const body = fonts.bodyFamily.toLowerCase();
  expect(body.indexOf("helvetica neue")).toBeGreaterThan(-1);
  expect(body.indexOf("arial")).toBeGreaterThan(body.indexOf("helvetica neue"));
});
