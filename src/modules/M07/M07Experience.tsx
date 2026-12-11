"use client";

import { gsap } from "gsap";
import React, { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import manifest from "./manifest";
import styles from "./M07Experience.module.css";

export const M07_PORTIONS = [
  {
    id: "whole",
    label: "La porción completa",
    description: "La última porción viaja entera hacia quien la eligió.",
  },
  {
    id: "half",
    label: "Media porción",
    description: "Se comparte en dos mitades, sin obligación de terminarla.",
  },
  {
    id: "taste",
    label: "Un bocado para probar",
    description: "Un gesto pequeño para decidir después si quieres más.",
  },
] as const;

export type M07PortionId = (typeof M07_PORTIONS)[number]["id"];
export type M07AllergyState = "not-reviewed" | "none-known" | "reported";
export type M07SemanticState =
  | "idle"
  | "portion_selected"
  | "allergy_review"
  | "consent_given"
  | "ready_to_share";

export function getM07SemanticState(
  selectedPortion: M07PortionId | null,
  allergyState: M07AllergyState,
  consented: boolean,
  prepared: boolean,
): M07SemanticState {
  if (prepared) return "ready_to_share";
  if (consented) return "consent_given";
  if (allergyState !== "not-reviewed") return "allergy_review";
  if (selectedPortion) return "portion_selected";
  return "idle";
}

function Miga() {
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true">
      <path d="M23 67c-5-12 0-38 24-42 22-4 30 14 26 31-4 17-14 25-31 24-10-1-16-5-19-13Z" fill="#f2cda8" stroke="#3c302b" strokeWidth="3" />
      <path d="M24 47c-7-8-13-7-17-2 7 1 10 5 12 10M72 45c8-7 13-5 16 1-6-1-10 2-12 7" fill="none" stroke="#c87552" strokeLinecap="round" strokeWidth="5" />
      <ellipse cx="38" cy="56" rx="3" ry="4" fill="#3c302b" />
      <ellipse cx="59" cy="56" rx="3" ry="4" fill="#3c302b" />
      <path d="M43 68c4 3 8 3 12 0" fill="none" stroke="#3c302b" strokeLinecap="round" strokeWidth="2.5" />
      <circle cx="30" cy="64" r="5" fill="#e89b82" opacity=".55" />
      <circle cx="67" cy="64" r="5" fill="#e89b82" opacity=".55" />
      <path d="M28 33c6-12 24-17 36-7" fill="none" stroke="#f1b75d" strokeLinecap="round" strokeWidth="6" />
    </svg>
  );
}

