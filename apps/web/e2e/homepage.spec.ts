import { expect, test } from "@playwright/test";

test("Tavuno home loads successfully", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(/Tavuno/);
});
