import { randomBytes, randomUUID } from "node:crypto";
import { expect, test, type APIRequestContext, type APIResponse } from "@playwright/test";
import { z } from "zod";
import { tokenPattern, type Action, type Role, type Status } from "../src/lib/cards";

const cardsUrl = "/api/cards/";
const accessUrl = "/api/cards/access/";
const tokensSchema = z.object({
  senderToken: z.string().regex(tokenPattern),
  recipientToken: z.string().regex(tokenPattern),
});

function cardData() {
  return {
    module: "M01",
    sender: "Ana",
    recipient: "Luis",
    message: `Dos cafés, cero afán. ${randomUUID()}`,
    plan: "Tomar un café juntos el sábado.",
  };
}

async function createCard(request: APIRequestContext, data = cardData()) {
  const response = await request.post(cardsUrl, { data });
  expect(response.status()).toBe(201);
  const { senderToken, recipientToken } = tokensSchema.parse(await response.json());
  expect(senderToken).not.toBe(recipientToken);

  function access(role: Role, action: Action) {
    const token = role === "sender" ? senderToken : recipientToken;
    return request.post(accessUrl, { data: { token, action } });
  }

  async function checkResult(response: APIResponse, role: Role, status: Status) {
    expect(response.status()).toBe(200);
    const body: unknown = await response.json();
    expect(body).toMatchObject({ role, card: { ...data, status } });
    // El remitente puede recuperar el enlace del destinatario para compartirlo.
    expect(JSON.stringify(body)).not.toContain(senderToken);
    if (role === "recipient") expect(body).not.toHaveProperty("recipientToken");
  }

  async function act(role: Role, action: Action, status: Status) {
    await checkResult(await access(role, action), role, status);
  }

  async function viewBoth(status: Status) {
    await act("sender", "view", status);
    await act("recipient", "view", status);
  }

  return { access, act, checkResult, viewBoth, recipientToken };
}

test("M01 permite un único canje y conserva el estado para ambos roles", async ({ request }) => {
  const card = await createCard(request);
  await card.viewBoth("sent");
  await card.act("recipient", "request", "requested");
  await card.viewBoth("requested");
  await card.act("sender", "approve", "approved");
  await card.viewBoth("approved");
  await card.act("sender", "complete", "redeemed");
  expect((await card.access("sender", "complete")).status()).toBe(409);
  expect((await card.access("recipient", "request")).status()).toBe(409);
  expect((await card.access("recipient", "decline")).status()).toBe(409);
  expect((await card.access("sender", "cancel")).status()).toBe(409);
  await card.viewBoth("redeemed");
});

test("cada acción exige el rol correcto incluso en un estado válido", async ({ request }) => {
  const card = await createCard(request);
  expect((await card.access("sender", "request")).status()).toBe(403);
  expect((await card.access("sender", "decline")).status()).toBe(403);
  expect((await card.access("recipient", "cancel")).status()).toBe(403);
  await card.viewBoth("sent");
  await card.act("recipient", "request", "requested");
  expect((await card.access("recipient", "approve")).status()).toBe(403);
  await card.viewBoth("requested");
  await card.act("sender", "approve", "approved");
  expect((await card.access("recipient", "complete")).status()).toBe(403);
  await card.viewBoth("approved");
});

test("impide saltar o repetir pasos del canje", async ({ request }) => {
  const card = await createCard(request);
  expect((await card.access("sender", "approve")).status()).toBe(409);
  expect((await card.access("sender", "complete")).status()).toBe(409);
  await card.viewBoth("sent");
  await card.act("recipient", "request", "requested");
  expect((await card.access("recipient", "request")).status()).toBe(409);
  expect((await card.access("sender", "complete")).status()).toBe(409);
  await card.viewBoth("requested");
  await card.act("sender", "approve", "approved");
  expect((await card.access("sender", "approve")).status()).toBe(409);
  await card.viewBoth("approved");
});

