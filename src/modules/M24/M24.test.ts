import { describe, expect, it } from "vitest";

import {
  canPrepareM24,
  getM24Moment,
  getM24Promise,
  getM24SemanticState,
  M24_MODE_COPY,
  M24_MONTHS,
  M24_MOMENTS,
  m24Manifest,
  sanitizeM24Promise,
  toggleM24Month,
} from "./manifest";

describe("M24 — No dejemos pasar otro año", () => {
  it("queda listo para la demo local con doce unidades y estados verificables", () => {
    expect(m24Manifest.id).toBe("M24");
    expect(m24Manifest.status).toBe("ready");
    expect(m24Manifest.acceptance.join(" ")).toContain("demo local sin redención real");
    expect(m24Manifest.redemptionUnits).toBe(12);
    expect(m24Manifest.scene).toBe("custom");
    expect(m24Manifest.sceneContract.semanticStates).toContain("consent-pending");
    expect(m24Manifest.sceneContract.semanticStates).toContain("prepared-local");
    expect(m24Manifest.acceptance.length).toBeGreaterThanOrEqual(8);
  });

  it("ofrece doce meses distintos, cada uno con una promesa y tres pasos", () => {
    expect(M24_MONTHS).toHaveLength(12);
    expect(M24_MOMENTS).toHaveLength(12);
    expect(new Set(M24_MOMENTS.map((moment) => moment.id)).size).toBe(12);
    expect(M24_MOMENTS.every((moment) => moment.steps.length === 3)).toBe(true);
    expect(getM24Moment(7).name).toBe("Julio");
    expect(getM24Moment(7).promise).toBeTruthy();
  });

  it("permite seleccionar uno o varios meses sin alterar el orden", () => {
    expect(toggleM24Month([], 4)).toEqual([4]);
    expect(toggleM24Month([9, 2], 4)).toEqual([2, 4, 9]);
    expect(toggleM24Month([2, 4, 9], 4)).toEqual([2, 9]);
  });

  it("sanitiza y limita las promesas adaptadas", () => {
    expect(sanitizeM24Promise("  Una\n tarde\u0000 sin prisa  ")).toBe("Una tarde sin prisa");
    expect(sanitizeM24Promise("x".repeat(220))).toHaveLength(180);
    expect(sanitizeM24Promise("x".repeat(179) + "🎄")).toBe("x".repeat(179));
    expect(getM24Promise(1, { 1: "   " })).toBe("");
    expect(getM24Promise(1, {})).toBe(M24_MOMENTS[0].promise);
    expect(getM24Promise(1, { 1: "  Una versión propia  " })).toBe("Una versión propia");
  });

  it("exige revisión y consentimiento para preparar el plan local", () => {
    expect(canPrepareM24({ selectedMonthIds: [1], customPromises: { 1: " " }, reviewed: true, consent: true })).toBe(false);
    expect(canPrepareM24({ selectedMonthIds: [], customPromises: {}, reviewed: true, consent: true })).toBe(false);
    expect(canPrepareM24({ selectedMonthIds: [1, 12], customPromises: {}, reviewed: false, consent: true })).toBe(false);
    expect(canPrepareM24({ selectedMonthIds: [1, 12], customPromises: {}, reviewed: true, consent: false })).toBe(false);
    expect(canPrepareM24({ selectedMonthIds: [1, 12], customPromises: {}, reviewed: true, consent: true })).toBe(true);
    expect(getM24SemanticState({ selectedCount: 0, reviewed: false, consent: false, prepared: false })).toBe("idle");
    expect(getM24SemanticState({ selectedCount: 1, reviewed: false, consent: false, prepared: false })).toBe("months-selected");
    expect(getM24SemanticState({ selectedCount: 1, reviewed: true, consent: false, prepared: false })).toBe("consent-pending");
    expect(getM24SemanticState({ selectedCount: 1, reviewed: true, consent: true, prepared: false })).toBe("ready-to-prepare");
    expect(getM24SemanticState({ selectedCount: 1, reviewed: true, consent: true, prepared: true })).toBe("prepared-local");
  });

  it("mantiene alternativas y límites para casa, exterior y remoto", () => {
    const planner = m24Manifest.planner;
    expect(planner.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(planner.duration).toMatch(/10|20/);
    expect(planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(planner.freeAlternative).toBeTruthy();
    expect(planner.economicAlternative).toBeTruthy();
    expect(planner.atHome).toBeTruthy();
    expect(planner.outdoors).toMatch(/clima|tránsito|accesibilidad/i);
    expect(planner.remote).toMatch(/no se crean|no envía/i);
    expect(planner.safety).toMatch(/parar|riesgo|presión/i);
    expect(planner.consent).toMatch(/revocable|retira/i);
    expect(M24_MODE_COPY.remote.description).toMatch(/no envía/i);
    expect(m24Manifest.sceneContract.reducedMotionFallback).toMatch(/texto|controles|animación/i);
  });
});
