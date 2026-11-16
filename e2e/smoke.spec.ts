import { expect, test } from "@playwright/test";

test("opens / with HTTP 200", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
});
