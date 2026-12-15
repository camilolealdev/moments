import { describe, expect, it } from "vitest";

import {
  canCloseM20,
  canCompleteM20Step,
  getM20SemanticState,
  getM20Task,
  M20_MODE_COPY,
  M20_TASKS,
  M20_TIME_LIMITS,
  m20Manifest,
  toggleM20Step,
} from "./manifest";

describe("M20 — Un par de manos extra", () => {
  it("queda listo para la demo local con una aceptación verificable", () => {
    expect(m20Manifest.id).toBe("M20");
    expect(m20Manifest.status).toBe("ready");
    expect(m20Manifest.acceptance.join(" ")).toContain("demo local sin redención real");
    expect(m20Manifest.scene).toBe("help");
    expect(m20Manifest.sceneContract.semanticStates).toContain("consent-pending");
    expect(m20Manifest.sceneContract.semanticStates).toContain("reduced-motion");
    expect(m20Manifest.acceptance.length).toBeGreaterThanOrEqual(8);
  });

  it("ofrece necesidades concretas, límites y modos sin imponer disponibilidad", () => {
    expect(M20_TASKS).toHaveLength(4);
    expect(new Set(M20_TASKS.map((task) => task.id)).size).toBe(4);
    expect(M20_TIME_LIMITS).toEqual([15, 30, 60]);
    expect(M20_MODE_COPY.individual.description).toMatch(/nadie tiene que estar disponible/i);
    expect(M20_MODE_COPY.accompanied.description).toMatch(/no contacta/i);
    expect(getM20Task("tidy")?.steps).toHaveLength(3);
  });

  it("protege el checklist con consentimiento y permite revocar pasos", () => {
    expect(canCompleteM20Step([], 0, 3, false)).toBe(false);
    expect(canCompleteM20Step([], 0, 3, true)).toBe(true);
    expect(canCompleteM20Step([0], 0, 3, true)).toBe(false);
    expect(canCompleteM20Step([], 0.5, 3, true)).toBe(false);
    expect(toggleM20Step([], 0.5, 3)).toEqual([]);
    expect(toggleM20Step([], 1, 3)).toEqual([1]);
    expect(toggleM20Step([0, 1], 1, 3)).toEqual([0]);
    expect(toggleM20Step([0], 8, 3)).toEqual([0]);
  });

  it("modela estados semánticos, cierre y agradecimiento local", () => {
    expect(getM20SemanticState({ taskSelected: false, modeSelected: false, completedCount: 0, totalSteps: 3, consent: false, closed: false, reducedMotion: false })).toBe("idle");
    expect(getM20SemanticState({ taskSelected: true, modeSelected: true, completedCount: 0, totalSteps: 3, consent: false, closed: false, reducedMotion: false })).toBe("consent-pending");
    expect(getM20SemanticState({ taskSelected: true, modeSelected: true, completedCount: 3, totalSteps: 3, consent: true, closed: false, reducedMotion: false })).toBe("ready-to-close");
    expect(getM20SemanticState({ taskSelected: true, modeSelected: true, completedCount: 3, totalSteps: 3, consent: true, closed: true, reducedMotion: false })).toBe("completed");
    expect(canCloseM20({ task: getM20Task("tidy"), completedCount: 3, mode: "accompanied", timeLimit: 30, consent: true })).toBe(true);
    expect(canCloseM20({ task: getM20Task("tidy"), completedCount: 2, mode: "accompanied", timeLimit: 30, consent: true })).toBe(false);
  });

  it("incluye el planner completo y límites de seguridad", () => {
    const planner = m20Manifest.planner;
    expect(planner.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(planner.duration).toMatch(/15|30|60/);
    expect(planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(planner.freeAlternative).toBeTruthy();
    expect(planner.economicAlternative).toBeTruthy();
    expect(planner.atHome).toBeTruthy();
    expect(planner.outdoors).toBeTruthy();
    expect(planner.remote).toMatch(/no se comparte|no sincroniza/i);
    expect(planner.safety).toMatch(/parar|riesgo|pesados/i);
    expect(planner.consent).toMatch(/revocable|retirarse|voluntaria/i);
    expect(m20Manifest.sceneContract.reducedMotionFallback).toMatch(/texto|controles|estática/i);
  });
});
