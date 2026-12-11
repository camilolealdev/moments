"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { gsap } from "gsap";
import {
  canSetM22Reminder,
  getM22SemanticState,
  getM22Seed,
  M22_CARE_STEPS,
  M22_CONTEXT_COPY,
  M22_SEEDS,
  M22_STAGES,
  m22Manifest,
  toggleM22CareStep,
  type M22ContextMode,
  type M22Phase,
  type M22SeedId,
  type M22StageId,
} from "./manifest";
import styles from "./M22Experience.module.css";

function PlannerList({ title, items, ordered = false }: { title: string; items: readonly string[]; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <section className={styles.plannerCard}>
      <h4>{title}</h4>
      <List>{items.map((item) => <li key={item}>{item}</li>)}</List>
    </section>
  );
}

function GrowthScene({
  momoRef,
  nubiRef,
  growthRef,
  leafRef,
  stageIndex,
}: {
  momoRef: React.RefObject<SVGGElement | null>;
  nubiRef: React.RefObject<SVGGElement | null>;
  growthRef: React.RefObject<SVGGElement | null>;
  leafRef: React.RefObject<SVGPathElement | null>;
  stageIndex: number;
}) {
  return (
    <svg className={styles.sceneSvg} viewBox="0 0 640 370" role="img" aria-label="Momo y Nubi acompañan el crecimiento de una semilla">
      <rect className={styles.sceneSky} x="16" y="16" width="608" height="338" rx="38" />
      <circle className={styles.sun} cx="520" cy="83" r="38" />
      <path className={styles.cloud} d="M75 105c10-24 47-27 62-4 18-14 51-4 54 21H63c-3-8 1-14 12-17Z" />
      <path className={styles.ground} d="M76 286c118-39 214-41 319-6 72 24 132 25 177-7" />
      <ellipse className={styles.shadow} cx="320" cy="316" rx="224" ry="18" />

      <g ref={growthRef} className={styles.growth} data-stage={stageIndex} aria-hidden="true">
        <path className={styles.pot} d="M273 250h94l-12 64h-70Z" />
        <path className={styles.soil} d="M267 252c22-16 86-16 106 0-18 16-87 16-106 0Z" />
        <path className={styles.stem} d="M320 250v-83" />
        <path ref={leafRef} className={styles.leaf} d="M320 208c-40-29-70-15-73 19 29 9 54 2 73-19Zm0-33c27-35 56-33 69-7-18 24-42 30-69 7Z" />
        <circle className={styles.seed} cx="320" cy="248" r="15" />
      </g>

      <g ref={momoRef} className={styles.character} aria-hidden="true">
        <path d="M109 253c-24 21-42 24-58 12 12-17 29-25 51-27M198 253c24 21 42 24 58 12-12-17-29-25-51-27" fill="none" stroke="#35443d" strokeLinecap="round" strokeWidth="10" />
        <path d="M101 137c0-57 27-89 61-89s61 32 61 89v62c0 39-22 62-61 62s-61-23-61-62Z" fill="#fff0d8" stroke="#35443d" strokeWidth="6" />
        <path d="M120 77c22-35 62-36 84 0" fill="none" stroke="#d35f61" strokeLinecap="round" strokeWidth="14" />
        <ellipse cx="139" cy="137" rx="9" ry="13" fill="#35443d" /><ellipse cx="185" cy="137" rx="9" ry="13" fill="#35443d" />
        <circle cx="123" cy="167" r="12" fill="#e8a3a7" opacity=".72" /><circle cx="201" cy="167" r="12" fill="#e8a3a7" opacity=".72" />
        <path d="M143 185c12 10 27 10 39 0" fill="none" stroke="#35443d" strokeLinecap="round" strokeWidth="5" />
        <path d="M118 205c22 14 65 14 87 0" fill="none" stroke="#d35f61" strokeLinecap="round" strokeWidth="14" />
      </g>

      <g ref={nubiRef} className={styles.character} aria-hidden="true">
        <path d="M441 258c-18 17-34 20-49 10 9-14 24-22 42-23M544 258c19 17 34 20 49 10-9-14-24-22-42-23" fill="none" stroke="#30575a" strokeLinecap="round" strokeWidth="9" />
        <path d="M432 151c0-48 25-77 61-77s61 29 61 77v57c0 35-25 57-61 57s-61-22-61-57Z" fill="#c9e6e1" stroke="#30575a" strokeWidth="6" />
        <path d="M452 103c25-25 58-26 82 0" fill="none" stroke="#e0a46b" strokeLinecap="round" strokeWidth="13" />
        <ellipse cx="467" cy="149" rx="8" ry="12" fill="#30575a" /><ellipse cx="513" cy="149" rx="8" ry="12" fill="#30575a" />
        <circle cx="453" cy="177" r="11" fill="#ef9b8f" opacity=".7" /><circle cx="527" cy="177" r="11" fill="#ef9b8f" opacity=".7" />
        <path d="M470 197c12 8 25 8 37 0" fill="none" stroke="#30575a" strokeLinecap="round" strokeWidth="5" />
        <path d="M451 215c21 13 62 13 84 0" fill="none" stroke="#5f9f97" strokeLinecap="round" strokeWidth="14" />
      </g>

      <path className={styles.sparkle} d="m320 74 5 16 16 5-16 5-5 16-5-16-16-5 16-5ZM383 110l3 10 10 3-10 3-3 10-3-10-10-3 10-3Z" />
    </svg>
  );
}

