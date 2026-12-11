import { describe, expect, it } from "vitest";
import {
  canRevealM14Letter,
  getM14LetterMessage,
  getM14SemanticState,
  M14_DEFAULT_MESSAGE,
  M14_MAX_MESSAGE_LENGTH,
  M14_MAX_RECIPIENT_LENGTH,
  m14Manifest,
  normalizeM14Text,
} from "./manifest";

describe("M14 — Algo que nunca te dije", () => {
  it("expone un manifest planned con estados y criterios suficientes", () => {
    expect(m14Manifest.status).toBe("planned");
    expect(m14Manifest.scene).toBe("letter");
    expect(m14Manifest.sceneContract.semanticStates).toContain("opening");
    expect(m14Manifest.sceneContract.semanticStates).toContain("letter-revealed");
    expect(m14Manifest.sceneContract.semanticStates).toContain("reduced-motion");
    expect(m14Manifest.acceptance.length).toBeGreaterThanOrEqual(6);
  });

  it("requiere consentimiento para abrir y conserva una ruta local", () => {
    expect(canRevealM14Letter({ phase: "idle", consent: false, message: "Una nota" })).toBe(false);
    expect(canRevealM14Letter({ phase: "opening", consent: true, message: "Una nota" })).toBe(false);
    expect(canRevealM14Letter({ phase: "idle", consent: true, message: "Una nota" })).toBe(true);
    expect(m14Manifest.interaction).toMatch(/no envi|local/i);
    expect(m14Manifest.planner.consent).toMatch(/no obliga|opcional/i);
  });

  it("limpia caracteres de control y limita los borradores", () => {
    const raw = `  Para ti\u0000\r\nCon cariño  `;
    expect(normalizeM14Text(raw, 40)).toBe("Para ti\nCon cariño");
    expect(normalizeM14Text("a".repeat(200), M14_MAX_RECIPIENT_LENGTH)).toHaveLength(M14_MAX_RECIPIENT_LENGTH);
    expect(getM14LetterMessage("")).toBe(M14_DEFAULT_MESSAGE);
    expect(getM14LetterMessage("a".repeat(M14_MAX_MESSAGE_LENGTH + 40))).toHaveLength(M14_MAX_MESSAGE_LENGTH);
  });

  it("mantiene una máquina de estados semántica y la variante reduced-motion", () => {
    expect(getM14SemanticState({ phase: "idle", consent: false, reducedMotion: false, prepared: false, hasDraft: true })).toBe("consent-pending");
    expect(getM14SemanticState({ phase: "idle", consent: true, reducedMotion: false, prepared: false, hasDraft: true })).toBe("envelope-ready");
    expect(getM14SemanticState({ phase: "opening", consent: true, reducedMotion: false, prepared: false, hasDraft: true })).toBe("opening");
    expect(getM14SemanticState({ phase: "letter-revealed", consent: true, reducedMotion: true, prepared: false, hasDraft: true })).toBe("letter-revealed");
    expect(getM14SemanticState({ phase: "idle", consent: true, reducedMotion: true, prepared: false, hasDraft: true })).toBe("reduced-motion");
    expect(getM14SemanticState({ phase: "letter-revealed", consent: true, reducedMotion: false, prepared: true, hasDraft: true })).toBe("proposal-prepared-local-only");
  });

  it("incluye planner completo, privacidad y fallback accesible", () => {
    const planner = m14Manifest.planner;
    expect(planner.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(planner.freeAlternative).toBeTruthy();
    expect(planner.economicAlternative).toBeTruthy();
    expect(planner.atHome).toBeTruthy();
    expect(planner.outdoors).toBeTruthy();
    expect(planner.remote).toBeTruthy();
    expect(planner.safety).toMatch(/datos|angustia/i);
    expect(m14Manifest.sceneContract.reducedMotionFallback).toMatch(/texto|movimiento/i);
    expect(m14Manifest.acceptance.join(" ")).toMatch(/no.*envía|no.*envi|local/i);
  });
});
