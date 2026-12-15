import { describe, expect, it } from "vitest";
import { experienceRegistry } from "./experiences";
import { giftPlan } from "./gift-plans";

describe("giftPlan", () => {
  it("ofrece un plan distinto para cada uno de los 24 módulos del catálogo", () => {
    const plans = experienceRegistry.map(({ id }) => giftPlan(id));
    expect(plans).toHaveLength(24);
    expect(new Set(plans).size).toBe(24);
  });

  it.each(experienceRegistry)("$id tiene una propuesta de hasta 600 caracteres", ({ id, copy }) => {
    const plan = giftPlan(id);
    expect(plan.trim()).not.toBe("");
    expect(plan).toBe(plan.trim());
    expect(plan.length).toBeLessThanOrEqual(600);
    expect(plan).not.toBe(copy.promise);
  });

  it("conserva las cantidades de los regalos con varias unidades", () => {
    expect(giftPlan("M01")).toMatch(/dos cafés/i);
    expect(giftPlan("M24")).toMatch(/doce encuentros/i);
  });

  it.each(["", "M00", "M25", "m01", "constructor", "__proto__"])(
    "deja vacío el plan para el identificador desconocido %j",
    (id) => expect(giftPlan(id)).toBe(""),
  );
});
