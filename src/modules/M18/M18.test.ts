import { describe, expect, it } from "vitest";

import {
  canCompleteM18Step,
  getM18SemanticState,
  getNextM18Step,
  M18_CHECKLIST_STEPS,
  M18_ERRANDS,
  M18_MODE_COPY,
  m18Manifest,
  type M18ChecklistId,
} from "./manifest";

describe("M18 — Cómplice de diligencias", () => {
  it("queda listo para la demo local con estados y criterios verificables", () => {
    expect(m18Manifest.id).toBe("M18");
    expect(m18Manifest.status).toBe("ready");
    expect(m18Manifest.acceptance.join(" ")).toContain("demo local sin redención real");
    expect(m18Manifest.scene).toBe("help");
    expect(m18Manifest.sceneContract.semanticStates).toContain("ready-local-only");
    expect(m18Manifest.sceneContract.semanticStates).toContain("reduced-motion");
    expect(m18Manifest.acceptance.length).toBeGreaterThanOrEqual(8);
  });

  it("permite escoger una diligencia y obliga al orden del checklist", () => {
    expect(M18_ERRANDS).toHaveLength(4);
    expect(new Set(M18_ERRANDS.map((errand) => errand.id)).size).toBe(4);
    expect(M18_CHECKLIST_STEPS).toHaveLength(4);

    const selected: M18ChecklistId[] = [];
    expect(canCompleteM18Step(["sketch-route"], "gather-essentials")).toBe(false);
    expect(getNextM18Step(selected)).toBe("name-errand");
    expect(canCompleteM18Step(selected, "gather-essentials")).toBe(false);
    expect(canCompleteM18Step(selected, "name-errand")).toBe(true);
    expect(getNextM18Step(["name-errand"])).toBe("gather-essentials");
    expect(getNextM18Step(["name-errand", "gather-essentials", "sketch-route"])).toBe("agree-check-in");
    expect(getNextM18Step(["name-errand", "gather-essentials", "sketch-route", "agree-check-in"])).toBeNull();
  });

  it("ofrece casa, exterior y remoto sin geolocalización precisa ni proveedores", () => {
    expect(Object.keys(M18_MODE_COPY)).toEqual(["home", "outdoors", "remote"]);
    expect(M18_MODE_COPY.outdoors.description).toMatch(/verifiquen directamente|seguridad/i);
    expect(M18_MODE_COPY.remote.description).toMatch(/ubicación precisa/i);
    expect(m18Manifest.planner.outdoors).toMatch(/recorrido conocido|verificado directamente/i);
    expect(m18Manifest.planner.remote).toMatch(/ubicación precisa/i);
    expect(m18Manifest.planner.safety).toMatch(/datos sensibles|geolocalización|ubicación/i);
  });

  it("modela el consentimiento explícito, revocable y los estados de la experiencia", () => {
    expect(getM18SemanticState({ selectedErrand: false, completedCount: 0, checklistCount: 4, modeSelected: false, consent: false, prepared: false })).toBe("idle");
    expect(getM18SemanticState({ selectedErrand: true, completedCount: 1, checklistCount: 4, modeSelected: false, consent: false, prepared: false })).toBe("errand-selected");
    expect(getM18SemanticState({ selectedErrand: true, completedCount: 4, checklistCount: 4, modeSelected: false, consent: false, prepared: false })).toBe("route-sketched");
    expect(getM18SemanticState({ selectedErrand: true, completedCount: 4, checklistCount: 4, modeSelected: true, consent: false, prepared: false })).toBe("mode-selected");
    expect(getM18SemanticState({ selectedErrand: true, completedCount: 4, checklistCount: 4, modeSelected: true, consent: true, prepared: false })).toBe("consent-given");
    expect(getM18SemanticState({ selectedErrand: true, completedCount: 4, checklistCount: 4, modeSelected: true, consent: true, prepared: true })).toBe("ready-local-only");
  });

  it("incluye el planner completo y mantiene la propuesta local-only", () => {
    const planner = m18Manifest.planner;
    expect(planner.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(planner.duration).toBeTruthy();
    expect(planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(planner.freeAlternative).toBeTruthy();
    expect(planner.economicAlternative).toBeTruthy();
    expect(planner.atHome).toBeTruthy();
    expect(planner.outdoors).toBeTruthy();
    expect(planner.remote).toBeTruthy();
    expect(planner.safety).toBeTruthy();
    expect(planner.consent).toMatch(/retirarse|retirado|consentimiento/i);
    expect(m18Manifest.interaction).toMatch(/checklist|consentimiento/i);
    expect(m18Manifest.sceneContract.reducedMotionFallback).toMatch(/texto|controles|sin animación/i);
  });
});
