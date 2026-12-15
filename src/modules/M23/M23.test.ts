import { describe, expect, it } from "vitest";

import {
  canPrepareM23,
  getM23Recommendations,
  getM23SemanticState,
  M23_BUDGET_OPTIONS,
  M23_ENERGY_OPTIONS,
  M23_MODE_OPTIONS,
  M23_PLANS,
  M23_TIME_OPTIONS,
  m23Manifest,
} from "./manifest";

describe("M23 — Tú eliges el plan", () => {
  it("queda listo para la demo local con planner completo", () => {
    expect(m23Manifest.id).toBe("M23");
    expect(m23Manifest.status).toBe("ready");
    expect(m23Manifest.acceptance.join(" ")).toContain("demo local sin redención real");
    expect(m23Manifest.sceneContract.semanticStates).toContain("prepared-local");
    expect(m23Manifest.planner.ingredients.length).toBeGreaterThan(1);
    expect(m23Manifest.planner.materials.length).toBeGreaterThan(1);
    expect(m23Manifest.planner.preparation.length).toBeGreaterThan(2);
    expect(m23Manifest.planner.freeAlternative).toMatch(/sin gasto|gratis|disponible/i);
    expect(m23Manifest.planner.economicAlternative).toMatch(/pequeñ|gasto/i);
    expect(m23Manifest.planner.remote).toMatch(/distancia|canal/i);
  });

  it("ofrece las cuatro dimensiones de configuración sin datos abiertos", () => {
    expect(M23_TIME_OPTIONS).toEqual([15, 30, 60]);
    expect(M23_ENERGY_OPTIONS).toHaveLength(3);
    expect(M23_BUDGET_OPTIONS).toHaveLength(3);
    expect(M23_MODE_OPTIONS).toHaveLength(3);
    expect(M23_PLANS.length).toBeGreaterThanOrEqual(4);
    expect(M23_PLANS.every((plan) => plan.ingredients.length > 0 && plan.preparation.length > 1)).toBe(true);
  });

  it("calcula recomendaciones solo con las elecciones de la persona", () => {
    const quietRemote = getM23Recommendations({ time: 15, energy: "low", budget: "free", mode: "remote" });
    expect(quietRemote.map((plan) => plan.id)).toEqual(["quiet-start"]);

    const homePlan = getM23Recommendations({ time: 60, energy: "high", budget: "small", mode: "home" });
    expect(homePlan.map((plan) => plan.id)).toContain("shared-table");

    expect(getM23Recommendations({ time: null, energy: "high", budget: "flexible", mode: "home" })).toEqual([]);
  });

  it("exige elección completa y consentimiento antes de preparar", () => {
    const base = { time: 30 as const, energy: "low" as const, budget: "free" as const, mode: "home" as const, selectedPlanId: "slow-coffee" };
    expect(canPrepareM23({ ...base, consent: false })).toBe(false);
    expect(canPrepareM23({ ...base, consent: true, selectedPlanId: "unknown" })).toBe(false);
    expect(canPrepareM23({ ...base, consent: true, time: 15 })).toBe(false);
    expect(canPrepareM23({ ...base, consent: true, mode: "outdoors" })).toBe(false);
    expect(canPrepareM23({ ...base, consent: true })).toBe(true);
    expect(canPrepareM23({ ...base, selectedPlanId: null, consent: true })).toBe(false);
  });

  it("expone estados semánticos para ajustar, preparar y revocar", () => {
    expect(getM23SemanticState({ configuredCount: 0, selectedPlan: false, consent: false, prepared: false })).toBe("idle");
    expect(getM23SemanticState({ configuredCount: 2, selectedPlan: false, consent: false, prepared: false })).toBe("configuration-in-progress");
    expect(getM23SemanticState({ configuredCount: 4, selectedPlan: false, consent: false, prepared: false })).toBe("recommendations-ready");
    expect(getM23SemanticState({ configuredCount: 4, selectedPlan: true, consent: false, prepared: false })).toBe("consent-pending");
    expect(getM23SemanticState({ configuredCount: 4, selectedPlan: true, consent: true, prepared: true })).toBe("prepared-local");
    expect(getM23SemanticState({ configuredCount: 4, selectedPlan: true, consent: false, prepared: false, consentRevoked: true })).toBe("consent-revoked");
  });
});
