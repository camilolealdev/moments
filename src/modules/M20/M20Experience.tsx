"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import gsap from "gsap";

import {
  canCloseM20,
  getM20SemanticState,
  getM20Task,
  M20_CONTEXT_COPY,
  M20_MODE_COPY,
  M20_TASKS,
  M20_TIME_LIMITS,
  m20Manifest,
  toggleM20Step,
  type M20ContextMode,
  type M20Mode,
  type M20TaskId,
  type M20TimeLimit,
} from "./manifest";
import styles from "./M20Experience.module.css";

function PlannerList({ title, items, ordered = false }: { title: string; items: readonly string[]; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <section className={styles.plannerCard}>
      <h4>{title}</h4>
      <List>
        {items.map((item) => <li key={item}>{item}</li>)}
      </List>
    </section>
  );
}

function M20Scene({ handsRef, sparkleRef }: { handsRef: React.RefObject<SVGGElement | null>; sparkleRef: React.RefObject<SVGGElement | null> }) {
  return (
    <svg className={styles.sceneSvg} viewBox="0 0 720 340" role="img" aria-label="Momo y Pipo acercan un par de manos extra a una tarea">
      <rect className={styles.sceneSky} x="0" y="0" width="720" height="340" rx="28" />
      <path className={styles.sceneTable} d="M66 252h588" />
      <path className={styles.sceneTableLeg} d="M164 252l-24 52M556 252l24 52" />
      <g ref={sparkleRef} className={styles.sparkles} aria-hidden="true">
        <path d="M358 58v26M345 71h26M496 115v20M486 125h20M237 128v18M228 137h18" />
      </g>
      <g ref={handsRef} className={styles.hands} aria-hidden="true">
        <g className={styles.character} transform="translate(128 92)">
          <ellipse className={styles.shadow} cx="82" cy="173" rx="68" ry="13" />
          <path className={styles.body} d="M43 112c0-27 17-42 39-42s39 15 39 42v47H43z" />
          <path className={styles.head} d="M20 67c0-38 24-60 62-60s62 22 62 60c0 36-25 54-62 54S20 103 20 67z" />
          <path className={styles.scarf} d="M34 111c24 13 72 13 96 0l-5 20c-25 10-61 10-86 0z" />
          <ellipse className={styles.eye} cx="64" cy="63" rx="7" ry="11" />
          <ellipse className={styles.eye} cx="100" cy="63" rx="7" ry="11" />
          <path className={styles.smile} d="M70 86c10 8 20 8 30 0" />
          <path className={styles.arm} d="M48 127l-42 31M111 127l47 31" />
          <circle className={styles.hand} cx="6" cy="158" r="11" />
          <circle className={styles.hand} cx="158" cy="158" r="11" />
        </g>
        <g className={styles.character} transform="translate(460 92)">
          <ellipse className={styles.shadow} cx="82" cy="173" rx="68" ry="13" />
          <path className={styles.bodyPipo} d="M43 112c0-27 17-42 39-42s39 15 39 42v47H43z" />
          <path className={styles.headPipo} d="M20 67c0-38 24-60 62-60s62 22 62 60c0 36-25 54-62 54S20 103 20 67z" />
          <path className={styles.ear} d="M23 45L0 22l10 48M141 45l23-23-10 48" />
          <ellipse className={styles.eyePipo} cx="64" cy="63" rx="7" ry="11" />
          <ellipse className={styles.eyePipo} cx="100" cy="63" rx="7" ry="11" />
          <path className={styles.smilePipo} d="M70 86c10 8 20 8 30 0" />
          <path className={styles.armPipo} d="M48 127l-42 31M111 127l47 31" />
          <circle className={styles.handPipo} cx="6" cy="158" r="11" />
          <circle className={styles.handPipo} cx="158" cy="158" r="11" />
        </g>
      </g>
      <g className={styles.taskObject} aria-hidden="true">
        <rect x="293" y="197" width="134" height="39" rx="13" />
        <path d="M320 197v-18h80v18M338 215h44" />
      </g>
      <text className={styles.sceneLabel} x="360" y="286">una tarea pequeña</text>
    </svg>
  );
}

