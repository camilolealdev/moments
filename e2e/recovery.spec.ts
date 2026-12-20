import { expect, test } from "@playwright/test";

test.use({ trace: "off" });

test("recuperar gestión rota los enlaces y permite revocar, renovar y eliminar", async ({ page, request }) => {
  const created = await request.post("/api/cards/", { data: {
    module: "M24", sender: "Test", recipient: "QA", message: "Doce citas", plan: "Una al mes",
  } });
  expect(created.status()).toBe(201);
  const { recoveryCode, senderToken } = await created.json();
  await page.goto("/recuperar/");
  await page.getByLabel("Código de recuperación").fill(recoveryCode);
  await page.getByRole("button", {name:"Recuperar y cambiar enlaces"}).click();
  await page.waitForURL(/\/tarjeta\/#([a-f0-9]{64})$/);
  const newCode = page.getByLabel("Código de recuperación");
  await expect(newCode).toHaveValue(/^[0-9a-f]{64}$/);
  expect(await newCode.inputValue() !== recoveryCode).toBeTruthy();
  expect(page.url().includes(senderToken)).toBeFalsy();
  const access = async (token: string) => (await request.post("/api/cards/access/", { data: { token, action: "view" } })).status();
  expect(await access(senderToken)).toBe(404);
  await page.getByText("Ver enlace de regalo", {exact:true}).click();
  const link = page.getByLabel("Enlace de regalo", {exact:true});
  const token = (await link.inputValue()).split("#")[1];
  await page.getByText("Privacidad y acceso", {exact:true}).click();
  page.on("dialog", dialog => dialog.accept());
  await page.getByRole("button", { name: "Revocar enlace de regalo" }).click();
  await expect(page.getByText(/Enlace de regalo revocado/)).toBeVisible();
  expect(await access(token)).toBe(404);
  await page.getByRole("button", { name: "Generar nuevo enlace" }).click();
  await page.getByText("Ver enlace de regalo", {exact:true}).click();
  const replacement = (await link.inputValue()).split("#")[1];
  expect(await access(replacement)).toBe(200);
  await page.getByRole("button", { name: "Eliminar tarjeta" }).click();
  await expect(page.getByRole("heading", {name:"Tarjeta eliminada"})).toBeVisible();
  expect(await access(replacement)).toBe(404);
});
