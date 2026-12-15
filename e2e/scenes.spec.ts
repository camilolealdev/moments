import { expect, test, type Locator } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

async function select(scene: Locator, name: RegExp) {
  const choice = scene.getByRole("button", { name }).first();
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
}

const choices = {
  M05: /La base/i, M08: /Arepita a tu manera/i, M12: /Suavecito/i,
  M15: /Luz de ventana/i, M16: /Escuchar/i, M17: /Poner al día la ropa/i,
  M18: /Resolver algo necesario/i, M19: /Una estrella de papel/i, M20: /Despejar un rincón/i,
  M21: /Luz de ventana/i, M22: /Hierba que ya conozcan/i,
};

const interactions: Record<string, (scene: Locator) => Promise<void>> = {
  async M02(scene) {
    await scene.getByRole("checkbox").check();
    for (const name of ["Empezar pausa", "Marcar pausa como hecha", "Revelar cupón de descanso"]) {
      await scene.getByRole("button", { name }).click();
    }
    await expect(scene.getByText(/20 minutos sin explicaciones/).first()).toBeVisible();
  },
  async M03(scene) {
    await scene.getByRole("button", { name: "Ir a la pausa curiosa" }).click();
    await scene.getByRole("button", { name: "Emprender el regreso" }).click();
    await expect(scene.getByText("Vuelta completa", { exact: true })).toBeVisible();
  },
  async M04(scene) {
    const checks = scene.getByRole("checkbox");
    const embrace = scene.getByRole("button").first();
    await checks.first().check();
    await expect(embrace).toBeDisabled();
    await checks.last().check();
    await embrace.click();
    await expect(scene.getByRole("status")).toContainText("Abrazo formado");
  },
  async M06(scene) {
    await scene.getByRole("checkbox").check();
    await scene.getByRole("button", { name: "Compartir una porción" }).click();
    await expect(scene.getByRole("button", { name: /Porción compartida/ })).toBeDisabled();
  },
  async M07(scene) {
    await scene.getByRole("radio", { name: /Media porción/ }).check();
    await scene.getByRole("radio", { name: /No conocemos/ }).check();
    await scene.getByRole("checkbox").check();
    await scene.getByRole("button", { name: "Preparar el reparto" }).click();
    await expect(scene.getByText(/Acuerdo local/).first()).toBeVisible();
  },
  async M09(scene) {
    await test.step("Personalizar las entradas", async () => {
      await personalize(scene);
      await scene.getByRole("textbox", { name: /Película o idea/ }).fill("Una aventura");
      await scene.getByRole("textbox", { name: "Dedicatoria" }).fill("Nos vemos el viernes");
    });
    await test.step("Revelar y guardar la invitación con consentimiento", async () => {
      const open = scene.getByRole("button", { name: "Abrir las cortinas" });
      await expect(open).toBeEnabled();
      await open.click();
      await expect(scene.getByRole("button", { name: /Cortinas abiertas/ })).toBeVisible();
      const save = scene.getByRole("button", { name: "Guardar invitación local" });
      await expect(save).toBeDisabled();
      await scene.getByRole("checkbox").check();
      await save.click();
      await expect(scene.getByRole("status").filter({ hasText: "Simulación local" })).toContainText("Una aventura");
    });
  },
  async M10(scene) {
    await scene.getByRole("button", { name: /Despejar el escritorio/ }).click();
    await expect(scene.locator('li[data-state="done"]')).toHaveCount(1);
  },
  async M11(scene) {
    await scene.getByRole("button", { name: "Configurar partida" }).click();
    const roll = scene.getByRole("button", { name: "Lanzar dado" });
    await roll.click();
    await expect(roll).toBeDisabled();
  },
  async M13(scene) {
    await personalize(scene);
    await scene.getByRole("button", { name: "Iniciar reloj" }).click();
    await scene.getByRole("button", { name: /^Revelar/ }).first().click();
    await expect(scene.getByRole("button", { name: /^Abierta/ })).toHaveCount(1);
  },
  async M14(scene) {
    await scene.getByRole("checkbox").check();
    await scene.getByRole("button", { name: "Abrir el sobre" }).click();
    await expect(scene.getByRole("button", { name: "Carta abierta" })).toBeVisible();
  },
  async M23(scene) {
    for (const name of [/30 minutos/, /Suave/, /Sin gastar/, /En casa/]) await select(scene, name);
    await select(scene, /Un café sin afán/);
  },
  async M24(scene) {
    await select(scene, /Enero/);
    await scene.getByRole("textbox").first().fill("Un domingo de paseo");
    await scene.getByRole("button", { name: "Revisar este plan" }).click();
    await expect(scene.getByRole("checkbox")).toBeEnabled();
    await expect(scene.getByRole("listitem").filter({ hasText: "Un domingo de paseo" }).first()).toBeVisible();
  },
};

async function personalize(scene: Locator) {
  await scene.getByLabel("De parte de", { exact: true }).fill("Ana");
  await scene.getByLabel("Para", { exact: true }).fill("Luis");
}

for (const [id, name] of Object.entries(choices)) interactions[id] = (scene) => select(scene, name);

for (let n = 2; n <= 24; n++) {
  const id = "M" + String(n).padStart(2, "0");
  test(id + " interactive scene and local dedication", async ({ page }) => {
    await page.goto("/modulos/?module=" + id);
    const scene = page.locator("[data-scene=" + id + "]");
    await expect(scene).toBeVisible();
    await interactions[id](scene);
    if (id === "M09") {
      await page.reload();
      await expect(page.getByLabel("De parte de", { exact: true })).toHaveValue("Ana");
      await expect(scene.getByRole("textbox", { name: /Película o idea/ })).toHaveValue("Una aventura");
      await expect(scene.getByRole("textbox", { name: "Dedicatoria" })).toHaveValue("Nos vemos el viernes");
      await expect(scene.getByRole("checkbox")).not.toBeChecked();
      return;
    }
    const bar = page.getByRole("region", { name: /^Dedicatoria y redención/ });
    await personalize(bar);
    await bar.getByRole("checkbox").check();
    await bar.getByRole("button").click();
    await expect(bar.getByRole("status")).toContainText("Simulación local");
  });
}
