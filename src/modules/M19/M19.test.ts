import { describe, expect, it } from "vitest";
import {
  canBeginM19,
  canCompleteM19,
  getM19SemanticState,
  getM19Skill,
  M19_SKILLS,
  m19Manifest,
  toggleM19Step,
} from "./manifest";

describe("M19 — Te enseño mi pequeño superpoder", () => {
  it("queda listo para la demo local con una escena y aceptación completas", () => {
    expect(m19Manifest.status).toBe("ready");
    expect(m19Manifest.acceptance.join(" ")).toContain("demo local sin redención real");
    expect(m19Manifest.scene).toBe("custom");
    expect(m19Manifest.sceneContract.semanticStates).toContain("consent-revoked");
    expect(m19Manifest.sceneContract.semanticStates).toContain("reduced-motion");
    expect(m19Manifest.acceptance.length).toBeGreaterThanOrEqual(7);
  });

  it("ofrece habilidades con tres pasos y materiales locales", () => {
    expect(M19_SKILLS.length).toBeGreaterThanOrEqual(3);
    for (const skill of M19_SKILLS) {
      expect(skill.steps).toHaveLength(3);
      expect(skill.materials.length).toBeGreaterThanOrEqual(1);
      expect(skill.safety).toBeTruthy();
    }
    expect(getM19Skill("paper-star")?.title).toMatch(/estrella/i);
    expect(getM19Skill("unknown")).toBeUndefined();
  });

  it("exige selección, rol, pasos revelados y consentimiento para comenzar", () => {
    const skill = getM19Skill("three-line-drawing");
    expect(canBeginM19({ skill, role: "teach", consent: false, phase: "steps-revealed" })).toBe(false);
    expect(canBeginM19({ skill, role: "teach", consent: true, phase: "role-selected" })).toBe(false);
    expect(canBeginM19({ skill, role: "teach", consent: true, phase: "steps-revealed" })).toBe(true);
  });

  it("mantiene el progreso de pasos ordenado y cierra solo al completarlos", () => {
    const skill = getM19Skill("paper-star");
    expect(toggleM19Step([], -1)).toEqual([]);
    expect(canCompleteM19({ skill, completedSteps: [0, 0, 2], consent: true, phase: "practicing" })).toBe(false);
    expect(toggleM19Step([], 1)).toEqual([1]);
    expect(toggleM19Step([1, 2], 1)).toEqual([2]);
    expect(canCompleteM19({ skill, completedSteps: [0, 1], consent: true, phase: "practicing" })).toBe(false);
    expect(canCompleteM19({ skill, completedSteps: [2, 0, 1], consent: true, phase: "practicing" })).toBe(true);
    expect(canCompleteM19({ skill, completedSteps: [0, 1, 2], consent: false, phase: "practicing" })).toBe(false);
  });

  it("comunica estados semánticos, revocación y reduced-motion", () => {
    expect(getM19SemanticState({ phase: "idle", skillSelected: false, roleSelected: false, consent: false, completedSteps: 0, totalSteps: 3, reducedMotion: false })).toBe("idle");
    expect(getM19SemanticState({ phase: "role-selected", skillSelected: true, roleSelected: true, consent: false, completedSteps: 0, totalSteps: 3, reducedMotion: false })).toBe("consent-pending");
    expect(getM19SemanticState({ phase: "steps-revealed", skillSelected: true, roleSelected: true, consent: true, completedSteps: 0, totalSteps: 3, reducedMotion: false })).toBe("consent-given");
    expect(getM19SemanticState({ phase: "practicing", skillSelected: true, roleSelected: true, consent: false, completedSteps: 1, totalSteps: 3, reducedMotion: false })).toBe("consent-revoked");
    expect(getM19SemanticState({ phase: "steps-revealed", skillSelected: true, roleSelected: true, consent: false, completedSteps: 0, totalSteps: 3, reducedMotion: true })).toBe("reduced-motion");
  });

  it("incluye planner, alternativas y límites de privacidad", () => {
    const planner = m19Manifest.planner;
    expect(planner.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(planner.freeAlternative).toBeTruthy();
    expect(planner.economicAlternative).toBeTruthy();
    expect(planner.atHome).toBeTruthy();
    expect(planner.outdoors).toBeTruthy();
    expect(planner.remote).toBeTruthy();
    expect(planner.safety).toMatch(/fuego|herramientas|seguridad/i);
    expect(planner.consent).toMatch(/revocable|cambia de idea/i);
    expect(m19Manifest.acceptance.join(" ")).toMatch(/no.*crean cuentas|no.*graba|no.*envía/i);
  });
});
