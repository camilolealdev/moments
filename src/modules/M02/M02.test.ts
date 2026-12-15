import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { assertModuleManifest } from "../types";
import { M02Experience, canRevealM02Coupon, m02PhaseLabels } from "./M02Experience";
import { m02Manifest } from "./manifest";

describe("M02 — Modo avión para tus hombros", () => {
  it("declara la experiencia lista para la demo local", () => {
    const manifest = assertModuleManifest(m02Manifest);

    expect(manifest.id).toBe("M02");
    expect(manifest.status).toBe("ready");
    expect(manifest.scene).toBe("rest");
    expect(manifest.sceneContract.semanticStates).toEqual([
      "idle",
      "blanket-ready",
      "breathing",
      "inhaling",
      "exhaling",
      "breathing-complete",
      "coupon-revealed",
    ]);
  });

  it("expone un planner completo y criterios verificables", () => {
    expect(m02Manifest.planner.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(m02Manifest.planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(m02Manifest.planner.preparation.length).toBeGreaterThanOrEqual(3);
    expect(m02Manifest.planner.remote).toBeTruthy();
    expect(m02Manifest.planner.safety).toMatch(/Detenerse/);
    expect(m02Manifest.planner.consent).toMatch(/voluntaria/);
    expect(m02Manifest.acceptance.length).toBeGreaterThanOrEqual(6);
  });

  it("solo permite revelar el cupón después de la pausa", () => {
    expect(canRevealM02Coupon("idle")).toBe(false);
    expect(canRevealM02Coupon("inhaling")).toBe(false);
    expect(canRevealM02Coupon("exhaling")).toBe(false);
    expect(canRevealM02Coupon("breathing-complete")).toBe(true);
    expect(canRevealM02Coupon("coupon-revealed")).toBe(true);
  });

  it("renderiza una ruta textual accesible para la experiencia", () => {
    const markup = renderToStaticMarkup(createElement(M02Experience));

    expect(markup).toContain("Guía textual de respiración");
    expect(markup).toContain("Inhala");
    expect(markup).toContain("Exhala");
    expect(markup).toContain("4 s");
    expect(markup).toContain("6 s");
    expect(markup).toContain("desmarca la casilla para parar");
    expect(markup).toContain("Simulación local");
    expect(markup).not.toMatch(/backend|Estado de integración/i);
    expect(markup).toContain("Redención local simulada");
    expect(markup).toContain("aria-live=\"polite\"");
  });

  it("mantiene etiquetas semánticas para todos los estados", () => {
    expect(m02Manifest.sceneContract.semanticStates.every((state) => state in m02PhaseLabels)).toBe(true);
    expect(Object.keys(m02PhaseLabels)).toContain("breathing");
    expect(m02PhaseLabels["inhaling"]).toContain("4 segundos");
    expect(m02PhaseLabels["exhaling"]).toContain("6 segundos");
  });
});
