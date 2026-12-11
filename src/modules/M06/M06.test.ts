import { describe, expect, it } from "vitest";
import {
  getM06InteractionState,
  getM06ShareMessage,
  getM06Snack,
  m06Manifest,
  m06Options,
  type M06Selection,
} from "./manifest";

const defaultSelection: M06Selection = {
  base: "tostada",
  combination: "banano-canela",
  finish: "avena",
};

describe("M06 — Un antojito sin motivo", () => {
  it("exposes a planned manifest with a complete, consent-aware planner", () => {
    expect(m06Manifest.id).toBe("M06");
    expect(m06Manifest.status).toBe("planned");
    expect(m06Manifest.planner.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(m06Manifest.planner.materials.length).toBeGreaterThanOrEqual(2);
    expect(m06Manifest.planner.preparation.length).toBeGreaterThanOrEqual(3);
    expect(m06Manifest.planner.remote).toBeTruthy();
    expect(m06Manifest.planner.safety).toMatch(/alergias/i);
    expect(m06Manifest.planner.consent).toMatch(/no/i);
    expect(m06Manifest.acceptance).toHaveLength(5);
  });

  it("keeps option identifiers unique and builds substitutions into the proposal", () => {
    const ids = [
      ...m06Options.bases.map((option) => option.id),
      ...m06Options.combinations.map((option) => option.id),
      ...m06Options.finishes.map((option) => option.id),
    ];
    expect(new Set(ids).size).toBe(ids.length);

    const substituted = getM06Snack({ base: "arepita", combination: "yogur-fruta", finish: "cocoa" });
    expect(substituted.sentence).toContain("Arepita");
    expect(substituted.sentence).toContain("yogur + fruta");
    expect(substituted.sentence).toContain("cocoa sin azúcar");
  });

  it("communicates the semantic interaction states without pretending to contact anyone", () => {
    expect(getM06InteractionState({ isCustomized: false, consent: false, shared: false })).toBe("proposed");
    expect(getM06InteractionState({ isCustomized: true, consent: false, shared: false })).toBe("customizing");
    expect(getM06InteractionState({ isCustomized: true, consent: true, shared: false })).toBe("ready-to-share");
    expect(getM06InteractionState({ isCustomized: true, consent: true, shared: true })).toBe("shared");

    const message = getM06ShareMessage(getM06Snack(defaultSelection).sentence);
    expect(message).toMatch(/porción/i);
    expect(message).toMatch(/sin presión/i);
    expect(message).not.toMatch(/reserva|compra|disponibilidad|contact/i);
  });
});