for (const [role, action, status] of [
  ["recipient", "decline", "declined"],
  ["sender", "cancel", "cancelled"],
] as const) {
  test(`${action} cierra la tarjeta sin permitir un canje posterior`, async ({ request }) => {
    const card = await createCard(request);
    await card.act(role, action, status);
    expect((await card.access(role, action)).status()).toBe(409);
    expect((await card.access("recipient", "request")).status()).toBe(409);
    expect((await card.access("sender", "approve")).status()).toBe(409);
    expect((await card.access("sender", "complete")).status()).toBe(409);
    await card.viewBoth(status);
  });
}

for (const [role, action, status] of [
  ["recipient", "request", "requested"],
  ["sender", "approve", "approved"],
  ["sender", "complete", "redeemed"],
] as const) {
  test(`dos acciones ${action} simultáneas producen un único cambio`, async ({ request }) => {
    const card = await createCard(request);
    if (action !== "request") await card.act("recipient", "request", "requested");
    if (action === "complete") await card.act("sender", "approve", "approved");

    const responses = await Promise.all([card.access(role, action), card.access(role, action)]);
    const [winner, loser] = responses.sort((a, b) => a.status() - b.status());
    expect(loser.status()).toBe(409);
    await card.checkResult(winner, role, status);
    await card.viewBoth(status);
  });
}

test("rechazo y cancelación simultáneos conservan el cierre ganador", async ({ request }) => {
  const card = await createCard(request);
  const [decline, cancel] = await Promise.all([
    card.access("recipient", "decline"),
    card.access("sender", "cancel"),
  ]);
  if (decline.status() === 200) {
    expect(cancel.status()).toBe(409);
    await card.checkResult(decline, "recipient", "declined");
    await card.viewBoth("declined");
  } else {
    expect(decline.status()).toBe(409);
    await card.checkResult(cancel, "sender", "cancelled");
    await card.viewBoth("cancelled");
  }
});

test("acepta los cuatro límites inclusivos sin truncar los datos", async ({ request }) => {
  const card = await createCard(request, {
    module: "M01",
    sender: "A".repeat(60),
    recipient: "B".repeat(60),
    message: "C".repeat(500),
    plan: "D".repeat(1000),
  });
  await card.viewBoth("sent");
});

for (const [field, limit] of Object.entries({ sender: 60, recipient: 60, message: 500, plan: 1000 })) {
  test(`crear exige ${field} de 1 a ${limit} caracteres`, async ({ request }) => {
    for (const value of [undefined, "", "   ", 42, "x".repeat(limit + 1)]) {
      const response = await request.post(cardsUrl, { data: { ...cardData(), [field]: value } });
      expect(response.status(), `${field} = ${String(value).slice(0, 12)}`).toBe(400);
    }
  });
}

test("crear exige un módulo válido", async ({ request }) => {
  for (const moduleId of [undefined, "M99", 1]) {
    const response = await request.post(cardsUrl, { data: { ...cardData(), module: moduleId } });
    expect(response.status()).toBe(400);
  }
});

test("acceso distingue datos inválidos de un token válido desconocido", async ({ request }) => {
  const card = await createCard(request);
  const token = card.recipientToken;
  for (const data of [
    { action: "view" },
    { token: "?", action: "view" },
    { token: 42, action: "view" },
    { token },
    { token, action: "redeem" },
    { token, action: null },
  ]) {
    expect((await request.post(accessUrl, { data })).status()).toBe(400);
  }

  const unknownToken = randomBytes(32).toString("hex");
  expect(unknownToken).toMatch(tokenPattern);
  const response = await request.post(accessUrl, { data: { token: unknownToken, action: "view" } });
  expect(response.status()).toBe(404);
  await card.viewBoth("sent");
});

for (const url of [cardsUrl, accessUrl]) {
  test(`${url} rechaza JSON malformado y tipos de contenido incorrectos`, async ({ request }) => {
    const malformed = await request.post(url, {
      headers: { "Content-Type": "application/json" },
      data: "{",
    });
    expect(malformed.status()).toBe(400);
    const data = url === cardsUrl
      ? cardData()
      : { token: (await createCard(request)).recipientToken, action: "view" };
    const unsupported = await request.post(url, {
      headers: { "Content-Type": "text/plain" },
      data: JSON.stringify(data),
    });
    expect(unsupported.status()).toBe(415);
  });
}
