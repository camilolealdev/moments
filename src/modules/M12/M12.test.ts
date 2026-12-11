import { describe, expect, it } from "vitest";
import {
  M12_RHYTHMS,
  getM12Rhythm,
  getM12SemanticState,
  m12Manifest,
  type M12RhythmId,
} from "./manifest";

describe("M12 — Una canción y dos pies izquierdos", () => {
  it("expone un manifest planned con estados y criterios suficientes", () => {
    expect(m12Manifest.status).toBe("planned");
    expect(m12Manifest.sceneContract.semanticStates).toContain("stepping");
    expect(m12Manifest.sceneContract.semanticStates).toContain("reduced-motion");
    expect(m12Manifest.acceptance.length).toBeGreaterThanOrEqual(6);
  });

  it("ofrece tres ritmos visuales de cuatro pasos sin exigir audio ni permisos", () => {
    expect(M12_RHYTHMS).toHaveLength(3);
    expect(M12_RHYTHMS.every((rhythm) => rhythm.steps.length === 4)).toBe(true);
    expect(m12Manifest.interaction).toMatch(/sin reproducir audio|audio/i);
    expect(m12Manifest.planner.materials.join(" ")).toMatch(/cámara|micrófono|ubicación/i);
  });

  it("valida ritmos y mantiene la máquina de estados semántica", () => {
    const rhythmIds: M12RhythmId[] = ["suave", "constante", "jugueton"];
    expect(rhythmIds.map((id) => getM12Rhythm(id).id)).toEqual(rhythmIds);
    expect(getM12SemanticState({ rhythmSelected: false, isPlaying: false, completed: false, consent: false, prepared: false })).toBe("idle");
    expect(getM12SemanticState({ rhythmSelected: true, isPlaying: false, completed: false, consent: false, prepared: false })).toBe("rhythm-selected");
    expect(getM12SemanticState({ rhythmSelected: true, isPlaying: true, completed: false, consent: false, prepared: false })).toBe("stepping");
    expect(getM12SemanticState({ rhythmSelected: true, isPlaying: false, completed: true, consent: false, prepared: false })).toBe("consent-pending");
    expect(getM12SemanticState({ rhythmSelected: true, isPlaying: false, completed: true, consent: true, prepared: false })).toBe("sequence-complete");
    expect(getM12SemanticState({ rhythmSelected: true, isPlaying: false, completed: true, consent: true, prepared: true })).toBe("proposal-prepared-local-only");
  });

  it("incluye planner completo, consentimiento y una ruta reduced-motion equivalente", () => {
    expect(m12Manifest.planner.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(m12Manifest.planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(m12Manifest.planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(m12Manifest.planner.remote).toBeTruthy();
    expect(m12Manifest.planner.safety).toMatch(/piso|dolor|mareo/i);
    expect(m12Manifest.planner.consent).toMatch(/no|consentimiento|preguntar/i);
    expect(m12Manifest.sceneContract.reducedMotionFallback).toMatch(/texto|controles|movimiento/i);
    expect(m12Manifest.acceptance.join(" ")).toMatch(/local-only|no contacta|no.*permiso/i);
  });
});
