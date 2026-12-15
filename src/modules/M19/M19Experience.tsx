"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { gsap } from "gsap";
import {
  canBeginM19,
  canCompleteM19,
  getM19SemanticState,
  getM19Skill,
  M19_MODE_COPY,
  M19_ROLE_COPY,
  M19_SKILLS,
  m19Manifest,
  toggleM19Step,
  type M19ContextMode,
  type M19Phase,
  type M19Role,
  type M19SkillId,
} from "./manifest";
import styles from "./M19Experience.module.css";

function PlannerList({ title, items, ordered = false }: { title: string; items: readonly string[]; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <section className={styles.plannerCard}>
      <h4>{title}</h4>
      <List>{items.map((item) => <li key={item}>{item}</li>)}</List>
    </section>
  );
}

function M19Scene({
  momoRef,
  pipoRef,
  pencilRef,
}: {
  momoRef: React.RefObject<SVGGElement | null>;
  pipoRef: React.RefObject<SVGGElement | null>;
  pencilRef: React.RefObject<SVGPathElement | null>;
}) {
  return (
    <svg className={styles.sceneSvg} viewBox="0 0 640 360" role="img" aria-label="Momo y Pipo comparten un lápiz sobre una tarjeta de tres pasos">
      <ellipse className={styles.sceneShadow} cx="320" cy="308" rx="222" ry="22" />
      <path className={styles.stepPath} d="M178 238 C250 178 330 256 412 198" fill="none" stroke="#d88e52" strokeWidth="7" strokeLinecap="round" strokeDasharray="5 17" opacity=".48" />
      <g ref={momoRef} className={styles.character} aria-hidden="true">
        <path d="M118 168c-30-33-27-92 17-110 36-15 79 5 88 47 8 39-14 74-50 83-19 5-40-1-55-20Z" fill="#fff0d8" stroke="#3f3330" strokeWidth="6" />
        <path d="M148 70c-8-29 18-50 42-41 23 8 29 35 13 54-17-9-36-13-55-13Z" fill="#f2c783" stroke="#3f3330" strokeWidth="5" />
        <ellipse cx="159" cy="122" rx="8" ry="13" fill="#3f3330" />
        <ellipse cx="196" cy="118" rx="8" ry="13" fill="#3f3330" />
        <path d="M168 143c9 10 19 10 28-1" fill="none" stroke="#3f3330" strokeWidth="5" strokeLinecap="round" />
        <circle cx="139" cy="146" r="11" fill="#ef9b8f" opacity=".7" />
        <path d="M143 183c-17 24-21 46-14 67M210 182c18 22 23 43 17 66" fill="none" stroke="#3f3330" strokeWidth="13" strokeLinecap="round" />
        <path d="M138 216c-13 19-29 27-46 25M217 218c17 15 31 20 47 15" fill="none" stroke="#3f3330" strokeWidth="10" strokeLinecap="round" />
        <path d="M130 176c25 14 58 15 85 0" fill="none" stroke="#ce5c58" strokeWidth="13" strokeLinecap="round" />
      </g>
      <g ref={pipoRef} className={styles.character} aria-hidden="true">
        <path d="M436 170c-22-41-5-90 35-108 39-18 83 6 88 49 6 42-20 77-59 86-27 6-50-4-64-27Z" fill="#bfe0cd" stroke="#3f3330" strokeWidth="6" />
        <path d="M458 75c13-27 50-36 72-13 13 14 13 35 3 50-19-13-44-20-75-15Z" fill="#e0a46b" stroke="#3f3330" strokeWidth="5" />
        <ellipse cx="466" cy="121" rx="8" ry="13" fill="#3f3330" />
        <ellipse cx="503" cy="122" rx="8" ry="13" fill="#3f3330" />
        <path d="M475 145c8 7 18 7 26 0" fill="none" stroke="#3f3330" strokeWidth="5" strokeLinecap="round" />
        <circle cx="521" cy="148" r="11" fill="#ef9b8f" opacity=".7" />
        <path d="M452 184c-17 23-19 45-12 65M516 184c16 24 19 45 12 66" fill="none" stroke="#3f3330" strokeWidth="13" strokeLinecap="round" />
        <path d="M447 217c-16 14-30 20-46 16M523 216c17 18 31 25 48 22" fill="none" stroke="#3f3330" strokeWidth="10" strokeLinecap="round" />
        <path d="M445 174c25 14 58 15 83 2" fill="none" stroke="#5f9f97" strokeWidth="13" strokeLinecap="round" />
      </g>
      <path ref={pencilRef} className={styles.pencil} d="M275 208 369 160l13 25-94 48-21 2Z" fill="#f0b65e" stroke="#3f3330" strokeWidth="5" strokeLinejoin="round" />
      <path d="m369 160 16-9-3 20Z" fill="#f5dfbf" stroke="#3f3330" strokeWidth="4" strokeLinejoin="round" />
      <circle className={styles.spark} cx="319" cy="90" r="7" />
      <path className={styles.spark} d="m319 66 4 13 13 4-13 4-4 13-4-13-13-4 13-4ZM350 102l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" />
    </svg>
  );
}

