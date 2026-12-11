import { expect, test } from "@playwright/test";

test("catalog links open a module and return to the collection", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "The desktop project covers cross-route navigation.");
  await page.goto("/");
  await page.getByRole("link", { name: "Abrir laboratorio →" }).first().click();
  await expect(page).toHaveURL(/\/modulos\/\?module=M02$/);
  await expect(page.getByRole("heading", { name: "Modo avión para tus hombros", exact: true })).toBeVisible();
  await page.getByRole("button", { name: /^M24 No dejemos pasar otro año planned$/i }).click();
  await expect(page).toHaveURL(/\/modulos\/\?module=M24$/);
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Modo avión para tus hombros", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "← Volver a la colección" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: /Pequeñas promesas/i })).toBeVisible();
});

test("the laboratory exposes all 24 local experiences", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "The M01 flow covers mobile; the full laboratory smoke test runs on desktop.");
  await page.goto("/modulos/");
  await expect(page.getByRole("heading", { name: /Escoge un momentito/i })).toBeVisible();

  const moduleButtons = page.locator('aside[aria-label="Selector de experiencias"] button');
  await expect(moduleButtons).toHaveCount(24);
  await page.getByRole("button", { name: /^M24 No dejemos pasar otro año planned$/i }).click();
  await expect(page.getByRole("heading", { name: "No dejemos pasar otro año", exact: true })).toBeVisible();

  const commitBar = page.locator('section[aria-label^="Dedicatoria y redención"]');
  await commitBar.getByLabel("De parte de", { exact: true }).fill("Ana");
  await commitBar.getByLabel("Para", { exact: true }).fill("Luis");
  await commitBar.getByRole("checkbox").check();
  await commitBar.getByRole("button", { name: /Guardar y solicitar momentito/i }).click();
  await expect(commitBar.getByRole("status")).toContainText("Conectado");
});
