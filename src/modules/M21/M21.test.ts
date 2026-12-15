import { describe, expect, it } from "vitest";

import {
  canPrepareM21,
  getM21Frame,
  getM21Scene,
  getM21SemanticState,
  M21_FRAMES,
  M21_PHRASES,
  M21_SCENES,
  m21Manifest,
  sanitizeM21Phrase,
} from "./manifest";

describe("M21 — Una foto que todavía no existe", () => {
  it("queda listo para la demo local con aceptación y estados semánticos", () => {
    expect(m21Manifest.status).toBe("ready");
    expect(m21Manifest.acceptance.join(" ")).toContain("demo local sin redención real");
    expect(m21Manifest.scene).toBe("custom");
    expect(m21Manifest.acceptance.length).toBeGreaterThanOrEqual(8);
    expect(m21Manifest.sceneContract.semanticStates).toContain("consent-revoked");
    expect(m21Manifest.sceneContract.semanticStates).toContain("reduced-motion");
    expect(m21Manifest.acceptance.join(" ")).toMatch(/sin abrir cámara|subir archivos|guardar imágenes/i);
  });

  it("ofrece escenas, encuadres y frases suficientes para construir la intención", () => {
    expect(M21_SCENES).toHaveLength(3);
    expect(M21_FRAMES).toHaveLength(3);
    expect(M21_PHRASES.length).toBeGreaterThanOrEqual(3);
    expect(getM21Scene("window-light").label).toMatch(/ventana/i);
    expect(getM21Frame("portrait").description).toMatch(/expresiones|compañía/i);
    expect(new Set(M21_FRAMES.map((frame) => `${frame.viewBox.width}x${frame.viewBox.height}`)).size).toBe(3);
  });

  it("sanitiza la frase propia y limita su longitud", () => {
    const raw = "  Aquí\u0000   estamos\npara   guardar esto " + "x".repeat(180);
    const clean = sanitizeM21Phrase(raw);
    expect(clean).not.toContain("\u0000");
    expect(clean).toMatch(/^Aquí estamos para guardar/);
    expect(sanitizeM21Phrase("x".repeat(139) + "🎄")).toBe("x".repeat(139));
    expect(clean.length).toBeLessThanOrEqual(140);
    expect(sanitizeM21Phrase("   ")).toBe("");
  });

  it("solo permite preparar el cierre cuando hay tres decisiones y consentimiento", () => {
    const base = { sceneId: "window-light" as const, frameId: "wide" as const, phrase: "Aquí estamos.", consent: true };
    expect(canPrepareM21({ ...base, sceneId: null })).toBe(false);
    expect(canPrepareM21({ ...base, frameId: null })).toBe(false);
    expect(canPrepareM21({ ...base, phrase: "   " })).toBe(false);
    expect(canPrepareM21({ ...base, consent: false })).toBe(false);
    expect(canPrepareM21(base)).toBe(true);
  });

  it("comunica el progreso, la revocación y el modo reduced-motion", () => {
    expect(getM21SemanticState({ sceneSelected: false, frameSelected: false, phraseSelected: false, consent: false, prepared: false })).toBe("idle");
    expect(getM21SemanticState({ sceneSelected: true, frameSelected: false, phraseSelected: false, consent: false, prepared: false })).toBe("scene-selected");
    expect(getM21SemanticState({ sceneSelected: true, frameSelected: true, phraseSelected: false, consent: false, prepared: false })).toBe("framing-selected");
    expect(getM21SemanticState({ sceneSelected: true, frameSelected: true, phraseSelected: true, consent: false, prepared: false })).toBe("consent-pending");
    expect(getM21SemanticState({ sceneSelected: true, frameSelected: true, phraseSelected: true, consent: true, prepared: false })).toBe("consent-given");
    expect(getM21SemanticState({ sceneSelected: true, frameSelected: true, phraseSelected: true, consent: false, consentRevoked: true, prepared: false })).toBe("consent-revoked");
    expect(getM21SemanticState({ sceneSelected: true, frameSelected: true, phraseSelected: true, consent: true, prepared: true })).toBe("prepared-local");
    expect(getM21SemanticState({ sceneSelected: true, frameSelected: true, phraseSelected: true, consent: false, prepared: false, reducedMotion: true })).toBe("reduced-motion");
  });

  it("incluye el planner completo y límites de privacidad", () => {
    const planner = m21Manifest.planner;
    expect(planner.ingredients.length).toBeGreaterThanOrEqual(4);
    expect(planner.materials.length).toBeGreaterThanOrEqual(4);
    expect(planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(planner.duration).toBeTruthy();
    expect(planner.freeAlternative).toBeTruthy();
    expect(planner.economicAlternative).toBeTruthy();
    expect(planner.atHome).toBeTruthy();
    expect(planner.outdoors).toBeTruthy();
    expect(planner.remote).toBeTruthy();
    expect(planner.safety).toMatch(/no fotografiar|seguridad/i);
    expect(planner.consent).toMatch(/retirar|consentimiento/i);
    expect(m21Manifest.interaction).toMatch(/cámara|guardar/i);
  });
});
