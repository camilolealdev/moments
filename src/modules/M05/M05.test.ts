import { describe, expect, it } from "vitest";
import {
  canChooseIngredient,
  getM05SemanticState,
  getNextIngredient,
  M05_INGREDIENT_STEPS,
  M05_MODE_COPY,
  m05Manifest,
} from "./manifest";

describe("M05 — Desayuno en cámara lenta", () => {
  it("mantiene el módulo planificado hasta que exista integración real", () => {
    expect(m05Manifest.id).toBe("M05");
    expect(m05Manifest.status).toBe("planned");
    expect(m05Manifest.sceneContract.semanticStates).toContain("table-complete");
    expect(m05Manifest.acceptance.length).toBeGreaterThanOrEqual(3);
  });

  it("expone un planner completo sin datos externos inventados", () => {
    expect(m05Manifest.planner.ingredients.length).toBeGreaterThanOrEqual(4);
    expect(m05Manifest.planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(m05Manifest.planner.preparation.length).toBeGreaterThanOrEqual(3);
    expect(m05Manifest.planner.freeAlternative).toContain("casa");
    expect(m05Manifest.planner.economicAlternative).toBeTruthy();
    expect(m05Manifest.planner.atHome).toBeTruthy();
    expect(m05Manifest.planner.outdoors).toContain("verifiquen");
    expect(m05Manifest.planner.remote).toBeTruthy();
    expect(m05Manifest.planner.safety).toContain("alergias");
    expect(m05Manifest.planner.consent).toContain("pueden");
    expect(Object.keys(M05_MODE_COPY)).toEqual(["home", "outdoors", "remote"]);
  });

  it("desbloquea la mesa estrictamente en orden", () => {
    const [base, fruit, drink, detail] = M05_INGREDIENT_STEPS.map((step) => step.id);

    expect(getNextIngredient([])).toBe(base);
    expect(canChooseIngredient([], base)).toBe(true);
    expect(canChooseIngredient([], fruit)).toBe(false);
    expect(getM05SemanticState([])).toBe("idle");

    expect(getNextIngredient([base])).toBe(fruit);
    expect(canChooseIngredient([base], fruit)).toBe(true);
    expect(canChooseIngredient([base], drink)).toBe(false);
    expect(getM05SemanticState([base])).toBe("building");

    expect(getNextIngredient([base, fruit, drink])).toBe(detail);
    expect(canChooseIngredient([base, fruit, drink], detail)).toBe(true);
    expect(getNextIngredient([base, fruit, drink, detail])).toBeNull();
    expect(getM05SemanticState([base, fruit, drink, detail])).toBe("table-complete");
  });
});