export default function M20Experience() {
  const titleId = useId();
  const fallbackId = useId();
  const sceneRef = useRef<HTMLDivElement>(null);
  const handsRef = useRef<SVGGElement>(null);
  const sparkleRef = useRef<SVGGElement>(null);
  const [taskId, setTaskId] = useState<M20TaskId | undefined>();
  const [timeLimit, setTimeLimit] = useState<M20TimeLimit>(30);
  const [mode, setMode] = useState<M20Mode | undefined>();
  const [contextMode, setContextMode] = useState<M20ContextMode>("home");
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [consent, setConsent] = useState(false);
  const [closed, setClosed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);

  const selectedTask = useMemo(() => (taskId ? getM20Task(taskId) : undefined), [taskId]);
  const totalSteps = selectedTask?.steps.length ?? 0;
  const semanticState = getM20SemanticState({
    taskSelected: Boolean(selectedTask),
    modeSelected: Boolean(mode),
    completedCount: completedSteps.length,
    totalSteps,
    consent,
    closed,
    reducedMotion,
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotionPreference = () => setReducedMotion(mediaQuery.matches);
    syncMotionPreference();
    mediaQuery.addEventListener?.("change", syncMotionPreference);
    return () => mediaQuery.removeEventListener?.("change", syncMotionPreference);
  }, []);

  useEffect(() => {
    const context = gsap.context(() => {
      if (reducedMotion) {
        gsap.set([handsRef.current, sparkleRef.current], { clearProps: "all" });
        return;
      }
      gsap.fromTo(handsRef.current, { y: 3, rotation: -1 }, { y: -3, rotation: 1, duration: 2.4, ease: "sine.inOut", repeat: 1, yoyo: true });
      gsap.to(sparkleRef.current, { rotation: 80, transformOrigin: "50% 50%", duration: 4, ease: "sine.out" });
    }, sceneRef);
    return () => context.revert();
  }, [reducedMotion]);

  const selectTask = (nextTaskId: M20TaskId) => {
    if (closed || nextTaskId === taskId) return;
    setTaskId(nextTaskId);
    setCompletedSteps([]);
    setConsent(false);
  };

  const toggleStep = (stepIndex: number) => {
    if (closed || !consent || !selectedTask) return;
    setCompletedSteps((current) => toggleM20Step(current, stepIndex, totalSteps));
  };

  const revokeConsent = () => {
    setConsent(false);
    setClosed(false);
    setCompletedSteps([]);
  };

  const closeMoment = () => {
    if (!canCloseM20({ task: selectedTask, completedCount: completedSteps.length, mode, timeLimit, consent })) return;
    setClosed(true);
  };

  return (
    <section className={styles.root} data-state={semanticState} data-reduced-motion={reducedMotion} aria-labelledby={titleId}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>M20 · Ayuda</p>
        <h2 id={titleId}>Un par de <em>manos extra.</em></h2>
        <p className={styles.lede}>Pedir u ofrecer ayuda concreta para una tarea breve. Elige lo que pesa, acuerda un límite y deja espacio para que cualquiera diga que no.</p>
        <p className={styles.statusNote}>La tarjeta funciona sin cuentas y no envía mensajes ni comparte información.</p>
      </header>

      <div className={styles.workspace} ref={sceneRef}>
        <div className={styles.sceneCard}>
          <div className={styles.sceneTopline}>
            <span>Momo y Pipo acercan las manos</span>
            <span className={styles.stateBadge}>{closed ? "¡Gracias!" : `${timeLimit} min`}</span>
          </div>
          <M20Scene handsRef={handsRef} sparkleRef={sparkleRef} />
          <p className={styles.liveStatus} role="status" aria-live="polite">
            {!selectedTask ? "Elige una necesidad para empezar." : closed ? "Gracias por echar una mano." : `${completedSteps.length} de ${totalSteps} pasos listos.`}
          </p>
          <p className={styles.fallback} id={fallbackId}>Elige una tarea, acuerda el tiempo y la compañía y confirma si quieres participar. Marca solo lo que consigas hacer.</p>
        </div>

        <div className={styles.controls}>
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>1 · Necesidad concreta</p><h3>¿Qué pesa hoy?</h3></div>
            <span className={styles.localBadge}>Una tarea</span>
          </div>
          <div className={styles.taskGrid} role="group" aria-label="Necesidades concretas">
            {M20_TASKS.map((task) => (
              <button className={`${styles.taskButton} ${task.id === taskId ? styles.taskButtonActive : ""}`} key={task.id} type="button" aria-pressed={task.id === taskId} disabled={closed} onClick={() => selectTask(task.id)}>
                <strong>{task.label}</strong><span>{task.description}</span>
              </button>
            ))}
          </div>
          {selectedTask && <p className={styles.safetyInline} role="status">Para tener en cuenta · {selectedTask.safety}</p>}

          <fieldset className={styles.fieldset} disabled={closed}>
            <legend>2 · Límite de tiempo</legend>
            <div className={styles.choiceRow}>
              {M20_TIME_LIMITS.map((limit) => (
                <button className={`${styles.choiceButton} ${timeLimit === limit ? styles.choiceButtonActive : ""}`} key={limit} type="button" aria-pressed={timeLimit === limit} onClick={() => {
                  if (timeLimit !== limit) {
                    revokeConsent();
                    setTimeLimit(limit);
                  }
                }}>{limit} min</button>
              ))}
            </div>
          </fieldset>

          <fieldset className={styles.fieldset} disabled={closed}>
            <legend>3 · ¿A solas o acompañado?</legend>
            <div className={styles.modeGrid}>
              {(Object.keys(M20_MODE_COPY) as M20Mode[]).map((option) => (
                <button className={`${styles.modeButton} ${mode === option ? styles.modeButtonActive : ""}`} key={option} type="button" aria-pressed={mode === option} onClick={() => {
                  if (mode !== option) {
                    revokeConsent();
                    setMode(option);
                  }
                }}>
                  <strong>{M20_MODE_COPY[option].label}</strong><span>{M20_MODE_COPY[option].description}</span>
                </button>
              ))}
            </div>
          </fieldset>

          {selectedTask && (
            <div role="group" className={styles.checklist} aria-labelledby={`${titleId}-checklist`}>
              <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>4 · Pasos pequeños</p><h3 id={`${titleId}-checklist`}>{selectedTask.label}</h3></div><span className={styles.counter}>{completedSteps.length}/{totalSteps}</span></div>
              <label className={styles.consent}>
                <input type="checkbox" checked={consent} disabled={!mode} onChange={(event) => event.target.checked ? setConsent(true) : revokeConsent()} />
                <span>Confirmo que esta ayuda es voluntaria, concreta y puede pausarse o retirarse sin explicaciones. Al retirar el consentimiento o cambiar la tarea, el tiempo o la compañía, se borran las marcas.</span>
              </label>
              <ol className={styles.stepList}>
                {selectedTask.steps.map((step, index) => {
                  const isDone = completedSteps.includes(index);
                  return <li className={`${styles.stepItem} ${isDone ? styles.stepItemDone : ""}`} key={step}><label><input type="checkbox" checked={isDone} disabled={!consent || closed} onChange={() => toggleStep(index)} /><span><strong>Paso {index + 1}</strong>{step}</span></label></li>;
                })}
              </ol>
              <div className={styles.actionRow}>
                <button className={styles.primaryButton} type="button" disabled={!canCloseM20({ task: selectedTask, completedCount: completedSteps.length, mode, timeLimit, consent }) || closed} onClick={closeMoment}>{closed ? "Momentito cerrado" : "Cerrar con un gracias"}</button>
                {closed && <button className={styles.secondaryButton} type="button" onClick={revokeConsent}>Revocar consentimiento y reabrir</button>}
              </div>
              <p className={styles.closeStatus} role="status" aria-live="polite">
                {closed ? `Gracias por echar una mano. ${selectedTask.label} · ${timeLimit} min · ${mode && M20_MODE_COPY[mode].label}. No se envió nada.`
                  : !mode ? "Elige si lo haces a solas o con ayuda."
                  : !consent ? "Confirma tu participación antes de marcar los pasos."
                  : completedSteps.length === totalSteps ? "Ya puedes cerrar con un gracias."
                  : "Marca cada paso que termines. Si se acaba el tiempo, puedes parar y retomarlo luego."}
              </p>
            </div>
          )}
        </div>
      </div>

      <aside className={styles.planner} aria-label="Guía para echar una mano">
        <div className={styles.plannerHeading}><div><p className={styles.eyebrow}>Cómo organizarse</p><h3>Ayuda concreta, límites claros.</h3></div><span className={styles.duration}>{m20Manifest.planner.duration}</span></div>
        <div className={styles.contextPicker} role="group" aria-label="Dónde ocurre el momentito">
          {(Object.keys(M20_CONTEXT_COPY) as M20ContextMode[]).map((context) => <button className={`${styles.contextButton} ${contextMode === context ? styles.contextButtonActive : ""}`} key={context} type="button" aria-pressed={contextMode === context} onClick={() => setContextMode(context)}>{M20_CONTEXT_COPY[context].label}</button>)}
        </div>
        <p className={styles.contextPanel} role="status">{M20_CONTEXT_COPY[contextMode].description}</p>
        <div className={styles.plannerGrid}>
          <PlannerList title="Ingredientes" items={m20Manifest.planner.ingredients} />
          <PlannerList title="Materiales" items={m20Manifest.planner.materials} />
          <PlannerList title="Preparación" items={m20Manifest.planner.preparation} ordered />
          <section className={styles.plannerCard}><h4>Alternativas</h4><p><strong>Gratis:</strong> {m20Manifest.planner.freeAlternative}</p><p><strong>Económica:</strong> {m20Manifest.planner.economicAlternative}</p></section>
          <section className={styles.plannerCard}><h4>Contextos</h4><p><strong>Casa:</strong> {m20Manifest.planner.atHome}</p><p><strong>Exterior:</strong> {m20Manifest.planner.outdoors}</p><p><strong>Remoto:</strong> {m20Manifest.planner.remote}</p></section>
          <section className={`${styles.plannerCard} ${styles.safetyCard}`}><h4>Seguridad y consentimiento</h4><p><strong>Seguridad:</strong> {m20Manifest.planner.safety}</p><p><strong>Consentimiento:</strong> {m20Manifest.planner.consent}</p></section>
        </div>
      </aside>
    </section>
  );
}
