import { expect, test } from "@playwright/test";

test("the laboratory exposes all 24 local experiences", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "The M01 flow covers mobile; the full laboratory smoke test runs on desktop.");
  await page.goto("/modulos/");
  await expect(page.getByRole("heading", { name: /Escoge un momentito/i })).toBeVisible();

  const moduleButtons = page.locator('aside[aria-label="Selector de experiencias"] button');
  await expect(moduleButtons).toHaveCount(24);
  await page.getByRole("button", { name: /^M24 No dejemos pasar otro año planned$/i }).click();
  await expect(page.getByRole("heading", { name: "No dejemos pasar otro año", exact: true })).toBeVisible();
});
