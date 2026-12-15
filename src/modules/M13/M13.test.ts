import { describe, expect, it } from "vitest";
import {
  canRevealM13Prompt,
  formatM13Timer,
  getM13SemanticState,
  getNextM13Prompt,
  M13_CONVERSATION_PROMPTS,
  m13Manifest,
  normalizeM13Text,
} from "./manifest";

describe("M13 — Una llamada sin mirar la hora", () => {
  it("está listo para la demo local y cumple el contrato de la escena", () => {
    expect(m13Manifest.id).toBe("M13");
    expect(m13Manifest.status).toBe("ready");
    expect(m13Manifest.sceneContract.semanticStates).toContain("timer-running");
    expect(m13Manifest.sceneContract.semanticStates).toContain("reduced-motion");
    expect(m13Manifest.sceneContract.reducedMotionFallback).toMatch(/texto|controles/i);
    expect(m13Manifest.planner.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(m13Manifest.planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(m13Manifest.planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(m13Manifest.planner.remote).toBeTruthy();
    expect(m13Manifest.planner.safety).toMatch(/grabar|privacidad/i);
    expect(m13Manifest.planner.consent).toMatch(/decir que no/i);
    expect(m13Manifest.acceptance.length).toBeGreaterThanOrEqual(7);
  });

  it("revela las burbujas en orden y no permite saltar preguntas", () => {
    expect(M13_CONVERSATION_PROMPTS).toHaveLength(3);
    expect(getNextM13Prompt([])).toBe("arrival");
    expect(canRevealM13Prompt([], "small-win")).toBe(false);
    expect(canRevealM13Prompt([], "arrival")).toBe(true);
    expect(getNextM13Prompt(["arrival"])).toBe("small-win");
    expect(getNextM13Prompt(["arrival", "small-win"])).toBe("soft-close");
    expect(getNextM13Prompt(["arrival", "small-win", "soft-close"])).toBeNull();
  });

  it("normaliza entradas, formatea el temporizador y modela estados semánticos", () => {
    expect(normalizeM13Text("  Ana   <3  ", 40)).toBe("Ana 3");
    expect(normalizeM13Text("abcdefghij", 5)).toBe("abcde");
    expect(formatM13Timer(20 * 60)).toBe("20:00");
    expect(getM13SemanticState({ personalized: true, active: false, paused: true, revealedCount: 0, promptCount: 3, consent: false, prepared: false })).toBe("timer-paused");
    expect(formatM13Timer(61)).toBe("1:01");
    expect(formatM13Timer(-1)).toBe("0:00");
    expect(getM13SemanticState({ personalized: false, active: false, paused: false, revealedCount: 0, promptCount: 3, consent: false, prepared: false })).toBe("idle");
    expect(getM13SemanticState({ personalized: true, active: true, paused: false, revealedCount: 0, promptCount: 3, consent: false, prepared: false })).toBe("timer-running");
    expect(getM13SemanticState({ personalized: true, active: true, paused: false, revealedCount: 1, promptCount: 3, consent: false, prepared: false })).toBe("conversation-unfolding");
    expect(getM13SemanticState({ personalized: true, active: false, paused: true, revealedCount: 1, promptCount: 3, consent: false, prepared: false })).toBe("timer-paused");
    expect(getM13SemanticState({ personalized: true, active: false, paused: false, revealedCount: 3, promptCount: 3, consent: false, prepared: false })).toBe("consent-pending");
    expect(getM13SemanticState({ personalized: true, active: false, paused: false, revealedCount: 3, promptCount: 3, consent: true, prepared: true })).toBe("ready-local-only");
  });

  it("mantiene límites claros: no graba ni envía y el consentimiento es revocable", () => {
    expect(m13Manifest.acceptance.join(" ")).toMatch(/no graba/i);
    expect(m13Manifest.acceptance.join(" ")).toMatch(/no envía mensajes/i);
    expect(m13Manifest.planner.consent).toMatch(/pausar|cambiar/i);
    expect(m13Manifest.copy.promise).not.toMatch(/reserva|disponibilidad/i);
  });
});
