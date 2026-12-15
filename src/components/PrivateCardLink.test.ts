import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useGiftDraft } from "../store/useGiftDraft";
import { giftPlan } from "../lib/gift-plans";
import { useMomentitoSession } from "../store/useMomentitoSession";
import { M09Experience } from "../modules/M09/M09Experience";
import { M01Experience } from "./M01Experience";
import { MomentitoCommitBar } from "./MomentitoCommitBar";
import { PrivateCardLink } from "./PrivateCardLink";

const names = { sender: "Ana", recipient: "Luis" };
const dedication = "El viernes, ¿te parece?";
let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("React", React);
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  root.unmount();
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  useGiftDraft.setState(useGiftDraft.getInitialState());
  useMomentitoSession.setState(useMomentitoSession.getInitialState());
  sessionStorage.clear();
  localStorage.clear();
});

function follow(id: string) {
  const links = container.querySelectorAll<HTMLAnchorElement>('a[href^="/crear/"]');
  expect(links).toHaveLength(1);
  expect(links[0].getAttribute("href")).toBe(`/crear/?module=${id}`);
  const key = `momentitos:draft:${id}`;
  expect(sessionStorage.getItem(key)).toBeNull();
  // Deja actuar a React y cancela únicamente la navegación de jsdom.
  container.addEventListener("click", (event) => event.preventDefault(), { once: true });
  flushSync(() => links[0].click());
  return JSON.parse(sessionStorage.getItem(key) ?? "null") as unknown;
}

describe("Envío privado desde el laboratorio", () => {
  it("M01 transfiere los datos sin la ciudad en el formulario con envío privado", () => {
    useGiftDraft.setState({ ...names, dedication, location: "Bogotá" });
    flushSync(() => root.render(React.createElement(M01Experience, {})));
    expect(container.querySelector('a[href^="/crear/"]')).toBeNull();
    flushSync(() => root.render(React.createElement(M01Experience, { inLaboratory: true })));
    expect(follow("M01")).toEqual({ ...names, message: dedication, plan: expect.stringMatching(/cafés/i) });
    expect(useGiftDraft.getState().redemptionRequested).toBe(false);
  });

  it("M09 usa la película y la modalidad actuales sin guardar la ciudad ni pedir un canje", () => {
    flushSync(() => root.render(React.createElement(M09Experience)));
    const fields = container.querySelectorAll<HTMLInputElement>("input:not([type])");
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    [names.sender, names.recipient, "Una aventura", "Medellín"].forEach((value, index) => {
      setValue.call(fields[index], value);
      flushSync(() => fields[index].dispatchEvent(new Event("input", { bubbles: true })));
    });
    flushSync(() => container.querySelector<HTMLInputElement>('input[value="home"]')!.click());
    const note = container.querySelector("textarea")!;
    expect(note.maxLength).toBe(500);
    const message = "a".repeat(500);
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(note, message);
    flushSync(() => note.dispatchEvent(new Event("input", { bubbles: true })));
    expect(follow("M09")).toEqual({ ...names, message, plan: "Película en casa · Una aventura" });
    expect(useMomentitoSession.getState().saved.M09).toBeUndefined();
  });

  const ids = Array.from({ length: 24 }, (_, i) => "M" + String(i + 1).padStart(2, "0"));
  it.each(ids.filter((id) => id !== "M01" && id !== "M09"))("%s usa su propia clave sin guardar la solicitud local", (moduleId) => {
    useMomentitoSession.setState({ ...names, dedication });
    flushSync(() => root.render(React.createElement(MomentitoCommitBar, { moduleId, title: "Nuestro plan" })));
    expect(follow(moduleId)).toEqual({ ...names, message: dedication, plan: giftPlan(moduleId) });
    expect(sessionStorage.length).toBe(1);
    expect(useMomentitoSession.getState().saved).toEqual({});
  });

  it.each([["sender", 60], ["recipient", 60], ["message", 500], ["plan", 1000]] as const)(
    "rechaza %s si excede el límite de %i caracteres", (field, limit) => {
      const draft = { ...names, message: dedication, plan: "Un paseo", [field]: "x".repeat(limit + 1) };
      flushSync(() => root.render(React.createElement(PrivateCardLink, { moduleId: "M03", draft })));
      expect(follow("M03")).toBeNull();
      expect(container.querySelector('[role="alert"]')).not.toBeNull();
    },
  );

  it("avisa y permite continuar si el navegador bloquea el almacenamiento", () => {
    const draft = { ...names, message: dedication, plan: "Ahora" };
    flushSync(() => root.render(React.createElement(PrivateCardLink, { moduleId: "M02", draft })));
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(follow("M02")).toBeNull();
    expect(container.querySelector('[role="alert"] a')?.getAttribute("href")).toBe("/crear/?module=M02");
  });
});
