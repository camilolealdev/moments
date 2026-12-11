import { describe, expect, it } from "vitest";
import {
  buildM09CinemaSearchUrl,
  getM09SemanticState,
  getM09TicketCopy,
  isM09Personalized,
  m09Manifest,
  normalizeM09Text,
} from "./manifest";

describe("M09 — Nos vemos en los créditos", () => {
  it("expone un manifiesto planificado con planner y criterios completos", () => {
    expect(m09Manifest.id).toBe("M09");
    expect(m09Manifest.status).toBe("planned");
    expect(m09Manifest.sceneContract.semanticStates).toContain("home_alternative");
    expect(m09Manifest.sceneContract.reducedMotionFallback).toMatch(/texto/i);
    expect(m09Manifest.planner.ingredients.length).toBeGreaterThanOrEqual(3);
    expect(m09Manifest.planner.materials.length).toBeGreaterThanOrEqual(3);
    expect(m09Manifest.planner.preparation.length).toBeGreaterThanOrEqual(4);
    expect(m09Manifest.planner.remote).toBeTruthy();
    expect(m09Manifest.planner.safety).toMatch(/accesibilidad/i);
    expect(m09Manifest.planner.consent).toMatch(/decir que no/i);
    expect(m09Manifest.acceptance.length).toBeGreaterThanOrEqual(7);
  });

  it("normaliza personalización y conserva la promesa sin inventar una función", () => {
    expect(normalizeM09Text("  Ana   <3  ", 60)).toBe("Ana 3");
    expect(isM09Personalized({ from: "Ana", to: "Luis", title: "Una película" })).toBe(true);
    expect(isM09Personalized({ from: "A", to: "Luis", title: "Una película" })).toBe(false);
    expect(getM09TicketCopy({ from: "Ana", to: "Luis", title: "La noche", mode: "theater" })).toContain("si encuentran una función");
    expect(m09Manifest.planner.preparation.join(" ")).toMatch(/confirmar directamente/i);
    expect(m09Manifest.planner.preparation.join(" ")).not.toMatch(/está disponible|estará disponible/i);
  });

  it("modela la cortina, la alternativa en casa y el consentimiento como estados semánticos", () => {
    expect(getM09SemanticState({ personalized: false, curtainsOpen: false, mode: "theater", consented: false, ready: false })).toBe("idle");
    expect(getM09SemanticState({ personalized: true, curtainsOpen: false, mode: "theater", consented: false, ready: false })).toBe("personalized");
    expect(getM09SemanticState({ personalized: true, curtainsOpen: true, mode: "theater", consented: false, ready: false })).toBe("curtains_open");
    expect(getM09SemanticState({ personalized: true, curtainsOpen: true, mode: "home", consented: false, ready: false })).toBe("home_alternative");
    expect(getM09SemanticState({ personalized: true, curtainsOpen: true, mode: "home", consented: true, ready: false })).toBe("consent_given");
    expect(getM09SemanticState({ personalized: true, curtainsOpen: true, mode: "home", consented: true, ready: true })).toBe("ready_to_watch");
  });

  it("genera solo una búsqueda allowlisted y codificada para verificación humana", () => {
    const url = buildM09CinemaSearchUrl("Bogotá & Chapinero");
    expect(url).toBe("https://www.google.com/search?q=cartelera%20cine%20Bogot%C3%A1%20%26%20Chapinero");
    expect(url).toMatch(/^https:\/\/www\.google\.com\/search\?q=/);
    expect(buildM09CinemaSearchUrl(" ")).toBeNull();
  });
});
