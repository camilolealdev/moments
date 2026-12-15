"use client";

import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { m04Manifest } from "./manifest";
import styles from "./M04Experience.module.css";

type ConsentState = {
  receiving: boolean;
  giving: boolean;
};

type SemanticState = "consent-required" | "consent-ready" | "approaching" | "embraced";

const initialConsent: ConsentState = { receiving: false, giving: false };

function prefersReducedMotion() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

function Character({ side }: { side: "left" | "right" }) {
  const isLeft = side === "left";
  const bodyColor = isLeft ? "#f5a994" : "#f0b45b";
  const scarfColor = isLeft ? "#e9838c" : "#7e9bc6";
  const transform = isLeft ? "translate(72 104)" : "translate(370 104)";

  return (
    <g data-character={side} transform={transform}>
      <ellipse cx="80" cy="225" rx="78" ry="14" fill="#253d3320" />
      <path d="M28 123c0-29 24-52 53-52h1c29 0 53 23 53 52v67c0 24-19 43-43 43H71c-24 0-43-19-43-43Z" fill={bodyColor} stroke="#253d33" strokeWidth="5" />
      <circle cx="80" cy="68" r="47" fill="#fff2dd" stroke="#253d33" strokeWidth="5" />
      <path d="M47 77c8 5 18 7 33 7s25-2 33-7" fill="none" stroke={scarfColor} strokeWidth="12" strokeLinecap="round" />
      <circle cx="65" cy="56" r="5" fill="#253d33" />
      <circle cx="95" cy="56" r="5" fill="#253d33" />
      <path d="M71 72c6 5 12 5 18 0" fill="none" stroke="#253d33" strokeWidth="4" strokeLinecap="round" />
      <circle cx="52" cy="70" r="7" fill="#e9838c66" />
      <circle cx="108" cy="70" r="7" fill="#e9838c66" />
      <path d={isLeft ? "M39 141c-32 17-34 49 2 61 21 7 38-2 52-15" : "M121 141c32 17 34 49-2 61-21 7-38-2-52-15"} fill="none" stroke="#253d33" strokeWidth="12" strokeLinecap="round" />
      <path d="M57 229v13M103 229v13" stroke="#253d33" strokeWidth="8" strokeLinecap="round" />
      <path d="M44 28c8-18 23-28 39-28s31 10 39 28" fill="none" stroke={scarfColor} strokeWidth="9" strokeLinecap="round" />
    </g>
  );
}

