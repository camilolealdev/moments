import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

// Keep this contract/markup test independent from GSAP's browser ticker.
vi.mock("gsap", () => ({
  gsap: {
    context: () => ({ revert: () => undefined }),
    killTweensOf: () => undefined,
    set: () => undefined,
    timeline: () => ({ to: function to() { return this; } }),
  },
}));

import manifest from "./manifest";
import { getM07SemanticState, M07_PORTIONS, M07Experience } from "./M07Experience";

describe("M07 — La última porción es tuya", () => {
  it("expone un manifiesto planificado con planner y contrato completo", () => {
    expect(manifest.id).toBe("M07");
    expect(manifest.status).toBe("planned");
    expect(manifest.sceneContract.semanticStates).toEqual([
      "idle",
      "portion_selected",
      "allergy_review",
      "consent_given",
      "ready_to_share",
    ]);
    expect(manifest.planner.ingredients.length).toBeGreaterThan(0);
    expect(manifest.planner.materials.length).toBeGreaterThan(0);
    expect(manifest.planner.preparation.length).toBeGreaterThan(2);
    expect(manifest.planner.remote).toBeTruthy();
    expect(manifest.planner.safety).toContain("contaminación cruzada");
    expect(manifest.planner.consent).toContain("puede decir que no");
    expect(manifest.acceptance.length).toBeGreaterThanOrEqual(5);
  });

  it("modela estados semánticos antes y después del consentimiento", () => {
    expect(getM07SemanticState(null, "not-reviewed", false, false)).toBe("idle");
    expect(getM07SemanticState("whole", "not-reviewed", false, false)).toBe("portion_selected");
    expect(getM07SemanticState("half", "reported", false, false)).toBe("allergy_review");
    expect(getM07SemanticState("taste", "none-known", true, false)).toBe("consent_given");
    expect(getM07SemanticState("whole", "none-known", true, true)).toBe("ready_to_share");
  });

  it("renderiza la escena accesible, las opciones y el planner completo", () => {
    const markup = renderToStaticMarkup(createElement(M07Experience));

    expect(M07_PORTIONS).toHaveLength(3);
    expect(markup).toContain("La última porción es tuya");
    expect(markup).toContain("Elige la porción que quieres recibir");
    expect(markup).toContain("Haz explícitas las alergias o restricciones");
    expect(markup).toContain("Confirmo que la persona puede aceptar");
    expect(markup).toContain("Ingredientes");
    expect(markup).toContain("Materiales");
    expect(markup).toContain("Seguridad");
    expect(markup).toContain("No inventa horarios, precios, negocios ni disponibilidad");
    expect(markup).toContain("Estado de catálogo: planned");
  });
});
