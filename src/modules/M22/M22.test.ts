import { describe, expect, it } from "vitest";
import {
  canPrepareM22,
  canSetM22Reminder,
  getM22Seed,
  getM22SemanticState,
  M22_CARE_STEPS,
  M22_SEEDS,
  M22_STAGES,
  m22Manifest,
  toggleM22CareStep,
} from "./manifest";

describe("M22 — Planta algo para mañana", () => {
  it("queda listo para la demo local y evita prometer resultados", () => {
    expect(m22Manifest.id).toBe("M22");
    expect(m22Manifest.status).toBe("ready");
    expect(m22Manifest.acceptance.join(" ")).toContain("demo local sin redención real");
    expect(m22Manifest.scene).toBe("custom");
    expect(m22Manifest.sceneContract.semanticStates).toContain("reduced-motion");
    expect(m22Manifest.sceneContract.semanticStates).toContain("reminder-set");
    expect(m22Manifest.acceptance.length).toBeGreaterThanOrEqual(7);
    expect(`${m22Manifest.copy.promise} ${m22Manifest.planner.safety}`).toMatch(/sin exigir|no.*promete|no.*prometer/i);
  });

  it("ofrece opciones conocidas o simbólicas y cuatro etapas", () => {
    expect(M22_SEEDS).toHaveLength(3);
    expect(M22_STAGES).toHaveLength(4);
    expect(getM22Seed("paper-wish")?.label).toMatch(/papel/i);
    expect(getM22Seed("unknown")).toBeUndefined();
    expect(M22_SEEDS.map((seed) => seed.description).join(" ")).not.toMatch(/venenosa|tóxica/i);
  });

  it("mantiene el checklist ordenado y protege el recordatorio con consentimiento", () => {
    const seed = getM22Seed("known-herb");
    expect(M22_CARE_STEPS).toHaveLength(4);
    expect(canPrepareM22({ seed, completedSteps: [0, 0, 2, 3], consent: true })).toBe(false);
    expect(toggleM22CareStep([], 1)).toEqual([1]);
    expect(toggleM22CareStep([0, 1], 0)).toEqual([1]);
    expect(toggleM22CareStep([0], 99)).toEqual([0]);
    expect(canPrepareM22({ seed, completedSteps: [0, 1, 2], consent: true })).toBe(false);
    expect(canSetM22Reminder({ seed, completedSteps: [0, 1, 2, 3], consent: false })).toBe(false);
    expect(canSetM22Reminder({ seed, completedSteps: [0, 1, 2, 3], consent: true })).toBe(true);
  });

  it("comunica estados semánticos, revocación y reduced-motion", () => {
    const base = { completedSteps: 0, totalSteps: 4, consent: false, reminderPrepared: false, reducedMotion: false };
    expect(getM22SemanticState({ ...base, phase: "idle", seedSelected: false })).toBe("idle");
    expect(getM22SemanticState({ ...base, phase: "seed-selected", seedSelected: true })).toBe("seed-selected");
    expect(getM22SemanticState({ ...base, phase: "care-plan", seedSelected: true, completedSteps: 2 })).toBe("care-plan");
    expect(getM22SemanticState({ ...base, phase: "consent-pending", seedSelected: true, completedSteps: 4 })).toBe("consent-pending");
    expect(getM22SemanticState({ ...base, phase: "ready", seedSelected: true, completedSteps: 4, consent: true, reducedMotion: true })).toBe("reduced-motion");
    expect(getM22SemanticState({ ...base, phase: "reminder-set", seedSelected: true, completedSteps: 4, consent: true, reminderPrepared: true })).toBe("reminder-set");
    expect(getM22SemanticState({ ...base, phase: "revoked", seedSelected: true })).toBe("revoked");
  });

  it("incluye planner completo y límites de seguridad local", () => {
    const planner = m22Manifest.planner;
    expect(planner.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(planner.duration).toMatch(/10|20/);
    expect(planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(planner.freeAlternative).toBeTruthy();
    expect(planner.economicAlternative).toBeTruthy();
    expect(planner.atHome).toBeTruthy();
    expect(planner.outdoors).toBeTruthy();
    expect(planner.remote).toMatch(/no graba|no.*envía|no.*notifica/i);
    expect(planner.safety).toMatch(/identific|alerg|mascotas/i);
    expect(planner.consent).toMatch(/revocable|pausa|decide/i);
  });
});
