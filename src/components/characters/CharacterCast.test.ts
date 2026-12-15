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

  it("presenta los cuatro nombres como texto, sin gráficos redundantes ni focos adicionales", () => {
    const container = document.createElement("div");
    container.innerHTML = renderToStaticMarkup(createElement(CharacterCast));
    const names = Array.from(container.querySelectorAll("li strong"), (item) => item.textContent);
    expect(names).toEqual(Object.keys(cast));
    expect(container.querySelectorAll('li svg[aria-hidden="true"]')).toHaveLength(4);
    expect(container.querySelector("svg[aria-label], [tabindex], [href], img, image, animate")).toBeNull();
  });
});
