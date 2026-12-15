import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { assertModuleManifest } from "../types";
import { M11Experience } from "./M11Experience";
import {
  drawM11Token,
  getM11SemanticState,
  getM11Token,
  m11Manifest,
  M11_TOKEN_OPTIONS,
  rollM11Dice,
} from "./manifest";

describe("M11 — Amistad en juego", () => {
  it("está listo para la demo local y cumple el contrato de la escena", () => {
    const manifest = assertModuleManifest(m11Manifest);

    expect(manifest.id).toBe("M11");
    expect(manifest.status).toBe("ready");
    expect(manifest.scene).toBe("game");
    expect(manifest.sceneContract.semanticStates).toEqual([
      "idle",
      "configured",
      "dice-rolled",
      "token-drawn",
      "consent-pending",
      "round-ready",
      "game-complete",
      "paused",
      "reduced-motion",
    ]);
    expect(manifest.acceptance.length).toBeGreaterThanOrEqual(7);
  });

  it("ofrece una partida configurable y una alternativa gratuita sin proveedores", () => {
    expect(m11Manifest.planner.ingredients.some((item) => /dado|ficha/i.test(item))).toBe(true);
    expect(m11Manifest.planner.freeAlternative).toMatch(/papel|gratuita|pantalla/i);
    expect(m11Manifest.planner.economicAlternative).toMatch(/no se requiere|no se requiere comprar|comprar/i);
    expect(m11Manifest.planner.remote).toBeTruthy();
    expect(m11Manifest.planner.outdoors).toMatch(/reglas|permitido/i);
  });

  it("normaliza tiradas y fichas sin salir de sus contratos", () => {
    expect(rollM11Dice(() => 0)).toBe(1);
    expect(rollM11Dice(() => 0.999999)).toBe(6);
    expect(rollM11Dice(() => Number.NaN)).toBe(1);
    expect(drawM11Token(() => 0)).toBe(M11_TOKEN_OPTIONS[0].id);
    expect(drawM11Token(() => 0.999999)).toBe(M11_TOKEN_OPTIONS[M11_TOKEN_OPTIONS.length - 1].id);
    for (const token of M11_TOKEN_OPTIONS) {
      expect(drawM11Token(() => 0, token.id)).not.toBe(token.id);
    }
    expect(getM11Token("care").passOption).toMatch(/cambiar|pasar/i);
  });

  it("mantiene estados semánticos y exige consentimiento por ronda", () => {
    expect(getM11SemanticState({ started: false, diceValue: null, tokenSelected: false, consent: false, roundConfirmed: false, completed: false, paused: false })).toBe("idle");
    expect(getM11SemanticState({ started: true, diceValue: null, tokenSelected: false, consent: false, roundConfirmed: false, completed: false, paused: false })).toBe("configured");
    expect(getM11SemanticState({ started: true, diceValue: 4, tokenSelected: false, consent: false, roundConfirmed: false, completed: false, paused: false })).toBe("dice-rolled");
    expect(getM11SemanticState({ started: true, diceValue: 4, tokenSelected: true, consent: false, roundConfirmed: false, completed: false, paused: false })).toBe("consent-pending");
    expect(getM11SemanticState({ started: true, diceValue: 4, tokenSelected: true, consent: true, roundConfirmed: true, completed: false, paused: false })).toBe("round-ready");
    expect(getM11SemanticState({ started: true, diceValue: 4, tokenSelected: true, consent: true, roundConfirmed: true, completed: true, paused: false })).toBe("game-complete");
    expect(getM11SemanticState({ started: true, diceValue: 4, tokenSelected: true, consent: true, roundConfirmed: false, completed: false, paused: true })).toBe("paused");
  });

  it("incluye planner completo, límites de cuidado y fallback de movimiento", () => {
    expect(m11Manifest.planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(m11Manifest.planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(m11Manifest.planner.safety).toMatch(/presionar|pausar/i);
    expect(m11Manifest.planner.consent).toMatch(/consentimiento|pasar/i);
    expect(m11Manifest.sceneContract.reducedMotionFallback).toMatch(/botones|texto|movimiento/i);
  });

  it("renderiza la ruta textual accesible de la partida", () => {
    const markup = renderToStaticMarkup(createElement(M11Experience));

    expect(markup).toContain("Amistad");
    expect(markup).toContain("Configurar partida");
    expect(markup).toContain("Versión gratuita");
    expect(markup).toContain("Antes de jugar");
    expect(markup).not.toMatch(/Ruta accesible|planned|Interacción principal/);
    expect(markup).toContain("no reserva");
    expect(markup).toContain("aria-live=\"polite\"");
  });
});
