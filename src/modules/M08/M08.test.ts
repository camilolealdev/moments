import { describe, expect, it } from "vitest";
import {
  M08_RECIPE_OPTIONS,
  canAssembleM08Ingredient,
  getM08Recipe,
  getM08SemanticState,
  getNextM08Ingredient,
  m08Manifest,
  type M08IngredientId,
} from "./manifest";

describe("M08 — Mi cocina, tu plato favorito", () => {
  it("expone un manifest planned con estados y criterios suficientes", () => {
    expect(m08Manifest.status).toBe("planned");
    expect(m08Manifest.sceneContract.semanticStates).toContain("assembled");
    expect(m08Manifest.sceneContract.semanticStates).toContain("reduced-motion");
    expect(m08Manifest.acceptance.length).toBeGreaterThanOrEqual(5);
  });

  it("ofrece recetas sencillas sin prometer inventario", () => {
    expect(M08_RECIPE_OPTIONS).toHaveLength(3);
    expect(M08_RECIPE_OPTIONS.every((recipe) => recipe.ingredients.length === 3)).toBe(true);
    expect(m08Manifest.planner.ingredients.some((item) => /disponible/i.test(item))).toBe(true);
    expect(m08Manifest.planner.economicAlternative).toMatch(/despensa|comprar/i);
  });

  it("ensambla los ingredientes en orden y bloquea saltos", () => {
    const recipe = getM08Recipe("arepa-cremosa");
    const selected: M08IngredientId[] = [];

    expect(getNextM08Ingredient(recipe, selected)).toBe("base");
    expect(canAssembleM08Ingredient(recipe, selected, "main")).toBe(false);
    expect(canAssembleM08Ingredient(recipe, selected, "base")).toBe(true);
    expect(getNextM08Ingredient(recipe, ["base"])).toBe("main");
    expect(getNextM08Ingredient(recipe, ["base", "main"])).toBe("finish");
    expect(getNextM08Ingredient(recipe, ["base", "main", "finish"])).toBeNull();
  });

  it("mantiene una máquina de estados semántica y consentimiento explícito", () => {
    expect(getM08SemanticState({ recipeSelected: false, assembledCount: 0, ingredientCount: 0, consent: false, prepared: false })).toBe("idle");
    expect(getM08SemanticState({ recipeSelected: true, assembledCount: 0, ingredientCount: 3, consent: false, prepared: false })).toBe("recipe-selected");
    expect(getM08SemanticState({ recipeSelected: true, assembledCount: 1, ingredientCount: 3, consent: false, prepared: false })).toBe("assembling");
    expect(getM08SemanticState({ recipeSelected: true, assembledCount: 3, ingredientCount: 3, consent: false, prepared: false })).toBe("consent-pending");
    expect(getM08SemanticState({ recipeSelected: true, assembledCount: 3, ingredientCount: 3, consent: true, prepared: false })).toBe("assembled");
    expect(getM08SemanticState({ recipeSelected: true, assembledCount: 3, ingredientCount: 3, consent: true, prepared: true })).toBe("proposal-prepared-local-only");
  });

  it("incluye planner completo y límites de seguridad", () => {
    expect(m08Manifest.planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(m08Manifest.planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(m08Manifest.planner.remote).toBeTruthy();
    expect(m08Manifest.planner.safety).toMatch(/alergias|intolerancias/i);
    expect(m08Manifest.planner.consent).toMatch(/no|obliga/i);
    expect(m08Manifest.sceneContract.reducedMotionFallback).toMatch(/texto|controles/i);
  });
});
