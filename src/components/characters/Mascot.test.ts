import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { gsap } from "gsap";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { characterIds, characters } from "../../registries/characters";
import { CharacterCast } from "./CharacterCast";
import { Mascot } from "./Mascot";
import { gestureFrames, gestures } from "./mascotMotion";

describe("Mascot", () => {
  let container: HTMLDivElement;
  let root: Root;
  let preference: EventTarget & { matches: boolean };

  beforeEach(() => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    preference = Object.assign(new EventTarget(), { matches: false });
    vi.stubGlobal("matchMedia", (query: string) => {
      expect(query).toBe("(prefers-reduced-motion: reduce)");
      return preference;
    });
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each(characterIds)("muestra el WebP de %s y recurre al SVG solo una vez", (id) => {
    act(() => root.render(createElement(Mascot, { id, size: 96 })));
    const image = container.querySelector("img")!;
    const path = `/images/characters/${id}`;
    expect(image.getAttribute("src")).toBe(`${path}.webp`);
    expect([image.width, image.height]).toEqual([96, 96]);
    expect(image.alt).toBe(`${characters[id].name}, ${characters[id].description}`);
    expect(image.hasAttribute("aria-hidden")).toBe(false);
    image.dispatchEvent(new Event("error"));
    expect(image.getAttribute("src")).toBe(`${path}.svg`);
    const mutations = new MutationObserver(() => {});
    mutations.observe(image, { attributes: true });
    image.dispatchEvent(new Event("error"));
    expect(mutations.takeRecords()).toHaveLength(0);
    mutations.disconnect();
  });

  it("diferencia las seis secuencias de cada uno de los siete personajes", () => {
    const sequences = characterIds.flatMap((id) =>
      gestures.map((gesture) => JSON.stringify(gestureFrames(id, gesture))),
    );
    expect(new Set(sequences).size).toBe(42);
  });

  it("recorre los seis gestos con texto equivalente y sin GSAP al reducir el movimiento", () => {
    preference.matches = true;
    const timeline = vi.spyOn(gsap, "timeline");
    act(() => root.render(createElement(CharacterCast)));
    const status = container.querySelector('[role="status"]')!;
    for (const button of container.querySelectorAll("button")) {
      const messages = gestures.map(() => {
        act(() => button.click());
        expect(status.textContent).toContain(button.textContent);
        return status.textContent;
      });
      expect(new Set(messages).size).toBe(6);
      act(() => button.click());
      expect(status.textContent).toBe(messages[0]);
    }
    expect(timeline).not.toHaveBeenCalled();
  });

  it("anima el retrato elegido, revierte al cambiar la preferencia y limpia al desmontar", () => {
    const animation = gsap.timeline({ paused: true });
    const start = vi.spyOn(gsap, "timeline").mockReturnValue(animation);
    const revert = vi.spyOn(animation, "revert");
    const remove = vi.spyOn(preference, "removeEventListener");
    act(() => root.render(createElement(CharacterCast)));
    expect(start).not.toHaveBeenCalled();
    const button = container.querySelector("button")!;
    act(() => button.click());
    expect(animation.getTweensOf(button.querySelector("img")!)).toHaveLength(
      gestureFrames("momo", "deliver").length + 1,
    );
    preference.matches = true;
    preference.dispatchEvent(new Event("change"));
    expect(revert).toHaveBeenCalledOnce();
    act(() => root.render(null));
    expect(remove).toHaveBeenCalledWith("change", expect.any(Function));
    expect(revert).toHaveBeenCalledOnce();
  });
});
