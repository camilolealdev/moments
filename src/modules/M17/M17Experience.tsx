"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { gsap } from "gsap";
import {
  assignM17Step,
  canCloseM17Checklist,
  getM17SemanticState,
  getM17Task,
  M17_ASSIGNEE_COPY,
  M17_CONTEXT_COPY,
  M17_TASKS,
  m17Manifest,
  toggleM17Step,
  type M17Assignee,
  type M17ContextMode,
  type M17HelpMode,
  type M17Phase,
} from "./manifest";
import styles from "./M17Experience.module.css";

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

function MomoHelpingScene({
  handsRef,
  sparkleRefs,
}: {
  handsRef: React.RefObject<SVGGElement | null>;
  sparkleRefs: React.MutableRefObject<(SVGGElement | null)[]>;
}) {
  return (
    <svg className={styles.sceneSvg} viewBox="0 0 640 390" role="img" aria-label="Momo y Pipo convierten una lista de tareas en pequeños pasos">
      <defs>
        <linearGradient id="m17Sky" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#fff0d7" />
          <stop offset="1" stopColor="#dceee5" />
        </linearGradient>
        <linearGradient id="m17Momo" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#fff8e7" />
          <stop offset="1" stopColor="#f3dcb7" />
        </linearGradient>
      </defs>
      <rect x="16" y="16" width="608" height="358" rx="36" fill="url(#m17Sky)" />
      <path d="M52 306c118-54 194-49 282-12 101 43 173 32 254-15" fill="none" stroke="#ffffffb3" strokeWidth="20" strokeLinecap="round" />
      <ellipse cx="320" cy="329" rx="190" ry="20" fill="#3b594333" />
      <g ref={handsRef} aria-hidden="true">
        <path d="M210 244c-48 6-73 27-85 47 29 15 63 9 96-21" fill="none" stroke="#3d3046" strokeWidth="10" strokeLinecap="round" />
        <path d="M430 244c48 6 73 27 85 47-29 15-63 9-96-21" fill="none" stroke="#3d3046" strokeWidth="10" strokeLinecap="round" />
        <path d="M212 240c-20 11-34 30-42 49" fill="none" stroke="#e19b61" strokeWidth="13" strokeLinecap="round" />
        <path d="M428 240c20 11 34 30 42 49" fill="none" stroke="#e19b61" strokeWidth="13" strokeLinecap="round" />
      </g>
      <g>
        <path d="M211 169c0-49 22-80 58-80s58 31 58 80v55c0 33-20 54-58 54s-58-21-58-54Z" fill="url(#m17Momo)" stroke="#3d3046" strokeWidth="6" />
        <ellipse cx="244" cy="164" rx="9" ry="13" fill="#3d3046" /><ellipse cx="294" cy="164" rx="9" ry="13" fill="#3d3046" />
        <circle cx="226" cy="193" r="12" fill="#eda59a" opacity=".75" /><circle cx="313" cy="193" r="12" fill="#eda59a" opacity=".75" />
        <path d="M246 214c13 9 28 9 41 0" fill="none" stroke="#3d3046" strokeWidth="5" strokeLinecap="round" />
        <path d="M226 103c24-28 61-29 85 0" fill="none" stroke="#d35f61" strokeWidth="13" strokeLinecap="round" />
      </g>
      <g>
        <path d="M369 177c0-39 17-63 45-63s45 24 45 63v44c0 27-16 44-45 44s-45-17-45-44Z" fill="#c7e3dc" stroke="#3d3046" strokeWidth="6" />
        <ellipse cx="395" cy="172" rx="7" ry="10" fill="#3d3046" /><ellipse cx="433" cy="172" rx="7" ry="10" fill="#3d3046" />
        <path d="M395 207c10 7 20 7 30 0" fill="none" stroke="#3d3046" strokeWidth="4" strokeLinecap="round" />
        <path d="M380 120c20-17 39-18 67 0" fill="none" stroke="#e19b61" strokeWidth="10" strokeLinecap="round" />
      </g>
      <g className={styles.checklistPaper} aria-hidden="true">
        <rect x="263" y="269" width="114" height="54" rx="9" fill="#fffdf8" stroke="#3d3046" strokeWidth="4" transform="rotate(-4 263 269)" />
        <path d="m279 287 6 6 11-13m9 3h47m-53 17 6 6 11-13m9 3h30" fill="none" stroke="#6b9f80" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {[0, 1, 2].map((index) => (
        <g
          key={index}
          ref={(node) => { sparkleRefs.current[index] = node; }}
          className={styles.sparkle}
          aria-hidden="true"
          transform={`translate(${index === 0 ? 126 : index === 1 ? 507 : 331} ${index === 0 ? 104 : index === 1 ? 119 : 63})`}
        >
          <path d="m0-13 4 9 9 4-9 4-4 9-4-9-9-4 9-4Z" fill={index === 1 ? "#e19b61" : "#fff8e7"} stroke="#3d3046" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}

function PlannerList({ title, items, ordered = false }: { title: string; items: string[]; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <section className={styles.plannerCard}>
      <h4>{title}</h4>
      <List>{items.map((item) => <li key={item}>{item}</li>)}</List>
    </section>
  );
}

export function M17Experience() {
  const instanceId = useId().replace(/:/g, "");
  const titleId = `m17-title-${instanceId}`;
  const checklistId = `m17-checklist-${instanceId}`;
  const [taskId, setTaskId] = useState("");
  const [phase, setPhase] = useState<M17Phase>("idle");
  const [helpMode, setHelpMode] = useState<M17HelpMode>("individual");
  const [contextMode, setContextMode] = useState<M17ContextMode>("home");
  const [consent, setConsent] = useState(false);
  const [closed, setClosed] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [assignments, setAssignments] = useState<Record<number, M17Assignee>>({});
  const [reducedMotion, setReducedMotion] = useState(false);
  const sceneRef = useRef<HTMLDivElement>(null);
  const handsRef = useRef<SVGGElement>(null);
  const sparkleRefs = useRef<(SVGGElement | null)[]>([]);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const task = getM17Task(taskId);
  const semanticState = getM17SemanticState({
    phase,
    taskSelected: Boolean(task),
    helpMode,
    completedCount: completedSteps.length,
    totalSteps: task?.steps.length ?? 0,
    consent,
    reducedMotion,
    closed,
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
      if (handsRef.current) gsap.set(handsRef.current, { transformOrigin: "50% 70%" });
      sparkleRefs.current.forEach((sparkle) => {
        if (sparkle) gsap.set(sparkle, { transformOrigin: "50% 50%" });
      });
    }, sceneRef);
    return () => {
      timelineRef.current?.kill();
      context.revert();
    };
  }, []);

  useEffect(() => {
    timelineRef.current?.kill();
    if (reducedMotion) return;
    timelineRef.current = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: "sine.inOut" } });
    if (handsRef.current) timelineRef.current.to(handsRef.current, { y: -4, rotation: 1.5, duration: 1.4 }, 0);
    sparkleRefs.current.forEach((sparkle, index) => {
      if (sparkle) timelineRef.current?.to(sparkle, { y: index % 2 === 0 ? -6 : 6, scale: 1.12, duration: 1 + index * 0.18 }, index * 0.14);
    });
    return () => {
      timelineRef.current?.kill();
    };
  }, [reducedMotion]);

  const chooseTask = (nextTaskId: string) => {
    if (closed) return;
    setTaskId(nextTaskId);
    setPhase("task-selected");
    setCompletedSteps([]);
    setAssignments({});
  };

  const chooseHelpMode = (nextMode: M17HelpMode) => {
    if (closed) return;
    setHelpMode(nextMode);
    setPhase(nextMode === "voluntary-help" ? "help-offered" : "steps-divided");
    if (nextMode === "individual" && task) {
      setAssignments(Object.fromEntries(task.steps.map((_, index) => [index, "me" as M17Assignee])));
    }
  };

  const chooseAssignee = (stepIndex: number, assignee: M17Assignee) => {
    if (closed || !consent || helpMode === "individual") return;
    setAssignments((current) => assignM17Step(current, stepIndex, assignee));
    setPhase("steps-divided");
  };

  const toggleStep = (stepIndex: number) => {
    if (closed || !consent || !task) return;
    setCompletedSteps((current) => toggleM17Step(current, stepIndex));
    setPhase("checklist-in-progress");
  };

  const closeChecklist = () => {
    if (!canCloseM17Checklist({ task, completedSteps, consent })) return;
    setClosed(true);
    setPhase("completed");
  };

  const revokeConsent = () => {
    setConsent(false);
    setClosed(false);
    setCompletedSteps([]);
    setAssignments({});
    setPhase(task ? "task-selected" : "idle");
  };

  return (
    <section className={styles.root} data-state={semanticState} aria-labelledby={titleId}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>M17 · Ayuda · 1 unidad</p>
        <h2 className={styles.title} id={titleId}>Esa tarea que <em>nadie quiere hacer.</em></h2>
        <p className={styles.lede}>No tienes que resolverlo todo. Elige una tarea concreta, repártela con voluntad y deja una checklist suficientemente pequeña para poder cerrarla.</p>
      </header>

      <div className={styles.workspace} ref={sceneRef}>
        <div className={styles.scene}>
          <div className={styles.sceneTopline}>
            <span>Momo y Pipo ponen manos a la obra</span>
            <span className={styles.stateBadge}>{semanticState.replaceAll("-", " ")}</span>
          </div>
          <MomoHelpingScene handsRef={handsRef} sparkleRefs={sparkleRefs} />
          <p className={styles.sceneHint} role="status" aria-live="polite">
            {!task ? "Elige una tarea para convertirla en pasos." : closed ? "Checklist cerrada localmente. Nada se envió." : `${completedSteps.length} de ${task.steps.length} pasos marcados.`}
          </p>
          <p className={styles.fallback}><strong>Ruta textual:</strong> elige una tarea, pregunta quién quiere ayudar, asigna pasos y marca el cierre. {reducedMotion ? "Movimiento reducido activado." : "La animación es decorativa."}</p>
        </div>

        <div className={styles.taskPicker}>
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>Primer paso</p><h3>¿Qué pesa hoy?</h3></div>
            <span className={styles.localBadge}>solo local</span>
          </div>
          <div className={styles.taskGrid} role="list" aria-label="Tareas concretas">
            {M17_TASKS.map((option) => (
              <button
                className={`${styles.taskCard} ${taskId === option.id ? styles.taskCardSelected : ""}`}
                key={option.id}
                type="button"
                role="listitem"
                aria-pressed={taskId === option.id}
                disabled={closed}
                onClick={() => chooseTask(option.id)}
              >
                <span className={styles.taskLabel}>{option.title}</span>
                <span>{option.promise}</span>
              </button>
            ))}
          </div>
          {task && <p className={styles.taskSafety} role="status">Límite para esta tarea: {task.safety}</p>}
        </div>

        <div className={styles.checklist} id={checklistId} aria-labelledby={`${checklistId}-title`}>
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>Reparto voluntario</p><h3 id={`${checklistId}-title`}>{task ? task.title : "Los pasos aparecerán aquí"}</h3></div>
            <span className={styles.counter}>{completedSteps.length}/{task?.steps.length ?? 0}</span>
          </div>
          <div className={styles.modePicker} role="group" aria-label="Forma de hacer la tarea">
            <button className={`${styles.modeButton} ${helpMode === "individual" ? styles.modeButtonActive : ""}`} type="button" aria-pressed={helpMode === "individual"} disabled={!task || closed} onClick={() => chooseHelpMode("individual")}>La hago yo</button>
            <button className={`${styles.modeButton} ${helpMode === "voluntary-help" ? styles.modeButtonActive : ""}`} type="button" aria-pressed={helpMode === "voluntary-help"} disabled={!task || closed} onClick={() => chooseHelpMode("voluntary-help")}>Invitar ayuda</button>
          </div>
          <p className={styles.modeHint} role="status" aria-live="polite">
            {helpMode === "individual" ? "La opción individual no presupone que otra persona esté disponible." : "La ayuda solo se asigna si alguien la acepta en persona; este módulo no contacta a nadie."}
          </p>
          {!task ? (
            <p className={styles.emptyState}>Selecciona una tarea arriba. Después podrás dividirla sin convertirla en una obligación compartida.</p>
          ) : (
            <ol className={styles.stepList}>
              {task.steps.map((step, index) => {
                const isDone = completedSteps.includes(index);
                const assignee = assignments[index];
                return (
                  <li className={`${styles.stepCard} ${isDone ? styles.stepCardDone : ""}`} key={step}>
                    <label className={styles.stepCheck}>
                      <input type="checkbox" checked={isDone} disabled={!consent || closed} onChange={() => toggleStep(index)} />
                      <span><strong>Paso {index + 1}</strong>{step}</span>
                    </label>
                    <div className={styles.assigneePicker} role="group" aria-label={`Quién toma el paso ${index + 1}`}>
                      {(Object.keys(M17_ASSIGNEE_COPY) as M17Assignee[]).map((candidate) => (
                        <button
                          className={`${styles.assigneeButton} ${assignee === candidate ? styles.assigneeButtonActive : ""}`}
                          key={candidate}
                          type="button"
                          aria-pressed={assignee === candidate}
                          disabled={!consent || closed || helpMode === "individual" && candidate !== "me"}
                          onClick={() => chooseAssignee(index, candidate)}
                        >
                          {M17_ASSIGNEE_COPY[candidate]}
                        </button>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
          <label className={styles.consent}>
            <input type="checkbox" checked={consent} disabled={closed} onChange={(event) => { setConsent(event.target.checked); if (!event.target.checked) revokeConsent(); }} />
            <span>Quiero organizar esta tarea localmente y entiendo que cada persona puede aceptar, pausar o retirarse sin dar explicaciones.</span>
          </label>
          <div className={styles.actions}>
            <button className={styles.primaryButton} type="button" disabled={!canCloseM17Checklist({ task, completedSteps, consent }) || closed} onClick={closeChecklist}>{closed ? "Checklist cerrada" : "Cerrar checklist"}</button>
            {closed && <button className={styles.secondaryButton} type="button" onClick={revokeConsent}>Revocar consentimiento</button>}
          </div>
          <p className={styles.status} role="status" aria-live="polite">
            {closed ? "Se cerró la checklist en esta vista. No se enviaron mensajes ni se contrató un servicio." : !consent && task ? "Confirma el consentimiento antes de marcar pasos o asignar ayuda." : task ? "Marca cada paso cuando esté listo; llegar al límite acordado también es válido." : "La checklist es local y no crea obligaciones."}
          </p>
        </div>
      </div>

      <aside className={styles.planner} aria-label="Planner de ayuda concreta">
        <div className={styles.plannerHeading}><div><p className={styles.eyebrow}>Planner completo</p><h3>Hazlo pequeño y compartible.</h3></div><span className={styles.duration}>{m17Manifest.planner.duration}</span></div>
        <div className={styles.contextPicker} role="group" aria-label="Lugar del momentito">
          {(Object.keys(M17_CONTEXT_COPY) as M17ContextMode[]).map((mode) => <button className={`${styles.contextButton} ${contextMode === mode ? styles.contextButtonActive : ""}`} key={mode} type="button" aria-pressed={contextMode === mode} onClick={() => setContextMode(mode)}>{M17_CONTEXT_COPY[mode].label}</button>)}
        </div>
        <p className={styles.contextPanel} role="status">{M17_CONTEXT_COPY[contextMode].description}</p>
        <div className={styles.plannerGrid}>
          <PlannerList title="Ingredientes" items={m17Manifest.planner.ingredients} />
          <PlannerList title="Materiales" items={m17Manifest.planner.materials} />
          <PlannerList title="Preparación" items={m17Manifest.planner.preparation} ordered />
          <section className={styles.plannerCard}><h4>Alternativas</h4><p><strong>Gratis:</strong> {m17Manifest.planner.freeAlternative}</p><p><strong>Económica:</strong> {m17Manifest.planner.economicAlternative}</p></section>
          <section className={styles.plannerCard}><h4>Contextos</h4><p><strong>Casa:</strong> {m17Manifest.planner.atHome}</p><p><strong>Exterior:</strong> {m17Manifest.planner.outdoors}</p><p><strong>Remoto:</strong> {m17Manifest.planner.remote}</p></section>
          <section className={`${styles.plannerCard} ${styles.plannerCardSafety}`}><h4>Seguridad y consentimiento</h4><p><strong>Seguridad:</strong> {m17Manifest.planner.safety}</p><p><strong>Consentimiento:</strong> {m17Manifest.planner.consent}</p></section>
        </div>
      </aside>
    </section>
  );
}

export default M17Experience;
