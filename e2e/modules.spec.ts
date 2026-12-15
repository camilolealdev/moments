import { expect, test } from "@playwright/test";

test("filters, keyboard navigation, history and saved local invitations", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator(".experience-card");
  await expect(cards).toHaveCount(24);
  await page.getByRole("button", { name: "Cuidado", exact: true }).click();
  await expect(cards.first()).toContainText("M02");
  expect(await cards.count()).toBeLessThan(24);
  await page.getByRole("button", { name: "Todos", exact: true }).click();
  await expect(cards).toHaveCount(24);
  const link = page.getByRole("link", { name: /Abrir experiencia.*Modo avión/ });
  await link.focus();
  await link.press("Enter");
  await expect(page).toHaveURL(/\/modulos\/\?module=M02$/);
  const heading = page.locator("#module-title");
  await expect(heading).toHaveText("Modo avión para tus hombros");
  await expect(heading).toBeFocused();
  await expect(page.locator("[data-scene=M02]")).toBeVisible();
  const sidebar = page.getByRole("complementary", { name: "Selector de experiencias" });
  await expect(sidebar.getByRole("button")).toHaveCount(24);
  await sidebar.getByRole("button", { name: /^M24 / }).click();
  await expect(page).toHaveURL(/\?module=M24$/);
  await expect(heading).toHaveText("No dejemos pasar otro año");

  const bar = page.getByRole("region", { name: /^Dedicatoria y redención/ });
  const sender = bar.getByLabel("De parte de", { exact: true });
  const save = bar.getByRole("button");
  await expect(save).toBeDisabled();
  await sender.fill("Ana");
  await bar.getByLabel("Para", { exact: true }).fill("Luis");
  await bar.getByRole("textbox", { name: "Dedicatoria" }).fill("Un domingo cada mes");
  await expect(save).toBeDisabled();
  await bar.getByRole("checkbox").check();
  await save.click();
  await expect(bar.getByRole("status")).toContainText("Simulación local");
  await page.goBack();
  await expect(heading).toHaveText("Modo avión para tus hombros");
  await expect(sender).toHaveValue("");
  await page.goForward();
  await expect(heading).toHaveText("No dejemos pasar otro año");
  await page.reload();
  await expect(sender).toHaveValue("Ana");
  await expect(bar.getByRole("status")).toContainText("Un domingo cada mes");
  await page.getByRole("link", { name: "← Volver a la colección" }).click();
  await expect(page).toHaveURL(/\/#catalogo$/);
  await expect(page.getByRole("heading", { name: /Pequeñas promesas/i })).toBeVisible();
});

test("unknown and empty links offer a way back, M01 has one form", async ({ page }) => {
  for (const id of ["", "M25", "constructor"]) {
    await page.goto("/modulos/?module=" + id);
    await expect(page.getByRole("heading", { name: "No encontramos esa tarjeta" })).toBeVisible();
    await expect(page.locator("[data-scene]")).toHaveCount(0);
  }
  await page.getByRole("button", { name: "Abrir Dos cafés, cero afán" }).click();
  await expect(page.getByLabel("De parte de", { exact: true })).toHaveCount(1);
  await expect(page.locator("[data-scene=M01]")).toBeVisible();
  expect((await page.goto("/enlace-inexistente/"))?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Volver a la colección" })).toBeVisible();
});

test("metadata and brand assets are included in the static export", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://momentitos-green.vercel.app/");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://momentitos-green.vercel.app/images/og-image.png");
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  for (const path of ["/images/og-image.png", "/apple-touch-icon.png", "/favicon.svg", "/icon-32.png",
    ...manifest.icons.map((icon: { src: string }) => icon.src)]) {
    expect((await request.get(path)).headers()["content-type"]).toMatch(/^image\//);
  }
  expect(await (await request.get("/robots.txt")).text()).toContain("sitemap.xml");
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/modulos/");
  await page.goto("/modulos/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://momentitos-green.vercel.app/modulos/");
});