export function M19Experience() {
  const instanceId = useId().replace(/:/g, "");
  const titleId = `m19-title-${instanceId}`;
  const plannerId = `m19-planner-${instanceId}`;
  const [skillId, setSkillId] = useState<M19SkillId | null>(null);
  const [role, setRole] = useState<M19Role | null>(null);
  const [phase, setPhase] = useState<M19Phase>("idle");
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [consent, setConsent] = useState(false);
  const [plannerMode, setPlannerMode] = useState<M19ContextMode>("home");
  const [reducedMotion, setReducedMotion] = useState(true);
  const sceneRef = useRef<HTMLDivElement>(null);
  const momoRef = useRef<SVGGElement>(null);
  const pipoRef = useRef<SVGGElement>(null);
  const pencilRef = useRef<SVGPathElement>(null);
  const skill = skillId ? getM19Skill(skillId) : undefined;
  const allStepsComplete = Boolean(skill && completedSteps.length === skill.steps.length);
  const semanticState = getM19SemanticState({
    phase,
    skillSelected: Boolean(skill),
    roleSelected: Boolean(role),
    consent,
    completedSteps: completedSteps.length,
    totalSteps: skill?.steps.length ?? 0,
    reducedMotion,
  });
  const stepsVisible = phase === "steps-revealed" || phase === "practicing" || phase === "practice-complete";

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
      if (momoRef.current) gsap.set(momoRef.current, { transformOrigin: "50% 80%" });
      if (pipoRef.current) gsap.set(pipoRef.current, { transformOrigin: "50% 80%" });
      if (pencilRef.current) gsap.set(pencilRef.current, { transformOrigin: "50% 50%" });
      if (!reducedMotion) {
        if (momoRef.current) gsap.to(momoRef.current, { y: -4, rotation: -1, duration: 2.4, ease: "sine.inOut", repeat: 1, yoyo: true });
        if (pipoRef.current) gsap.to(pipoRef.current, { y: -5, rotation: 1, duration: 2.2, ease: "sine.inOut", repeat: 1, yoyo: true, delay: 0.35 });
        if (pencilRef.current) gsap.to(pencilRef.current, { rotation: 3, duration: 1.8, ease: "sine.inOut", repeat: 1, yoyo: true, delay: 0.2 });
      }
    }, sceneRef);
    return () => context.revert();
  }, [reducedMotion]);

  const chooseSkill = (nextSkillId: M19SkillId) => {
    if (nextSkillId === skillId) return;
    setSkillId(nextSkillId);
    setRole(null);
    setPhase("skill-selected");
    setCompletedSteps([]);
    setConsent(false);
  };

  const chooseRole = (nextRole: M19Role) => {
    if (!skill || nextRole === role) return;
    setRole(nextRole);
    setPhase("role-selected");
    setCompletedSteps([]);
    setConsent(false);
  };

  const revealSteps = () => {
    if (!skill || !role) return;
    setPhase("steps-revealed");
  };

  const startPractice = () => {
    if (!canBeginM19({ skill, role, consent, phase })) return;
    setPhase("practicing");
  };

  const toggleStep = (stepIndex: number) => {
    if (!consent || phase !== "practicing") return;
    setCompletedSteps((current) => toggleM19Step(current, stepIndex));
  };

  const closePractice = () => {
    if (!canCompleteM19({ skill, completedSteps, consent, phase })) return;
    setPhase("practice-complete");
  };

  const updateConsent = (nextConsent: boolean) => {
    setConsent(nextConsent);
    if (!nextConsent && phase === "practice-complete") setPhase("practicing");
  };

  const reset = () => {
    setSkillId(null);
    setPlannerMode("home");
    setRole(null);
    setPhase("idle");
    setCompletedSteps([]);
    setConsent(false);
  };

  return (
    <section className={styles.root} data-state={semanticState} data-reduced-motion={reducedMotion} aria-labelledby={titleId}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>M19 · Aprender</p>
        <h2 className={styles.title} id={titleId}>Te enseño mi <em>pequeño superpoder.</em></h2>
        <p className={styles.lede}>Una habilidad pequeña puede ser una forma muy grande de acercarnos. Aquí nadie examina a nadie. Elegimos, probamos y paramos cuando queramos.</p>
      </div>

      <div className={styles.workspace} ref={sceneRef}>
        <div className={styles.scene}>
          <div className={styles.sceneTopline}>
            <span>{skill ? `${skill.title} · ${role ? M19_ROLE_COPY[role].label : "elige un rol"}` : "La tarjeta espera una habilidad"}</span>
            <span className={styles.stateBadge} data-state={semanticState}>{phase === "practice-complete" ? "¡Lo lograron!" : `${completedSteps.length}/3 pasos`}</span>
          </div>
          <M19Scene momoRef={momoRef} pipoRef={pipoRef} pencilRef={pencilRef} />
          <p className={styles.sceneHint} role="status" aria-live="polite">
            {!skill ? "Primero elige algo sencillo para compartir." : !role ? "Ahora decide si quieres enseñar o aprender." : stepsVisible ? `${completedSteps.length} de ${skill.steps.length} pasos practicados.` : "Los tres pasos están listos para descubrirse."}
          </p>
        </div>

        <div className={styles.controls}>
          <section className={styles.controlSection} aria-labelledby={`${titleId}-skill`}>
            <p className={styles.eyebrow}>1 · Elige la habilidad</p>
            <h3 id={`${titleId}-skill`}>¿Qué pequeño superpoder quieren compartir?</h3>
            <div className={styles.choiceGrid} role="group" aria-label="Habilidades disponibles">
              {M19_SKILLS.map((candidate) => (
                <button
                  className={`${styles.choiceButton} ${skillId === candidate.id ? styles.choiceButtonActive : ""}`}
                  key={candidate.id}
                  type="button"
                  aria-pressed={skillId === candidate.id}
                  onClick={() => chooseSkill(candidate.id)}
                >
                  <strong>{candidate.title}</strong>
                  <span>{candidate.description}</span>
                </button>
              ))}
            </div>
          </section>

          {skill && (
            <section className={styles.controlSection} aria-labelledby={`${titleId}-role`}>
              <p className={styles.eyebrow}>2 · Elige el intercambio</p>
              <h3 id={`${titleId}-role`}>¿Quién lleva la batuta esta vez?</h3>
              <div className={styles.roleGrid} role="group" aria-label="Rol de la práctica">
                {(Object.keys(M19_ROLE_COPY) as M19Role[]).map((candidate) => (
                  <button
                    className={`${styles.roleButton} ${role === candidate ? styles.roleButtonActive : ""}`}
                    key={candidate}
                    type="button"
                    aria-pressed={role === candidate}
                    onClick={() => chooseRole(candidate)}
                  >
                    <strong>{M19_ROLE_COPY[candidate].label}</strong>
                    <span>{M19_ROLE_COPY[candidate].description}</span>
                  </button>
                ))}
              </div>
              {role && phase === "role-selected" && (
                <button className={styles.primaryButton} type="button" onClick={revealSteps}>Ver los tres pasos</button>
              )}
            </section>
          )}

          {skill && role && stepsVisible && (
            <section className={styles.controlSection} aria-labelledby={`${titleId}-practice`}>
              <div className={styles.sectionHeading}>
                <div>
                  <p className={styles.eyebrow}>3 · Practiquen</p>
                  <h3 id={`${titleId}-practice`}>Un paso a la vez, sin nota final.</h3>
                </div>
                <span className={styles.progress}>{completedSteps.length}/{skill.steps.length}</span>
              </div>
              <p className={styles.fallback}><strong>Para esta práctica</strong> · {skill.materials.join(" · ")}. {skill.safety}</p>
              <ol className={styles.stepsList} aria-label={`Pasos para ${skill.title}`}>
                {skill.steps.map((step, index) => {
                  const completed = completedSteps.includes(index);
                  return (
                    <li className={`${styles.step} ${completed ? styles.stepComplete : ""}`} key={step}>
                      <button type="button" className={styles.stepButton} aria-pressed={completed} disabled={!consent || phase !== "practicing"} onClick={() => toggleStep(index)}>
                        <span className={styles.stepNumber} aria-hidden="true">{completed ? "✓" : index + 1}</span>
                        <span>{step}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <label className={styles.consent}>
                <input type="checkbox" checked={consent} onChange={(event) => updateConsent(event.target.checked)} />
                <span>Acepto practicar este intercambio ahora. Puedo pausar, cambiar de rol o retirar mi consentimiento sin dar explicaciones.</span>
              </label>
              <p className={styles.status} role="status" aria-live="polite">
                {!consent
                  ? phase === "practicing" ? "Consentimiento retirado. La práctica queda en pausa." : "Si ambos quieren practicar, marca la casilla para empezar."
                  : phase === "steps-revealed" ? "Ya pueden comenzar."
                  : phase === "practice-complete" ? "Práctica terminada en esta tarjeta."
                  : allStepsComplete ? "Ya practicaron los tres pasos. Pueden cerrar la práctica."
                  : `Marca cada paso al practicarlo. Llevan ${completedSteps.length} de ${skill.steps.length}.`}
              </p>
              <div className={styles.actions}>
                {phase === "steps-revealed" && <button className={styles.primaryButton} type="button" onClick={startPractice} disabled={!consent}>Comenzar práctica</button>}
                {phase === "practicing" && <button className={styles.primaryButton} type="button" onClick={closePractice} disabled={!canCompleteM19({ skill, completedSteps, consent, phase })}>Cerrar la práctica</button>}
                {phase === "practice-complete" && <span className={styles.completeBadge}>Práctica completa</span>}
                <button className={styles.secondaryButton} type="button" onClick={reset}>Elegir otra habilidad</button>
              </div>
              <p className={styles.fallback}>Pueden mirar sin participar o repetir un paso. Si cambian de habilidad o de rol, la práctica empieza de nuevo.</p>
            </section>
          )}
        </div>
      </div>

      <aside className={styles.planner} id={plannerId} aria-labelledby={`${plannerId}-title`}>
        <div className={styles.plannerHeading}>
          <div>
            <p className={styles.eyebrow}>Antes de practicar</p>
            <h3 id={`${plannerId}-title`}>Que compartir también sea sencillo.</h3>
          </div>
          <span className={styles.duration}>{m19Manifest.planner.duration}</span>
        </div>
        <div className={styles.modePicker} role="group" aria-label="Modalidad del momentito">
          {(Object.keys(M19_MODE_COPY) as M19ContextMode[]).map((mode) => (
            <button className={`${styles.modeButton} ${plannerMode === mode ? styles.modeButtonActive : ""}`} key={mode} type="button" aria-pressed={plannerMode === mode} onClick={() => setPlannerMode(mode)}>{M19_MODE_COPY[mode].label}</button>
          ))}
        </div>
        <p className={styles.modePanel} role="status">{M19_MODE_COPY[plannerMode].description}</p>
        <div className={styles.plannerGrid}>
          <PlannerList title="Ingredientes" items={m19Manifest.planner.ingredients} />
          <PlannerList title="Materiales" items={m19Manifest.planner.materials} />
          <PlannerList title="Preparación" items={m19Manifest.planner.preparation} ordered />
          <section className={styles.plannerCard}><h4>Alternativas</h4><p><strong>Gratis:</strong> {m19Manifest.planner.freeAlternative}</p><p><strong>Económica:</strong> {m19Manifest.planner.economicAlternative}</p></section>
          <section className={styles.plannerCard}><h4>Modalidades</h4><p><strong>Casa:</strong> {m19Manifest.planner.atHome}</p><p><strong>Exterior:</strong> {m19Manifest.planner.outdoors}</p><p><strong>Remoto:</strong> {m19Manifest.planner.remote}</p></section>
          <section className={`${styles.plannerCard} ${styles.plannerCardSafety}`}><h4>Seguridad y consentimiento</h4><p><strong>Seguridad:</strong> {m19Manifest.planner.safety}</p><p><strong>Consentimiento:</strong> {m19Manifest.planner.consent}</p></section>
        </div>
        <p className={styles.localNote}>La práctica se queda en esta tarjeta. No se crean cuentas ni se graba o envía contenido.</p>
      </aside>
    </section>
  );
}

export default M19Experience;
