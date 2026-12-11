import { describe, expect, it } from "vitest";
import {
  assignM17Step,
  canCloseM17Checklist,
  getM17SemanticState,
  getM17Task,
  m17Manifest,
  M17_TASKS,
  toggleM17Step,
} from "./manifest";

describe("M17 — Esa tarea que nadie quiere hacer", () => {
  it("expone un manifest planned con estados y criterios suficientes", () => {
    expect(m17Manifest.status).toBe("planned");
    expect(m17Manifest.scene).toBe("help");
    expect(m17Manifest.sceneContract.semanticStates).toContain("help-offered");
    expect(m17Manifest.sceneContract.semanticStates).toContain("completed");
    expect(m17Manifest.sceneContract.semanticStates).toContain("reduced-motion");
    expect(m17Manifest.acceptance.length).toBeGreaterThanOrEqual(7);
    expect(m17Manifest.interaction).toMatch(/local|consent/i);
  });

  it("permite elegir una tarea y repartir sus pasos a personas locales", () => {
    expect(M17_TASKS.length).toBeGreaterThanOrEqual(5);
    const task = getM17Task("dishes");
    expect(task).toBeTruthy();
    expect(task?.steps).toHaveLength(3);
    const assignments = assignM17Step({}, 0, "volunteer-a");
    expect(assignments[0]).toBe("volunteer-a");
    expect(assignM17Step(assignments, 1, "me")[1]).toBe("me");
  });

  it("mantiene el checklist cerrado hasta tener todos los pasos y consentimiento", () => {
    const task = getM17Task("tidy")!;
    let completed = toggleM17Step([], 0);
    completed = toggleM17Step(completed, 1);
    expect(canCloseM17Checklist({ task, completedSteps: completed, consent: true })).toBe(false);
    completed = toggleM17Step(completed, 2);
    expect(canCloseM17Checklist({ task, completedSteps: completed, consent: false })).toBe(false);
    expect(canCloseM17Checklist({ task, completedSteps: completed, consent: true })).toBe(true);
    expect(toggleM17Step(completed, 1)).toEqual([0, 2]);
  });

  it("distingue ayuda voluntaria, estado pendiente y reduced-motion", () => {
    expect(getM17SemanticState({ phase: "idle", taskSelected: false, helpMode: "individual", completedCount: 0, totalSteps: 0, consent: false, reducedMotion: false, closed: false })).toBe("idle");
    expect(getM17SemanticState({ phase: "task-selected", taskSelected: true, helpMode: "individual", completedCount: 0, totalSteps: 3, consent: false, reducedMotion: false, closed: false })).toBe("consent-pending");
    expect(getM17SemanticState({ phase: "help-offered", taskSelected: true, helpMode: "voluntary-help", completedCount: 0, totalSteps: 3, consent: true, reducedMotion: false, closed: false })).toBe("help-offered");
    expect(getM17SemanticState({ phase: "checklist-in-progress", taskSelected: true, helpMode: "individual", completedCount: 1, totalSteps: 3, consent: true, reducedMotion: true, closed: false })).toBe("reduced-motion");
    expect(getM17SemanticState({ phase: "completed", taskSelected: true, helpMode: "individual", completedCount: 3, totalSteps: 3, consent: true, reducedMotion: false, closed: true })).toBe("completed");
  });

  it("incluye planner completo y límites de seguridad, privacidad y consentimiento", () => {
    const planner = m17Manifest.planner;
    expect(planner.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(planner.freeAlternative).toBeTruthy();
    expect(planner.economicAlternative).toBeTruthy();
    expect(planner.atHome).toBeTruthy();
    expect(planner.outdoors).toBeTruthy();
    expect(planner.remote).toBeTruthy();
    expect(planner.safety).toMatch(/no mover|contraseñas|riesgo/i);
    expect(planner.consent).toMatch(/voluntaria|revoc|retir/i);
    expect(m17Manifest.acceptance.join(" ")).toMatch(/sin contactar|sincronizar|no.*env/i);
  });
});
