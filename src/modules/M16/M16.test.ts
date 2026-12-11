import { describe, expect, it } from "vitest";
import {
  canPrepareM16,
  getM16Mode,
  getM16Phrase,
  getM16SemanticState,
  M16_MODES,
  M16_PHRASES,
  m16Manifest,
} from "./manifest";

describe("M16 — Hoy no tienes que hacerte el fuerte", () => {
  it("expone un manifest planned con estados y aceptación suficiente", () => {
    expect(m16Manifest.status).toBe("planned");
    expect(m16Manifest.scene).toBe("hug");
    expect(m16Manifest.sceneContract.semanticStates).toContain("reduced-motion");
    expect(m16Manifest.sceneContract.semanticStates).toContain("revoked");
    expect(m16Manifest.acceptance.length).toBeGreaterThanOrEqual(6);
    expect(m16Manifest.interaction).toMatch(/sin.*diagnóstico|sin.*API/i);
  });

  it("ofrece escuchar, silencio y frase local sin recursos externos", () => {
    expect(M16_MODES.map((mode) => mode.id)).toEqual(["listen", "silence", "phrase"]);
    expect(getM16Mode("silence")?.label).toMatch(/silencio/i);
    expect(M16_PHRASES.length).toBeGreaterThanOrEqual(4);
    expect(getM16Phrase("here")?.text).toMatch(/aquí|contigo/i);
    expect(m16Manifest.acceptance.join(" ")).toMatch(/no.*env|sin.*API/i);
  });

  it("exige consentimiento y frase cuando corresponde, y permite revocación semántica", () => {
    const phrase = getM16Phrase("here")!;
    expect(canPrepareM16({ mode: null, consent: true, phrase: null })).toBe(false);
    expect(canPrepareM16({ mode: "listen", consent: false, phrase: null })).toBe(false);
    expect(canPrepareM16({ mode: "listen", consent: true, phrase: null })).toBe(true);
    expect(canPrepareM16({ mode: "phrase", consent: true, phrase: null })).toBe(false);
    expect(canPrepareM16({ mode: "phrase", consent: true, phrase })).toBe(true);
    expect(getM16SemanticState({ phase: "idle", mode: null, phrase: null, consent: false, prepared: false, reducedMotion: false })).toBe("idle");
    expect(getM16SemanticState({ phase: "phrase-draft", mode: "phrase", phrase, consent: false, prepared: false, reducedMotion: false })).toBe("consent-pending");
    expect(getM16SemanticState({ phase: "ready", mode: "listen", phrase: null, consent: true, prepared: true, reducedMotion: false })).toBe("ready");
    expect(getM16SemanticState({ phase: "revoked", mode: null, phrase: null, consent: false, prepared: false, reducedMotion: false })).toBe("revoked");
  });

  it("incluye planner completo y límites de seguridad", () => {
    const planner = m16Manifest.planner;
    expect(planner.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(planner.freeAlternative).toBeTruthy();
    expect(planner.economicAlternative).toBeTruthy();
    expect(planner.atHome).toBeTruthy();
    expect(planner.outdoors).toBeTruthy();
    expect(planner.remote).toBeTruthy();
    expect(planner.safety).toMatch(/diagnost|peligro|emergencia/i);
    expect(planner.consent).toMatch(/revoc|decide|obliga/i);
  });
});
