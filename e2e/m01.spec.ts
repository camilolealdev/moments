import { expect, test } from "@playwright/test";

test("M01 can be personalized and requested locally", async ({ page }) => {
  await page.goto("/#m01");
  await expect(page.getByRole("heading", { name: /Hay regalos que no caben/i })).toBeVisible();
  await expect(page.locator('a[href="#m01"]').filter({ hasText: "Abrir experiencia" }).first()).toBeVisible();
  await page.getByLabel("De parte de", { exact: true }).fill("Ana");
  await page.getByLabel("Para", { exact: true }).fill("Luis");
  await page.getByLabel("Ciudad para buscar cafeterías", { exact: true }).fill("Bogotá");
  await expect(page.getByRole("link", { name: "Buscar cafeterías" })).toHaveAttribute("href", /cafeter%C3%ADas/);
  await page.getByRole("button", { name: "Acercar las tazas" }).click();
  await expect(page.getByRole("button", { name: "Momentito revelado" })).toBeVisible();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Solicitar redención" }).click();
  await expect(page.getByRole("status")).toContainText("Simulación local");
});
