import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { M04Experience } from "./M04Experience";
import { m04Manifest } from "./manifest";

describe("M04 — Abrir en caso de necesitar un abrazo", () => {
  let container: HTMLDivElement;
  let root: Root;
  let originalMatchMedia: typeof window.matchMedia;

  beforeEach(() => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.appendChild(container);
    originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    })) as unknown as typeof window.matchMedia;
  });

  afterEach(() => {
    act(() => root?.unmount());
    window.matchMedia = originalMatchMedia;
    container.remove();
  });

  it("declara la experiencia lista para la demo local", () => {
    expect(m04Manifest.id).toBe("M04");
    expect(m04Manifest.status).toBe("ready");
    expect(m04Manifest.scene).toBe("hug");
    expect(m04Manifest.sceneContract.semanticStates).toEqual([
      "consent-required",
      "consent-ready",
      "approaching",
      "embraced",
    ]);
    expect(m04Manifest.planner.ingredients.length).toBeGreaterThan(0);
    expect(m04Manifest.planner.materials.length).toBeGreaterThan(0);
    expect(m04Manifest.planner.preparation.length).toBeGreaterThan(0);
    expect(m04Manifest.planner.remote).toBeTruthy();
    expect(m04Manifest.planner.safety).toContain("Detenerse");
    expect(m04Manifest.planner.consent).toContain("sí claro");
    expect(m04Manifest.acceptance.length).toBeGreaterThanOrEqual(3);
  });

  it("requires both explicit agreements before enabling the embrace", async () => {
    await act(async () => {
      root = createRoot(container);
      root.render(createElement(M04Experience));
    });

    const section = container.querySelector<HTMLElement>("[data-module='M04']");
    const checkboxes = Array.from(container.querySelectorAll<HTMLInputElement>("input[type='checkbox']"));
    const approachButton = Array.from(container.querySelectorAll<HTMLButtonElement>("button")).find((button) => button.textContent?.includes("Acercarse"));

    expect(section?.dataset.state).toBe("consent-required");
    expect(checkboxes).toHaveLength(2);
    expect(approachButton?.disabled).toBe(true);

    await act(async () => checkboxes[0].click());
    expect(approachButton?.disabled).toBe(true);

    await act(async () => checkboxes[1].click());
    expect(section?.dataset.state).toBe("consent-ready");
    expect(approachButton?.disabled).toBe(false);
  });

  it("completes without motion and keeps the interaction operable by a native button", async () => {
    await act(async () => {
      root = createRoot(container);
      root.render(createElement(M04Experience));
    });

    const section = container.querySelector<HTMLElement>("[data-module='M04']");
    const checkboxes = Array.from(container.querySelectorAll<HTMLInputElement>("input[type='checkbox']"));
    const approachButton = Array.from(container.querySelectorAll<HTMLButtonElement>("button")).find((button) => button.textContent?.includes("Acercarse"));

    await act(async () => {
      checkboxes[0].click();
      checkboxes[1].click();
    });
    approachButton?.focus();
    expect(document.activeElement).toBe(approachButton);

    await act(async () => approachButton?.click());

    expect(section?.dataset.state).toBe("embraced");
    expect(container.querySelector("[data-status='embraced']")?.textContent).toContain("Abrazo formado");
    expect(approachButton?.textContent).toContain("Abrazo formado");
    expect(container.textContent).toContain("simulación local");
    await act(async () => checkboxes[0].click());
    expect(section?.dataset.state).toBe("consent-required");
    expect(approachButton?.disabled).toBe(true);
    expect(container.querySelector("[role='status']")?.textContent).toContain("Falta un acuerdo");
  });
});

