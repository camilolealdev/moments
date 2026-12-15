import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("keyboard access and contrast on the collection", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Saltar a la colección" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#catalogo")).toBeFocused();
  await expect(page.locator("body")).toBeVisible();
  const audit = await new AxeBuilder({ page }).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
  expect(audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
});

test("all scenes fit the viewport and pass automated accessibility checks", async ({ page }) => {
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto("/modulos/");
  for (let n = 1; n <= 24; n++) {
    const id = "M" + String(n).padStart(2, "0");
    if (n > 1) await page.getByRole("button", { name: new RegExp("^" + id + " ") }).first().click();
    await expect(page.locator(`[data-scene="${id}"]`)).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect.soft(overflow, id + " horizontal overflow").toBeLessThanOrEqual(1);
    const audit = await new AxeBuilder({ page }).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
    for (const v of audit.violations) {
      const nodes = v.nodes.map((node) => node.target.join(" ")).join(" ");
      errors.push(id + " " + v.id + " " + nodes);
    }
  }
  expect(errors).toEqual([]);
});
