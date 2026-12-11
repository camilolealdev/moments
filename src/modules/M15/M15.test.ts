import { describe, expect, it } from "vitest";
import {
  canPrepareM15,
  getM15SemanticState,
  getM15Track,
  M15_MAX_TRACKS,
  M15_TRACKS,
  m15Manifest,
  toggleM15Track,
} from "./manifest";

describe("M15 — Una banda sonora para ti", () => {
  it("expone un manifest planned con contrato musical y criterios suficientes", () => {
    expect(m15Manifest.status).toBe("planned");
    expect(m15Manifest.scene).toBe("music");
    expect(m15Manifest.sceneContract.semanticStates).toContain("playlist-building");
    expect(m15Manifest.sceneContract.semanticStates).toContain("reduced-motion");
    expect(m15Manifest.acceptance.length).toBeGreaterThanOrEqual(6);
    expect(m15Manifest.interaction).toMatch(/sin.*audio|no.*audio/i);
  });

  it("permite una pista o una mini playlist de máximo tres opciones", () => {
    const first = getM15Track("warm");
    const second = getM15Track("bright");
    const third = getM15Track("quiet");
    const fourth = getM15Track("brave");
    expect(first).toBeTruthy();
    expect(M15_TRACKS.length).toBeGreaterThanOrEqual(5);
    let selected = toggleM15Track([], first!);
    selected = toggleM15Track(selected, second!);
    selected = toggleM15Track(selected, third!);
    selected = toggleM15Track(selected, fourth!);
    expect(selected).toHaveLength(M15_MAX_TRACKS);
    expect(toggleM15Track(selected, second!)).toHaveLength(2);
  });

  it("exige consentimiento para preparar y permite revocarlo semánticamente", () => {
    const track = getM15Track("warm")!;
    expect(canPrepareM15({ selected: [track], consent: false })).toBe(false);
    expect(canPrepareM15({ selected: [track], consent: true })).toBe(true);
    expect(getM15SemanticState({ phase: "idle", consent: false, prepared: false, reducedMotion: false, selectedCount: 0 })).toBe("idle");
    expect(getM15SemanticState({ phase: "track-selected", consent: false, prepared: false, reducedMotion: false, selectedCount: 1 })).toBe("consent-pending");
    expect(getM15SemanticState({ phase: "playlist-building", consent: true, prepared: false, reducedMotion: true, selectedCount: 2 })).toBe("reduced-motion");
    expect(getM15SemanticState({ phase: "ready-to-dedicate", consent: true, prepared: true, reducedMotion: false, selectedCount: 2 })).toBe("ready-to-dedicate");
  });

  it("incluye planner completo, modos y límites de privacidad", () => {
    const planner = m15Manifest.planner;
    expect(planner.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(planner.freeAlternative).toBeTruthy();
    expect(planner.economicAlternative).toBeTruthy();
    expect(planner.atHome).toBeTruthy();
    expect(planner.outdoors).toBeTruthy();
    expect(planner.remote).toBeTruthy();
    expect(planner.safety).toMatch(/datos|volumen|audio/i);
    expect(planner.consent).toMatch(/revoc|retir|opcional/i);
    expect(m15Manifest.acceptance.join(" ")).toMatch(/no.*env|sin.*audio/i);
  });
});
