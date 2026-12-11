import { describe, expect, it } from "vitest";

import { assertModuleManifest } from "../types";

import { m03Manifest, m03RouteModes, m03RouteStops } from "./manifest";

describe("M03 — Una vuelta a la manzana", () => {
  it("conserva el módulo como planificado hasta que exista integración real", () => {
    expect(m03Manifest.id).toBe("M03");
    expect(m03Manifest.status).toBe("planned");
    expect(m03Manifest.scene).toBe("walk");
    expect(assertModuleManifest(m03Manifest)).toBe(m03Manifest);
  });

  it("define exactamente tres hitos de ruta con claves distintas", () => {
    expect(m03RouteStops).toHaveLength(3);
    expect(new Set(m03RouteStops.map((stop) => stop.id)).size).toBe(3);
    expect(m03RouteStops.every((stop) => stop.description.length > 0 && stop.cue.length > 0)).toBe(true);
  });

  it("ofrece una alternativa explícita sin geolocalización precisa", () => {
    expect(m03RouteModes.map((mode) => mode.id)).toEqual(["nearby", "memory", "remote"]);
    expect(m03Manifest.sceneContract.semanticStates).toContain("no-precise-location");
    expect(m03Manifest.sceneContract.semanticStates).toContain("remote-alternative");
    expect(m03Manifest.planner.remote).toMatch(/ubicación|descripciones generales/i);
    expect(m03Manifest.sceneContract.reducedMotionFallback).toMatch(/texto|sin animación/i);
  });

  it("mantiene completo el planner para preparar el momentito", () => {
    const planner = m03Manifest.planner;

    expect(planner.ingredients.length).toBeGreaterThan(0);
    expect(planner.materials.length).toBeGreaterThan(0);
    expect(planner.duration).toBeTruthy();
    expect(planner.preparation.length).toBeGreaterThanOrEqual(3);
    expect(planner.freeAlternative).toBeTruthy();
    expect(planner.economicAlternative).toBeTruthy();
    expect(planner.atHome).toBeTruthy();
    expect(planner.outdoors).toBeTruthy();
    expect(planner.remote).toBeTruthy();
    expect(planner.safety).toBeTruthy();
    expect(planner.consent).toBeTruthy();
  });

  it("declara criterios verificables y no solicita coordenadas", () => {
    expect(m03Manifest.acceptance.length).toBeGreaterThanOrEqual(5);
    expect(m03Manifest.copy.hint).toMatch(/ubicación precisa/i);
    expect(m03Manifest.planner.safety).toMatch(/no compartir ubicación (precisa|exacta)/i);
  });
});
