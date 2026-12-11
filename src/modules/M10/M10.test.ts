import { describe, expect, it } from "vitest";

import {
  canCompleteM10Step,
  getM10SemanticState,
  getNextM10Step,
  M10_CHECKLIST_STEPS,
  M10_MODE_COPY,
  M10_REST_BOUNDARIES,
  m10Manifest,
  type M10ChecklistId,
} from "./manifest";

describe("M10 — Oficina temporal al aire libre", () => {
  it("expone un manifest planificado con estados y criterios verificables", () => {
    expect(m10Manifest.id).toBe("M10");
    expect(m10Manifest.status).toBe("planned");
    expect(m10Manifest.scene).toBe("walk");
    expect(m10Manifest.sceneContract.semanticStates).toContain("reduced-motion");
    expect(m10Manifest.sceneContract.semanticStates).toContain("proposal-prepared-local-only");
    expect(m10Manifest.acceptance.length).toBeGreaterThanOrEqual(7);
  });

  it("mantiene cuatro pasos distintos y obliga al orden del checklist", () => {
    const stepIds = M10_CHECKLIST_STEPS.map((step) => step.id);
    const selected: M10ChecklistId[] = [];

    expect(M10_CHECKLIST_STEPS).toHaveLength(4);
    expect(new Set(stepIds).size).toBe(4);
    expect(getNextM10Step(selected)).toBe("clear-desk");
    expect(canCompleteM10Step(selected, "set-picnic")).toBe(false);
    expect(canCompleteM10Step(selected, "clear-desk")).toBe(true);
    expect(getNextM10Step(["clear-desk"])).toBe("set-picnic");
    expect(getNextM10Step(["clear-desk", "set-picnic", "choose-tools"])).toBe("set-boundary");
    expect(getNextM10Step(["clear-desk", "set-picnic", "choose-tools", "set-boundary"])).toBeNull();
  });

  it("ofrece casa, exterior y remoto sin inventar lugares o disponibilidad", () => {
    expect(Object.keys(M10_MODE_COPY)).toEqual(["home", "outdoors", "remote"]);
    expect(M10_MODE_COPY.outdoors.description).toMatch(/verifiquen directamente|permitido/i);
    expect(M10_MODE_COPY.remote.description).toMatch(/canal que ya usa|datos/i);
    expect(m10Manifest.planner.outdoors).toMatch(/lugar permitido|verificado directamente/i);
    expect(m10Manifest.planner.remote).toMatch(/ubicación precisa|datos/i);
  });

  it("modela límites de descanso y los estados de consentimiento", () => {
    expect(M10_REST_BOUNDARIES).toHaveLength(3);
    expect(M10_REST_BOUNDARIES.every((boundary) => boundary.description.length > 0)).toBe(true);
    expect(getM10SemanticState({ completedCount: 0, checklistCount: 4, restBoundarySelected: false, consent: false, prepared: false })).toBe("idle");
    expect(getM10SemanticState({ completedCount: 2, checklistCount: 4, restBoundarySelected: false, consent: false, prepared: false })).toBe("checklist-active");
    expect(getM10SemanticState({ completedCount: 4, checklistCount: 4, restBoundarySelected: false, consent: false, prepared: false })).toBe("picnic-ready");
    expect(getM10SemanticState({ completedCount: 4, checklistCount: 4, restBoundarySelected: true, consent: false, prepared: false })).toBe("consent-pending");
    expect(getM10SemanticState({ completedCount: 4, checklistCount: 4, restBoundarySelected: true, consent: true, prepared: false })).toBe("rest-boundary-selected");
    expect(getM10SemanticState({ completedCount: 4, checklistCount: 4, restBoundarySelected: true, consent: true, prepared: true })).toBe("proposal-prepared-local-only");
  });

  it("incluye el planner completo y límites de seguridad", () => {
    const planner = m10Manifest.planner;

    expect(planner.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(planner.duration).toBeTruthy();
    expect(planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(planner.freeAlternative).toBeTruthy();
    expect(planner.economicAlternative).toBeTruthy();
    expect(planner.atHome).toBeTruthy();
    expect(planner.outdoors).toBeTruthy();
    expect(planner.remote).toBeTruthy();
    expect(planner.safety).toMatch(/seguridad|clima|postura|cables/i);
    expect(planner.consent).toMatch(/acuerdan|pausar|decir que no/i);
    expect(m10Manifest.sceneContract.reducedMotionFallback).toMatch(/texto|controles|sin animación/i);
  });
});