function PortionScene({
  selectedPortion,
  prepared,
  portionRef,
  migaRef,
  gradientId,
}: {
  selectedPortion: M07PortionId | null;
  prepared: boolean;
  portionRef: React.RefObject<SVGGElement | null>;
  migaRef: React.RefObject<SVGGElement | null>;
  gradientId: string;
}) {
  const portionLabel = selectedPortion
    ? M07_PORTIONS.find((portion) => portion.id === selectedPortion)?.label
    : "la última porción";

  return (
    <svg
      className={styles.sceneSvg}
      viewBox="0 0 560 300"
      role="img"
      aria-label={`${prepared ? "Porción preparada" : "Escena de reparto"}: ${portionLabel}.`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#e8a06e" />
          <stop offset="1" stopColor="#c87552" />
        </linearGradient>
      </defs>
      <ellipse cx="280" cy="252" rx="194" ry="18" fill="#3c302b" opacity=".12" />
      <ellipse cx="280" cy="230" rx="155" ry="35" fill="#fffaf5" stroke="#3c302b" strokeWidth="4" />
      <ellipse cx="280" cy="222" rx="128" ry="24" fill="#f6dbc2" stroke="#c87552" strokeWidth="3" />
      <path d="M135 103c17-34 50-45 76-20 19-39 69-32 80 9 29-22 70-1 67 37 33 2 48 35 30 61-16 23-52 24-72 4-25 16-63 8-71-20-30 14-65-8-61-41-32-4-58-25-49-50Z" fill="#f4c681" opacity=".32" />
      <g ref={portionRef}>
        <path d="M234 182c-21-17-26-45-8-65 14-16 42-17 57-2 18 18 11 44-2 61l-20 24Z" fill={`url(#${gradientId})`} stroke="#3c302b" strokeWidth="4" />
        <path d="M238 134c15 10 29 10 43 0" fill="none" stroke="#f6dbc2" strokeLinecap="round" strokeWidth="5" opacity=".8" />
        <circle cx="254" cy="153" r="4" fill="#f6dbc2" opacity=".9" />
        <circle cx="273" cy="143" r="3" fill="#f6dbc2" opacity=".9" />
      </g>
      <path d="M210 201c-19-12-28-24-31-39M350 202c20-14 27-28 27-43" fill="none" stroke="#c87552" strokeDasharray="4 9" strokeLinecap="round" strokeWidth="3" opacity=".7" />
      <g ref={migaRef} transform="translate(404 102)">
        <Miga />
      </g>
      <path d="M404 215h95" stroke="#3c302b" strokeLinecap="round" strokeWidth="4" opacity=".18" />
      <text x="416" y="239" fill="#3c302b" fontSize="13" fontWeight="700">Miga acompaña</text>
      <text x="416" y="256" fill="#3c302b" fontSize="13" fontWeight="700">sin apurar</text>
    </svg>
  );
}

export function M07Experience() {
  const [selectedPortion, setSelectedPortion] = useState<M07PortionId | null>(null);
  const [allergyState, setAllergyState] = useState<M07AllergyState>("not-reviewed");
  const [allergyDetails, setAllergyDetails] = useState("");
  const [consented, setConsented] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const sceneRef = useRef<HTMLDivElement>(null);
  const portionRef = useRef<SVGGElement>(null);
  const migaRef = useRef<SVGGElement>(null);
  const gradientId = `m07-portion-${useId().replace(/:/g, "")}`;

  useEffect(() => {
    if (!sceneRef.current || !portionRef.current || !migaRef.current) return;
    const context = gsap.context(() => {
      gsap.set(portionRef.current, { x: 0, y: 0, rotation: 0, transformOrigin: "50% 100%" });
      gsap.set(migaRef.current, { x: 0, y: 0, rotation: 0, transformOrigin: "50% 100%" });
    }, sceneRef);
    return () => context.revert();
  }, []);

  const animateSelection = (portion: M07PortionId) => {
    if (!portionRef.current || !migaRef.current) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = portion === "whole" ? { x: 100, y: 9, rotation: 5 } : portion === "half" ? { x: 72, y: 18, rotation: -4 } : { x: 45, y: 28, rotation: 3 };
    gsap.killTweensOf([portionRef.current, migaRef.current]);
    if (reduceMotion) {
      gsap.set(portionRef.current, target);
      gsap.set(migaRef.current, { x: 0, y: 0, rotation: 0 });
      return;
    }
    gsap.timeline({ defaults: { ease: "power2.out" } })
      .to(portionRef.current, { ...target, duration: 0.65 })
      .to(migaRef.current, { x: 7, rotation: 3, duration: 0.18, yoyo: true, repeat: 1 }, "<0.2");
  };

  const choosePortion = (portion: M07PortionId) => {
    setSelectedPortion(portion);
    setConsented(false);
    setPrepared(false);
    animateSelection(portion);
  };

  const chooseAllergyState = (nextState: M07AllergyState) => {
    setAllergyState(nextState);
    setConsented(false);
    setPrepared(false);
    if (nextState === "none-known") setAllergyDetails("");
  };

  const canPrepare = selectedPortion !== null && allergyState !== "not-reviewed" && (allergyState !== "reported" || allergyDetails.trim().length > 0) && consented;
  const semanticState = getM07SemanticState(selectedPortion, allergyState, consented, prepared);
  const chosenLabel = selectedPortion ? M07_PORTIONS.find((portion) => portion.id === selectedPortion)?.label : null;
  const style = { "--m07-accent": manifest.palette.accent } as CSSProperties;

  return (
    <section className={styles.module} style={style} aria-labelledby="m07-title">
      <div className={styles.scene} ref={sceneRef}>
        <div className={styles.sceneHeader}>
          <div>
            <p className={styles.eyebrow}>M07 · Disfrute · 1 unidad</p>
            <h2 className={styles.sceneTitle} id="m07-title">La última porción es tuya.</h2>
            <p className={styles.sceneHint}>Miga no decide por la otra persona: acompaña la porción que elija y espera un sí claro.</p>
          </div>
          <div className={styles.characterBadge} aria-label="Miga, personaje que acompaña el reparto"><Miga /></div>
        </div>
        <div className={styles.sceneCanvas}>
          <PortionScene selectedPortion={selectedPortion} prepared={prepared} portionRef={portionRef} migaRef={migaRef} gradientId={gradientId} />
        </div>
        <p className={styles.sceneCaption}>{chosenLabel ? `Miga prepara: ${chosenLabel.toLowerCase()}.` : "Elige una porción para que Miga la acerque."}</p>
        <p className={styles.sceneStatus} role="status" aria-live="polite">
          {prepared ? "Reparto preparado: ahora pueden coordinarlo entre ustedes." : `Estado: ${semanticState.replaceAll("_", " ")}.`}
        </p>
      </div>

      <div className={styles.panel} aria-describedby="m07-panel-intro">
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>Un reparto amable</p>
          <h3>Primero pregunta. Después comparte.</h3>
          <p id="m07-panel-intro">La elección queda en esta sesión: no se envía a restaurantes, proveedores ni a la otra persona.</p>
        </div>

        <fieldset className={styles.portionFieldset}>
          <legend>1. Elige la porción que quieres recibir</legend>
          {M07_PORTIONS.map((portion) => (
            <label className={`${styles.portionOption} ${selectedPortion === portion.id ? styles.portionOptionSelected : ""}`} key={portion.id}>
              <input type="radio" name="m07-portion" value={portion.id} checked={selectedPortion === portion.id} onChange={() => choosePortion(portion.id)} />
              <span className={styles.portionCopy}><strong>{portion.label}</strong><span>{portion.description}</span></span>
            </label>
          ))}
        </fieldset>

        <fieldset className={styles.allergyFieldset}>
          <legend>2. Haz explícitas las alergias o restricciones</legend>
          <div className={styles.allergyOptions}>
            <label className={`${styles.allergyOption} ${allergyState === "none-known" ? styles.allergyOptionSelected : ""}`}>
              <input type="radio" name="m07-allergies" checked={allergyState === "none-known"} onChange={() => chooseAllergyState("none-known")} />
              <span>No conocemos ninguna</span>
            </label>
            <label className={`${styles.allergyOption} ${allergyState === "reported" ? styles.allergyOptionSelected : ""}`}>
              <input type="radio" name="m07-allergies" checked={allergyState === "reported"} onChange={() => chooseAllergyState("reported")} />
              <span>Hay algo que avisar</span>
            </label>
          </div>
          {allergyState === "reported" && (
            <label className={styles.fieldLabel}>
              ¿Qué debe saber quien prepara?
              <textarea className={styles.allergyInput} value={allergyDetails} onChange={(event) => { setAllergyDetails(event.target.value); setConsented(false); setPrepared(false); }} rows={3} maxLength={240} placeholder="Ingrediente o restricción; si no hay certeza, no sirvas todavía." />
            </label>
          )}
        </fieldset>

        <label className={styles.consent}>
          <input type="checkbox" checked={consented} onChange={(event) => { setConsented(event.target.checked); setPrepared(false); }} />
          <span>Confirmo que la persona puede aceptar, cambiar o rechazar esta porción; no se comparte sin preguntarle.</span>
        </label>
        <button className={styles.action} type="button" disabled={!canPrepare} onClick={() => setPrepared(true)}>
          {prepared ? "Reparto preparado ✓" : "Preparar el reparto"}
        </button>
        {prepared && (
          <>
            <p className={styles.localNotice} role="status"><strong>Acuerdo local:</strong> {chosenLabel}. {allergyState === "reported" ? `Aviso registrado: ${allergyDetails.trim()}` : "No se declararon alergias conocidas."} Esto no confirma disponibilidad, reserva ni pago.</p>
            <button className={styles.resetAction} type="button" onClick={() => { setPrepared(false); setConsented(false); }}>Volver a revisar</button>
          </>
        )}
      </div>

      <aside className={styles.planner} aria-labelledby="m07-planner-title">
        <div className={styles.plannerHeader}>
          <div><p className={styles.eyebrow}>Planner del momentito</p><h3 id="m07-planner-title">Que compartir sea fácil y seguro.</h3></div>
          <span className={styles.duration}>{manifest.planner.duration}</span>
        </div>
        <p className={styles.plannerIntro}>Una guía adaptable: el alimento, el lugar y la disponibilidad real deben acordarse entre ustedes.</p>
        <div className={styles.plannerGrid}>
          <dl className={styles.plannerBlock}><dt>Ingredientes</dt><dd><ul className={styles.plannerList}>{manifest.planner.ingredients.map((item) => <li key={item}>{item}</li>)}</ul></dd></dl>
          <dl className={styles.plannerBlock}><dt>Materiales</dt><dd><ul className={styles.plannerList}>{manifest.planner.materials.map((item) => <li key={item}>{item}</li>)}</ul></dd></dl>
          <dl className={styles.plannerBlock}><dt>Preparación</dt><dd><ol className={styles.plannerList}>{manifest.planner.preparation.map((item) => <li key={item}>{item}</li>)}</ol></dd></dl>
          <dl className={styles.plannerBlock}><dt>Alternativas</dt><dd><p><strong>Gratis:</strong> {manifest.planner.freeAlternative}</p><p><strong>Económica:</strong> {manifest.planner.economicAlternative}</p></dd></dl>
        </div>
        <details className={styles.plannerDetails}>
          <summary>Ver modalidades, seguridad y consentimiento</summary>
          <div className={styles.plannerDetailsContent}>
            <dl className={styles.plannerBlock}><dt>En casa</dt><dd>{manifest.planner.atHome}</dd></dl>
            <dl className={styles.plannerBlock}><dt>Al aire libre</dt><dd>{manifest.planner.outdoors}</dd></dl>
            <dl className={styles.plannerBlock}><dt>A distancia</dt><dd>{manifest.planner.remote}</dd></dl>
            <dl className={styles.plannerBlock}><dt>Seguridad</dt><dd>{manifest.planner.safety}</dd></dl>
            <dl className={styles.plannerBlock}><dt>Consentimiento</dt><dd>{manifest.planner.consent}</dd></dl>
          </div>
        </details>
        <span className={styles.stateTag}>Estado de catálogo: {manifest.status}</span>
        <p className={styles.finePrint}>M07 permanece en planificación hasta integrarse en el catálogo y contar con una frontera de redención real. No inventa horarios, precios, negocios ni disponibilidad.</p>
      </aside>
    </section>
  );
}

export default M07Experience;
