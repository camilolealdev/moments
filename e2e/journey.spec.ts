import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("de la colección al canje en dos navegadores", async ({ page, browser, baseURL }) => {
  test.setTimeout(120000);
  await page.goto("/");
  await page.locator('.experience-card a[href*="crear"][href*="M01"]').click();
  await expect(page.getByRole("button", { name: /Crear tarjeta privada/i })).toBeVisible();
  await page.getByLabel("Tu nombre", { exact: true }).fill("Luna");
  await page.getByLabel("Para", { exact: true }).fill("Sol");
  await page.getByLabel("Dedicatoria", { exact: true }).fill("Te invito a conversar.");
  await page.getByLabel("Plan", { exact: true }).fill("Café con galletas");
  await page.getByRole("button", { name: /Crear tarjeta privada/i }).click();
  await page.getByText("Ver enlace de regalo", { exact: true }).click();
  const url = await page.getByLabel("Enlace de regalo", { exact: true }).inputValue();
  expect(url).not.toBe(page.url());
  expect(url.startsWith(baseURL + "/tarjeta/#")).toBeTruthy();
  const recipient = await browser.newContext({ viewport: page.viewportSize() });
  try {
    const guest = await recipient.newPage();
    await guest.goto(url);
    await expect(guest.getByText("Café con galletas")).toBeVisible();
    await expect(guest.getByText("Te invito a conversar.")).toBeVisible();
    await expect(guest.getByText("Copiar mi acceso personal")).toHaveCount(0);
    for (const current of [page, guest]) {
      const { violations } = await new AxeBuilder({ page: current }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(violations.map(v => v.id)).toEqual([]);
      expect(await current.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
    }
    await guest.getByLabel(/Propón una fecha/).fill("Sábado a las cuatro");
    await guest.getByRole("button", { name: "Solicitar canje" }).click();
    await expect(guest.getByText("Canje solicitado", { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText("Sábado a las cuatro")).toBeVisible();
    await page.getByRole("button", { name: "Aprobar canje" }).click();
    await expect(page.getByText("Canje aprobado", { exact: true })).toBeVisible();
    await guest.reload();
    await expect(guest.getByText("Canje aprobado", { exact: true })).toBeVisible();
    page.once("dialog", dialog => dialog.accept());
    await page.getByRole("button", { name: "Confirmar canje realizado" }).click();
    await expect(page.getByText("Tarjeta canjeada", { exact: true })).toBeVisible();
    await guest.reload();
    await expect(guest.getByText("Tarjeta canjeada", { exact: true })).toBeVisible();
    await expect(guest.getByRole("button", { name: "Solicitar canje" })).toHaveCount(0);
  } finally {
    await recipient.close();
  }
});