export function M22Experience() {
  const instanceId = useId().replace(/:/g, "");
  const titleId = `m22-title-${instanceId}`;
  const plannerId = `m22-planner-${instanceId}`;
  const [seedId, setSeedId] = useState<M22SeedId | null>(null);
  const [stageId, setStageId] = useState<M22StageId>("seed");
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [consent, setConsent] = useState(false);
  const [reminderPrepared, setReminderPrepared] = useState(false);
  const [phase, setPhase] = useState<M22Phase>("idle");
  const [contextMode, setContextMode] = useState<M22ContextMode>("home");
  const [reducedMotion, setReducedMotion] = useState(false);
  const sceneRef = useRef<HTMLDivElement>(null);
  const momoRef = useRef<SVGGElement>(null);
  const nubiRef = useRef<SVGGElement>(null);
  const growthRef = useRef<SVGGElement>(null);
  const leafRef = useRef<SVGPathElement>(null);
  const seed = seedId ? getM22Seed(seedId) : undefined;
  const selectedStage = M22_STAGES.find((stage) => stage.id === stageId) ?? M22_STAGES[0];
  const semanticState = getM22SemanticState({
    phase,
    seedSelected: Boolean(seed),
    completedSteps: completedSteps.length,
    totalSteps: M22_CARE_STEPS.length,
    consent,
    reminderPrepared,
    reducedMotion,
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener?.("change", updatePreference);
    return () => mediaQuery.removeEventListener?.("change", updatePreference);
  }, []);

  useEffect(() => {
    if (!sceneRef.current) return;
    const context = gsap.context(() => {
      gsap.set([momoRef.current, nubiRef.current, growthRef.current].filter(Boolean), { transformOrigin: "50% 80%" });
      if (!reducedMotion) {
        if (momoRef.current) gsap.to(momoRef.current, { y: -4, rotation: -1, duration: 2.6, ease: "sine.inOut", repeat: -1, yoyo: true });
        if (nubiRef.current) gsap.to(nubiRef.current, { y: -5, rotation: 1, duration: 2.9, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 0.25 });
        if (growthRef.current) gsap.to(growthRef.current, { y: -3, duration: 2.2, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 0.4 });
        if (leafRef.current) gsap.to(leafRef.current, { rotation: 2, duration: 1.8, ease: "sine.inOut", repeat: -1, yoyo: true, transformOrigin: "50% 75%" });
      }
    }, sceneRef);
    return () => context.revert();
  }, [reducedMotion]);

  const chooseSeed = (nextSeedId: M22SeedId) => {
    setSeedId(nextSeedId);
    setStageId("seed");
    setCompletedSteps([]);
    setConsent(false);
    setReminderPrepared(false);
    setPhase("seed-selected");
  };

  const toggleCare = (stepIndex: number) => {
    if (!seed || reminderPrepared) return;
    const next = toggleM22CareStep(completedSteps, stepIndex);
    setCompletedSteps(next);
    setPhase(next.length === M22_CARE_STEPS.length ? "consent-pending" : next.length > 0 ? "care-plan" : "seed-selected");
  };

  const updateConsent = (nextConsent: boolean) => {
    setConsent(nextConsent);
    if (!nextConsent) {
      setReminderPrepared(false);
      setPhase(seed ? "revoked" : "idle");
    } else if (seed && completedSteps.length === M22_CARE_STEPS.length) {
      setPhase("ready");
    }
  };

  const prepareReminder = () => {
    if (!canSetM22Reminder({ seed, completedSteps, consent })) return;
    setReminderPrepared(true);
    setPhase("reminder-set");
  };

  const revokeConsent = () => updateConsent(false);

  return (
    <section className={styles.root} data-state={semanticState} aria-labelledby={titleId}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>M22 · Cuidado · 1 unidad</p>
        <h2 className={styles.title} id={titleId}>Planta algo para <em>mañana.</em></h2>
        <p className={styles.lede}>Una semilla puede ser una promesa pequeña, pero no tiene que convertirse en una obligación. Elige un símbolo, acuerda un cuidado y mira qué pasa sin exigirle resultados.</p>
        <p className={styles.localNote}>Propuesta local: el recordatorio es texto temporal en esta vista. No programa notificaciones, no persiste datos y no contacta a nadie.</p>
      </div>

      <div className={styles.workspace} ref={sceneRef}>
        <div className={styles.scene}>
          <div className={styles.sceneTopline}>
            <span>{seed ? `${seed.label} · ${selectedStage.label}` : "La tierra espera una posibilidad"}</span>
            <span className={styles.stateBadge}>{semanticState.replaceAll("-", " ")}</span>
          </div>
          <GrowthScene momoRef={momoRef} nubiRef={nubiRef} growthRef={growthRef} leafRef={leafRef} stageIndex={M22_STAGES.findIndex((stage) => stage.id === stageId)} />
          <p className={styles.sceneHint} role="status" aria-live="polite">
            {!seed ? "Primero elige qué quieres cuidar." : `${selectedStage.label}: ${selectedStage.description}`}
          </p>
          <p className={styles.fallback}><strong>Ruta textual:</strong> elige una opción, recorre las etapas, marca cuatro pasos y prepara un recordatorio sin notificaciones. {reducedMotion ? "Movimiento reducido activado; nada depende de la animación." : "La escena animada es decorativa."}</p>
        </div>

        <div className={styles.controls}>
          <section className={styles.controlSection} aria-labelledby={`${titleId}-seed`}>
            <p className={styles.eyebrow}>1 · Elige la posibilidad</p>
            <h3 id={`${titleId}-seed`}>¿Qué quieres plantar para mañana?</h3>
            <div className={styles.choiceGrid} role="group" aria-label="Opciones de semilla o símbolo">
              {M22_SEEDS.map((candidate) => (
                <button className={`${styles.choiceButton} ${seedId === candidate.id ? styles.choiceButtonActive : ""}`} key={candidate.id} type="button" aria-pressed={seedId === candidate.id} onClick={() => chooseSeed(candidate.id)}>
                  <strong>{candidate.label}</strong>
                  <span>{candidate.description}</span>
                </button>
              ))}
            </div>
            {seed && <p className={styles.inlineNote} role="status">{seed.note}</p>}
          </section>

          {seed && (
            <section className={styles.controlSection} aria-labelledby={`${titleId}-stages`}>
              <div className={styles.sectionHeading}>
                <div><p className={styles.eyebrow}>2 · Mira las etapas</p><h3 id={`${titleId}-stages`}>Crecer también puede ser esperar.</h3></div>
                <span className={styles.progress}>{M22_STAGES.findIndex((stage) => stage.id === stageId) + 1}/{M22_STAGES.length}</span>
              </div>
              <div className={styles.stageGrid} role="group" aria-label="Etapas simbólicas de crecimiento">
                {M22_STAGES.map((stage) => (
                  <button className={`${styles.stageButton} ${stageId === stage.id ? styles.stageButtonActive : ""}`} key={stage.id} type="button" aria-pressed={stageId === stage.id} onClick={() => setStageId(stage.id)}>
                    <strong>{stage.label}</strong><span>{stage.cue}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {seed && (
            <section className={styles.controlSection} aria-labelledby={`${titleId}-care`}>
              <div className={styles.sectionHeading}>
                <div><p className={styles.eyebrow}>3 · Prepara el cuidado</p><h3 id={`${titleId}-care`}>Cuatro pasos, sin prometer una flor.</h3></div>
                <span className={styles.progress}>{completedSteps.length}/{M22_CARE_STEPS.length}</span>
              </div>
              <ol className={styles.stepsList} aria-label="Pasos locales de cuidado">
                {M22_CARE_STEPS.map((step, index) => {
                  const completed = completedSteps.includes(index);
                  return (
                    <li className={`${styles.step} ${completed ? styles.stepComplete : ""}`} key={step}>
                      <button className={styles.stepButton} type="button" aria-pressed={completed} disabled={reminderPrepared} onClick={() => toggleCare(index)}>
                        <span className={styles.stepNumber}>{completed ? "✓" : index + 1}</span><span>{step}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <label className={styles.consent}>
                <input type="checkbox" checked={consent} onChange={(event) => updateConsent(event.target.checked)} />
                <span>Confirmo que este cuidado es voluntario, que puedo pausarlo y que el recordatorio no será una notificación real.</span>
              </label>
              <p className={styles.status} role="status" aria-live="polite">
                {!consent ? "El consentimiento sigue pendiente y nada se prepara fuera de esta vista." : completedSteps.length < M22_CARE_STEPS.length ? `Faltan ${M22_CARE_STEPS.length - completedSteps.length} pasos para preparar el gesto.` : reminderPrepared ? "Recordatorio textual listo en esta vista; no se guardó ni se programó." : "Todo listo para preparar un recordatorio local."}
              </p>
              <div className={styles.actions}>
                <button className={styles.primaryButton} type="button" onClick={prepareReminder} disabled={!canSetM22Reminder({ seed, completedSteps, consent }) || reminderPrepared}>{reminderPrepared ? "Recordatorio preparado" : "Preparar recordatorio textual"}</button>
                {reminderPrepared && <button className={styles.secondaryButton} type="button" onClick={revokeConsent}>Revocar consentimiento</button>}
              </div>
              {reminderPrepared && <p className={styles.reminder} role="status" aria-live="polite"><strong>Mañana:</strong> mirar o tocar con cuidado si corresponde, observar sin exigir y decidir de nuevo. Este texto desaparece al salir o revocar el consentimiento.</p>}
            </section>
          )}
        </div>
      </div>

      <aside className={styles.planner} id={plannerId} aria-labelledby={`${plannerId}-title`}>
        <div className={styles.plannerHeading}>
          <div><p className={styles.eyebrow}>Planner completo</p><h3 id={`${plannerId}-title`}>Cuidar sin controlar.</h3></div>
          <span className={styles.duration}>{m22Manifest.planner.duration}</span>
        </div>
        <div className={styles.modePicker} role="group" aria-label="Modalidad del momentito">
          {(Object.keys(M22_CONTEXT_COPY) as M22ContextMode[]).map((mode) => (
            <button className={`${styles.modeButton} ${contextMode === mode ? styles.modeButtonActive : ""}`} key={mode} type="button" aria-pressed={contextMode === mode} onClick={() => setContextMode(mode)}>{M22_CONTEXT_COPY[mode].label}</button>
          ))}
        </div>
        <p className={styles.modePanel} role="status">{M22_CONTEXT_COPY[contextMode].description}</p>
        <div className={styles.plannerGrid}>
          <PlannerList title="Ingredientes" items={m22Manifest.planner.ingredients} />
          <PlannerList title="Materiales" items={m22Manifest.planner.materials} />
          <PlannerList title="Preparación" items={m22Manifest.planner.preparation} ordered />
          <section className={styles.plannerCard}><h4>Alternativas</h4><p><strong>Gratis:</strong> {m22Manifest.planner.freeAlternative}</p><p><strong>Económica:</strong> {m22Manifest.planner.economicAlternative}</p></section>
          <section className={styles.plannerCard}><h4>Modalidades</h4><p><strong>Casa:</strong> {m22Manifest.planner.atHome}</p><p><strong>Exterior:</strong> {m22Manifest.planner.outdoors}</p><p><strong>Remoto:</strong> {m22Manifest.planner.remote}</p></section>
          <section className={`${styles.plannerCard} ${styles.plannerCardSafety}`}><h4>Seguridad y consentimiento</h4><p><strong>Seguridad:</strong> {m22Manifest.planner.safety}</p><p><strong>Consentimiento:</strong> {m22Manifest.planner.consent}</p></section>
        </div>
      </aside>
    </section>
  );
}

export default M22Experience;