export function M04Experience() {
  const sceneRef = useRef<HTMLElement>(null);
  const leftCharacterRef = useRef<SVGGElement>(null);
  const rightCharacterRef = useRef<SVGGElement>(null);
  const heartRef = useRef<SVGPathElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [consent, setConsent] = useState<ConsentState>(initialConsent);
  const [semanticState, setSemanticState] = useState<SemanticState>("consent-required");

  const consentReady = consent.receiving && consent.giving;

  useEffect(() => {
    if (!sceneRef.current || !leftCharacterRef.current || !rightCharacterRef.current || !heartRef.current) return;

    const context = gsap.context(() => {
      gsap.set(leftCharacterRef.current, { x: -38, rotation: -5, transformOrigin: "80px 210px" });
      gsap.set(rightCharacterRef.current, { x: 38, rotation: 5, transformOrigin: "80px 210px" });
      gsap.set(heartRef.current, { autoAlpha: 0, scale: 0.72, transformOrigin: "300px 150px" });
    }, sceneRef);

    return () => {
      timelineRef.current?.kill();
      context.revert();
    };
  }, []);

  const resetScene = () => {
    timelineRef.current?.kill();
    if (sceneRef.current) gsap.set(sceneRef.current, { y: 0 });
    if (leftCharacterRef.current && rightCharacterRef.current && heartRef.current) {
      gsap.set(leftCharacterRef.current, { x: -38, rotation: -5 });
      gsap.set(rightCharacterRef.current, { x: 38, rotation: 5 });
      gsap.set(heartRef.current, { autoAlpha: 0, scale: 0.72 });
    }
  };

  const handleConsentChange = (key: keyof ConsentState, checked: boolean) => {
    const nextConsent = { ...consent, [key]: checked };
    setConsent(nextConsent);
    if (!checked) resetScene();
    setSemanticState(nextConsent.receiving && nextConsent.giving ? "consent-ready" : "consent-required");
  };

  const handleReset = () => {
    resetScene();
    setConsent(initialConsent);
    setSemanticState("consent-required");
  };

  const handleApproach = () => {
    if (!consentReady || semanticState === "approaching" || semanticState === "embraced") return;
    if (!leftCharacterRef.current || !rightCharacterRef.current || !heartRef.current || !sceneRef.current) return;

    setSemanticState("approaching");
    if (prefersReducedMotion()) {
      gsap.set(leftCharacterRef.current, { x: 96, rotation: 0 });
      gsap.set(rightCharacterRef.current, { x: -96, rotation: 0 });
      gsap.set(heartRef.current, { autoAlpha: 1, scale: 1 });
      setSemanticState("embraced");
      return;
    }

    timelineRef.current?.kill();
    timelineRef.current = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: () => setSemanticState("embraced"),
    });
    timelineRef.current
      .to(leftCharacterRef.current, { x: 96, rotation: 0, duration: 0.85 }, 0)
      .to(rightCharacterRef.current, { x: -96, rotation: 0, duration: 0.85 }, 0)
      .to(heartRef.current, { autoAlpha: 1, scale: 1, duration: 0.55, ease: "back.out(1.6)" }, 0.55)
      .to(sceneRef.current, { y: -4, duration: 0.16, yoyo: true, repeat: 1, ease: "power1.inOut" }, 0.95);
  };

  const statusText = {
    "consent-required": consent.giving || consent.receiving ? "Falta un acuerdo. Pueden esperar o dejarlo para otro día." : "El abrazo espera el sí de ambas personas.",
    "consent-ready": "Ambas personas dijeron que sí. Pueden acercarse cuando quieran.",
    approaching: "Los personajes se están acercando con cuidado.",
    embraced: "Abrazo formado. Cualquiera puede detenerse y reiniciar.",
  } satisfies Record<SemanticState, string>;

  return (
    <section
      ref={sceneRef}
      className={styles.module}
      data-module="M04"
      data-state={semanticState}
      aria-label={m04Manifest.title}
    >
      <div className={styles.sceneCard}>
        <header className={styles.sceneHeader}>
          <p className={styles.eyebrow}>M04 · Cuidado</p>
          <h2 className={styles.sceneTitle}>Un abrazo, <em>con permiso.</em></h2>
        </header>

        <svg
          className={styles.sceneSvg}
          viewBox="0 0 600 360"
          role="img"
          aria-labelledby="m04-scene-title"
          aria-describedby="m04-scene-description"
        >
          <title id="m04-scene-title">{semanticState === "embraced" ? "Dos personajes juntos con un corazón" : "Dos personajes listos para acercarse"}</title>
          <desc id="m04-scene-description">Dos personajes suaves esperan consentimiento. Al pulsar el botón tras los dos acuerdos, se acercan y aparece un corazón entre sus brazos.</desc>
          <path d="M82 246h436" stroke="#253d3320" strokeWidth="8" strokeLinecap="round" />
          <g ref={leftCharacterRef}>
            <Character side="left" />
          </g>
          <g ref={rightCharacterRef}>
            <Character side="right" />
          </g>
          <path
            ref={heartRef}
            d="M300 139c-27-30-72 11 0 68 72-57 27-98 0-68Z"
            fill="#e9838c"
            stroke="#253d33"
            strokeWidth="5"
            strokeLinejoin="round"
          />
        </svg>

        <p className={styles.sceneCaption}>
          {semanticState === "embraced" ? "El abrazo aparece porque las dos personas dijeron que sí." : m04Manifest.copy.hint}
        </p>
        <p className={styles.fallback} id="m04-textual-fallback">
          Este abrazo es una simulación local. Si prefieren compañía sin contacto físico, pueden elegir una llamada o simplemente escucharse.</p>
      </div>

      <div className={styles.detailsCard}>
        <div className={styles.detailsHeading}>
          <p className={styles.eyebrow}>Una promesa pequeña</p>
          <h3>Estar cerca sin <em>dar nada por hecho.</em></h3>
          <p className={styles.lede}>{m04Manifest.copy.promise} El botón solo se activa cuando las dos personas expresan su acuerdo actual.</p>
        </div>

        <fieldset className={styles.consentList}>
          <legend className={styles.consentLegend}>Antes de acercarse, confirmen los dos acuerdos:</legend>
          <label className={styles.consentItem}>
            <input
              className={styles.checkbox}
              type="checkbox"
              checked={consent.receiving}
              onChange={(event) => handleConsentChange("receiving", event.target.checked)}
            />
            <span className={styles.checkLabel}>La persona que recibe quiere un abrazo ahora.</span>
          </label>
          <label className={styles.consentItem}>
            <input
              className={styles.checkbox}
              type="checkbox"
              checked={consent.giving}
              onChange={(event) => handleConsentChange("giving", event.target.checked)}
            />
            <span className={styles.checkLabel}>La persona que da el abrazo también quiere hacerlo ahora.</span>
          </label>
          <p className={styles.consentNote}>{m04Manifest.planner.consent}</p>
        </fieldset>
        <div className={styles.sceneControls}>
          <button
            className={styles.button}
            type="button"
            onClick={handleApproach}
            disabled={!consentReady || semanticState === "approaching" || semanticState === "embraced"}
            aria-describedby="m04-textual-fallback"
          >
            {semanticState === "embraced" ? "Abrazo formado" : semanticState === "approaching" ? "Acercándose…" : "Acercarse con cuidado"}
          </button>
          <button className={styles.resetButton} type="button" onClick={handleReset}>
            Reiniciar y revisar el consentimiento
          </button>
        </div>
        <p className={styles.status} role="status" data-status={semanticState} aria-live="polite">{statusText[semanticState]}</p>

        <section className={styles.plannerCard} aria-label="Plan de compañía">
          <div className={styles.plannerHeader}>
            <div>
              <p className={styles.eyebrow}>El plan</p>
              <h4>Que el cuidado sea fácil</h4>
            </div>
            <span className={styles.duration}>{m04Manifest.planner.duration}</span>
          </div>

          <div className={styles.plannerGrid}>
            <section>
              <h5>Ingredientes</h5>
              <ul>{m04Manifest.planner.ingredients.map((item) => <li key={item}>{item}</li>)}</ul>
            </section>
            <section>
              <h5>Materiales</h5>
              <ul>{m04Manifest.planner.materials.map((item) => <li key={item}>{item}</li>)}</ul>
            </section>
            <section>
              <h5>Preparación</h5>
              <ol>{m04Manifest.planner.preparation.map((item) => <li key={item}>{item}</li>)}</ol>
            </section>
            <section>
              <h5>Alternativas</h5>
              <p><strong>Gratis:</strong> {m04Manifest.planner.freeAlternative}</p>
              <p><strong>Económica:</strong> {m04Manifest.planner.economicAlternative}</p>
            </section>
          </div>

          <details className={styles.plannerDetails}>
            <summary>Ver modalidades, seguridad y consentimiento</summary>
            <div className={styles.plannerDetailsGrid}>
              <section><h5>En casa</h5><p>{m04Manifest.planner.atHome}</p></section>
              <section><h5>Al aire libre</h5><p>{m04Manifest.planner.outdoors}</p></section>
              <section><h5>A distancia</h5><p>{m04Manifest.planner.remote}</p></section>
              <section><h5>Seguridad</h5><p>{m04Manifest.planner.safety}</p></section>
              <section><h5>Consentimiento</h5><p>{m04Manifest.planner.consent}</p></section>
            </div>
          </details>
        </section>
      </div>
    </section>
  );
}

