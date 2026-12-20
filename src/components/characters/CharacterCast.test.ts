import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CharacterCast } from "./CharacterCast";
import { Momo } from "./Momo";
import { Nubi } from "./Nubi";
import { Pipo } from "./Pipo";
import { Miga } from "./Miga";

const cast = { Momo, Nubi, Pipo, Miga };

describe("Personajes de Momentitos", () => {
  it.each(Object.entries(cast))("%s conserva su nombre y cambia el dibujo en cada pose", (name, Portrait) => {
    const poses = ["idle", "curious", "happy", "deliver"] as const;
    const drawings = poses.map((pose) => {
      const container = document.createElement("div");
      container.innerHTML = renderToStaticMarkup(createElement(Portrait, { pose }));
      const svg = container.querySelector("svg")!;
      expect(svg.getAttribute("aria-label")).toContain(name);
      expect(svg.getAttribute("role")).toBe("img");
      expect(svg.getAttribute("viewBox")).toBe("0 0 180 180");
      expect(svg.getAttribute("focusable")).toBe("false");
      return svg.innerHTML;
    });
    expect(new Set(drawings).size).toBe(poses.length);
  });

  it("permite elegir expresión y etiqueta independientemente de la pose", () => {
    const container = document.createElement("div");
    container.innerHTML = renderToStaticMarkup(createElement(Nubi, {
      pose: "deliver", expression: "sleepy", label: "Nubi trae el cupón de descanso",
    }));
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("aria-label")).toBe("Nubi trae el cupón de descanso");
    expect(svg.querySelector('[data-expression="sleepy"]')).not.toBeNull();
    expect(svg.getAttribute("data-pose")).toBe("deliver");
  });

  it("presenta siete nombres y un botón por personaje sin gráficos ni focos redundantes", () => {
    const container = document.createElement("div");
    container.innerHTML = renderToStaticMarkup(createElement(CharacterCast));
    const names = Array.from(container.querySelectorAll("li strong"), (item) => item.textContent);
    expect(names).toEqual([...Object.keys(cast), "Lulu", "Toto", "Lumi"]);
    expect(container.querySelectorAll('li button[type="button"] img[aria-hidden="true"][alt=""]')).toHaveLength(7);
    expect(container.querySelector("[tabindex], li [href], img[aria-label], animate")).toBeNull();
    for (const button of container.querySelectorAll("button")) {
      expect(button.getAttribute("aria-label")).toBe(`Saludar a ${button.textContent}`);
    }
  });
});
