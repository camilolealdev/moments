import { expect, test, type Locator } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

// Una experiencia por identidad, independiente del registro que consume la aplicación.
const cast = [
  ["M02", "Nubi"],
  ["M03", "Pipo"],
  ["M04", "Lulu"],
  ["M05", "Miga"],
  ["M17", "Toto"],
  ["M24", "Lumi"],
  ["M01", "Momo"],
] as const;

async function expectImage(image: Locator, path: string) {
  await expect(image).toHaveAttribute("src", path);
  // Activar también la carga diferida de las tarjetas fuera de pantalla.
  await image.scrollIntoViewIfNeeded();
  await expect(image).toBeVisible();
  const loaded = await image.evaluate(async (img: HTMLImageElement) => {
    await img.decode();
    return {
      path: new URL(img.currentSrc).pathname,
      hasSize: img.naturalWidth > 0 && img.naturalHeight > 0,
    };
  });
  expect(loaded, path).toEqual({ path, hasSize: true });
  await expect(image).toBeInViewport({ ratio: 0.99 });
}

test("cada plan del catálogo carga su propia miniatura M01–M24", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("#catalogo").getByRole("article");
  for (let n = 1; n <= 24; n++) {
    const id = "M" + String(n).padStart(2, "0");
    await test.step(id, async () => {
      const card = cards.filter({ has: page.locator(`a[href="/crear/?module=${id}"]`) });
      const thumbnail = card.locator('img[src^="/images/experiences/"]');
      await expectImage(thumbnail, `/images/experiences/${id}.webp`);
      await expect(thumbnail).toHaveAttribute("alt", "");
    });
  }
});

test("los siete personajes cargan en WebP y responden al teclado con movimiento reducido", async ({ page }) => {
  await page.goto("/");
  const group = page.getByRole("region", { name: "Momo y sus amigos" });
  for (const [, name] of cast) {
    await test.step(name, async () => {
      const button = group.getByRole("button", { name: `Saludar a ${name}`, exact: true });
      await expectImage(button.locator("img"), `/images/characters/${name.toLowerCase()}.webp`);
      await button.press("Enter");
      await expect(group.getByRole("status")).toContainText(name);
      await expect(button).toBeFocused();
    });
  }
});

test("la vista previa recupera el SVG de cada personaje si falla el WebP", async ({ page }) => {
  await page.route("**/images/characters/*.webp", (route) => route.abort());
  await page.goto("/crear/?module=M01");
  const picker = page.getByRole("combobox", { name: "Elige una tarjeta" });
  const preview = page.locator("#vista-previa");
  for (const [id, name] of cast) {
    await test.step(`${id} · ${name}`, async () => {
      await picker.focus();
      await picker.selectOption(id);
      const portrait = preview.locator('img[src^="/images/characters/"]');
      await expectImage(portrait, `/images/characters/${name.toLowerCase()}.svg`);
      await expect(picker).toBeFocused();
    });
  }
});
