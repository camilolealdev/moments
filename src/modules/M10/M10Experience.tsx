"use client";

import { gsap } from "gsap";
import { useEffect, useId, useRef, useState } from "react";

import {
  canCompleteM10Step,
  getM10SemanticState,
  getNextM10Step,
  M10_CHECKLIST_STEPS,
  M10_MODE_COPY,
  M10_REST_BOUNDARIES,
  m10Manifest,
  type M10ChecklistId,
  type M10PlannerMode,
  type M10RestBoundaryId,
} from "./manifest";
import styles from "./M10Experience.module.css";

function classNames(...names: Array<string | false | undefined>) {
  return names.filter(Boolean).join(" ");
}

export function M10Experience() {
  const [completedSteps, setCompletedSteps] = useState<M10ChecklistId[]>([]);
  const [mode, setMode] = useState<M10PlannerMode>("home");
  const [restBoundary, setRestBoundary] = useState<M10RestBoundaryId | null>(null);
  const [consent, setConsent] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [announcement, setAnnouncement] = useState("El escritorio está listo para transformarse.");

  const rootRef = useRef<HTMLElement>(null);
  const deskRef = useRef<SVGGElement>(null);
  const picnicRef = useRef<SVGGElement>(null);
  const toolsRef = useRef<SVGGElement>(null);
  const boundaryRef = useRef<SVGGElement>(null);
  const id = useId().replaceAll(":", "");
  const titleId = `${id}-title`;
  const plannerId = `${id}-planner`;
  const svgTitleId = `${id}-svg-title`;
  const svgDescriptionId = `${id}-svg-description`;
  const fallbackId = `${id}-fallback`;

  const checklistComplete = completedSteps.length === M10_CHECKLIST_STEPS.length;
  const activeStep = getNextM10Step(completedSteps);
  const selectedBoundary = M10_REST_BOUNDARIES.find((item) => item.id === restBoundary);
  const semanticState = getM10SemanticState({
    completedCount: completedSteps.length,
    checklistCount: M10_CHECKLIST_STEPS.length,
    restBoundarySelected: Boolean(restBoundary),
    consent,
    prepared,
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReducedMotion(mediaQuery.matches);
    updateMotionPreference();
    mediaQuery.addEventListener?.("change", updateMotionPreference);
    return () => mediaQuery.removeEventListener?.("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    const desk = deskRef.current;
    const picnic = picnicRef.current;
    const tools = toolsRef.current;
    const boundary = boundaryRef.current;
    if (!desk || !picnic || !tools || !boundary) return;

    const picnicVisible = completedSteps.length >= 2;
    const toolsVisible = completedSteps.length >= 3;
    const boundaryVisible = completedSteps.length >= 4;

    if (reducedMotion) {
      gsap.set(desk, { opacity: picnicVisible ? 0.28 : 1, y: picnicVisible ? -8 : 0 });
      gsap.set(picnic, { opacity: picnicVisible ? 1 : 0, scale: picnicVisible ? 1 : 0.84 });
      gsap.set(tools, { opacity: toolsVisible ? 1 : 0.18, y: toolsVisible ? 0 : 8 });
      gsap.set(boundary, { opacity: boundaryVisible ? 1 : 0, y: boundaryVisible ? 0 : 8 });
      return;
    }

    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: "power2.out" } });
      timeline
        .to(desk, { opacity: picnicVisible ? 0.28 : 1, y: picnicVisible ? -8 : 0, duration: 0.42 }, 0)
        .to(picnic, { opacity: picnicVisible ? 1 : 0, scale: picnicVisible ? 1 : 0.84, duration: 0.52 }, 0.04)
        .to(tools, { opacity: toolsVisible ? 1 : 0.18, y: toolsVisible ? 0 : 8, duration: 0.32 }, 0.18)
        .to(boundary, { opacity: boundaryVisible ? 1 : 0, y: boundaryVisible ? 0 : 8, duration: 0.3 }, 0.28);
    }, rootRef);

    return () => context.revert();
  }, [completedSteps.length, reducedMotion]);

  function completeStep(stepId: M10ChecklistId) {
    if (!canCompleteM10Step(completedSteps, stepId)) return;

    const stepIndex = completedSteps.length;
    const nextSteps = [...completedSteps, stepId];
    const nextStep = M10_CHECKLIST_STEPS[stepIndex + 1];
    setCompletedSteps(nextSteps);
    setPrepared(false);
    setAnnouncement(
      nextStep
        ? `${M10_CHECKLIST_STEPS[stepIndex].label} listo. Ahora: ${nextStep.label.toLowerCase()}.`
        : "El picnic de trabajo está listo. Elige un límite de descanso antes de empezar.",
    );
  }

  function resetExperience() {
    setCompletedSteps([]);
    setRestBoundary(null);
    setConsent(false);
    setPrepared(false);
    setAnnouncement("El escritorio está listo para transformarse.");
  }

  function prepareProposal() {
    if (!checklistComplete || !restBoundary || !consent) return;
    setPrepared(true);
    setAnnouncement("Propuesta preparada solo en esta tarjeta; no se contactó ni reservó nada.");
  }

  const sceneDescription = checklistComplete
    ? "El escritorio se convirtió en un picnic de trabajo con herramientas mínimas y una señal de descanso."
    : completedSteps.length >= 2
      ? "La base de picnic ya apareció; completa el checklist para añadir herramientas y un límite de descanso."
      : "Un escritorio espera los cuatro pasos que lo convertirán en un picnic de trabajo.";

  return (
    <section
      ref={rootRef}
      className={styles.root}
      data-state={semanticState}
      data-reduced-motion={reducedMotion}
      aria-labelledby={titleId}
    >
      <header className={styles.intro}>
        <p className={styles.eyebrow}>M10 · Afuera · módulo planificado</p>
        <h2 id={titleId}>Oficina temporal <em>al aire libre.</em></h2>
        <p className={styles.lede}>{m10Manifest.copy.promise} Convierte la estación de trabajo en un pequeño picnic y deja que el descanso también entre en la agenda.</p>
        <p className={styles.statusNote} role="note">
          Esta tarjeta prepara una propuesta local. No reserva lugares, no confirma conectividad y no activa una redención real.
        </p>
      </header>

      <div className={styles.workspace}>
        <div className={styles.sceneCard}>
          <div className={styles.sceneHeader}>
            <div>
              <p className={styles.eyebrow}>Escena vectorial</p>
              <h3>Del escritorio al picnic</h3>
            </div>
            <span className={styles.stateBadge} data-state={semanticState}>{semanticState}</span>
          </div>

          <figure className={styles.illustration}>
            <svg
              className={styles.svg}
              viewBox="0 0 640 390"
              role="img"
              aria-labelledby={`${svgTitleId} ${svgDescriptionId}`}
              aria-describedby={fallbackId}
            >
              <title id={svgTitleId}>Escritorio que se transforma en picnic de trabajo</title>
              <desc id={svgDescriptionId}>{sceneDescription}</desc>
              <rect className={styles.sky} x="0" y="0" width="640" height="390" rx="28" />
              <circle className={styles.sun} cx="526" cy="78" r="34" />
              <path className={styles.hillBack} d="M0 232c104-67 160 4 248-22 90-27 112-91 218-64 65 17 115 59 174 51v193H0Z" />
              <path className={styles.hillFront} d="M0 278c93-55 176-25 255-45 94-23 136-7 204 22 71 31 121 19 181-6v141H0Z" />

              <g ref={picnicRef} className={styles.picnic} aria-hidden="true">
                <rect className={styles.blanket} x="116" y="276" width="408" height="64" rx="18" transform="rotate(-2 116 276)" />
                <path className={styles.blanketLine} d="M141 294h363M130 319h374" />
                <circle className={styles.picnicMark} cx="180" cy="307" r="15" />
                <circle className={styles.picnicMark} cx="459" cy="310" r="15" />
              </g>

              <g ref={deskRef} className={styles.desk} aria-hidden="true">
                <rect className={styles.deskTop} x="118" y="220" width="402" height="48" rx="12" />
                <path className={styles.deskLeg} d="M151 266v70m336-70v70" />
                <path className={styles.deskBar} d="M175 320h288" />
                <rect className={styles.deskDrawer} x="388" y="229" width="74" height="25" rx="5" />
              </g>

              <g ref={toolsRef} className={styles.tools} aria-hidden="true">
                <rect className={styles.laptop} x="259" y="179" width="126" height="75" rx="7" />
                <path className={styles.laptopScreen} d="M271 193h102v51H271Z" />
                <path className={styles.laptopBase} d="M245 254h154l-15 12H260Z" />
                <rect className={styles.cup} x="431" y="187" width="29" height="38" rx="8" />
                <path className={styles.cupHandle} d="M460 197c24-4 23 21 0 19" />
                <path className={styles.steam} d="M439 178c-8-11 9-14 0-25m13 25c-8-11 9-14 0-25" />
                <rect className={styles.notebook} x="176" y="193" width="61" height="47" rx="4" transform="rotate(-8 176 193)" />
                <path className={styles.notebookLine} d="m187 207 37 0m-40 10 30 0" />
              </g>

              <g ref={boundaryRef} className={styles.boundary} aria-hidden="true">
                <circle className={styles.boundaryClock} cx="105" cy="146" r="34" />
                <path className={styles.boundaryHands} d="M105 146v-18m0 18 14 9" />
                <path className={styles.boundaryFlag} d="M139 113v65m0-63h38l-13 13 13 13h-38" />
              </g>

              <g className={styles.momo} aria-hidden="true">
                <ellipse className={styles.momoShadow} cx="543" cy="330" rx="43" ry="8" />
                <path className={styles.momoBody} d="M510 266c-3-28 11-49 33-49s36 21 33 49v54h-66Z" />
                <path className={styles.momoHead} d="M507 227c0-30 14-49 36-49s36 19 36 49c0 25-14 42-36 42s-36-17-36-42Z" />
                <path className={styles.momoScarf} d="M511 258c17 11 47 11 64 0l-4 17c-18 9-39 9-56 0Z" />
                <ellipse className={styles.momoEye} cx="529" cy="225" rx="4" ry="7" />
                <ellipse className={styles.momoEye} cx="557" cy="225" rx="4" ry="7" />
                <path className={styles.momoSmile} d="M532 240c6 6 14 6 20 0" />
                <circle className={styles.momoCheek} cx="516" cy="240" r="5" />
                <circle className={styles.momoCheek} cx="570" cy="240" r="5" />
                <path className={styles.momoArm} d="M514 276c-17 5-22 17-30 31m58-31c16 5 22 17 30 31" />
              </g>
            </svg>
            <figcaption id={fallbackId} className={styles.fallback}>
              <strong>Ruta accesible:</strong> {sceneDescription} {reducedMotion ? "La animación está reducida; cada paso se refleja directamente en el texto y el estado." : "La ilustración es decorativa; el checklist y su estado también están disponibles como texto."}
            </figcaption>
          </figure>

          <p className={styles.liveStatus} role="status" aria-live="polite">{announcement}</p>
          <div className={styles.progressRow}>
            <div
              className={styles.progressTrack}
              role="progressbar"
              aria-label="Progreso de transformación"
              aria-valuemin={0}
              aria-valuemax={M10_CHECKLIST_STEPS.length}
              aria-valuenow={completedSteps.length}
            >
              <span className={styles.progressValue} style={{ width: `${(completedSteps.length / M10_CHECKLIST_STEPS.length) * 100}%` }} />
            </div>
            <span className={styles.progressText}>{completedSteps.length}/{M10_CHECKLIST_STEPS.length} pasos</span>
          </div>
        </div>

        <div className={styles.controls}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>Interacción principal</p>
              <h3>Una transformación a la vez</h3>
            </div>
            <button className={styles.resetButton} type="button" onClick={resetExperience}>Reiniciar</button>
          </div>
          <p className={styles.helper}>Completa el checklist en orden. El lugar, los materiales y el tiempo se verifican entre ustedes; esta tarjeta no supone que algo esté disponible.</p>

          <ol className={styles.checklist} aria-label="Checklist para transformar el escritorio">
            {M10_CHECKLIST_STEPS.map((step, index) => {
              const selected = completedSteps.includes(step.id);
              const unlocked = step.id === activeStep;
              return (
                <li className={styles.checklistItem} data-state={selected ? "done" : unlocked ? "active" : "locked"} key={step.id}>
                  <button
                    className={classNames(styles.checkButton, selected && styles.checkButtonDone, unlocked && styles.checkButtonActive)}
                    type="button"
                    disabled={selected || !unlocked}
                    aria-pressed={selected}
                    aria-label={`${step.label}: ${selected ? "completado" : unlocked ? "completar ahora" : "bloqueado hasta completar el paso anterior"}`}
                    onClick={() => completeStep(step.id)}
                  >
                    <span className={styles.stepNumber}>{selected ? "✓" : index + 1}</span>
                    <span className={styles.stepCopy}>
                      <strong>{step.label}</strong>
                      <small>{selected ? "Listo" : unlocked ? "Activar este paso" : "Se desbloquea después"}</small>
                    </span>
                  </button>
                  <span className={styles.stepInstruction}>{step.instruction}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className={styles.planner} id={plannerId}>
        <div className={styles.plannerHeading}>
          <div>
            <p className={styles.eyebrow}>Planner completo</p>
            <h3>Que el paisaje también cuide el ritmo</h3>
          </div>
          <span className={styles.duration}>{m10Manifest.planner.duration}</span>
        </div>

        <div className={styles.modePicker} role="group" aria-label="Modalidad del momentito">
          {(Object.keys(M10_MODE_COPY) as M10PlannerMode[]).map((option) => (
            <button
              className={classNames(styles.modeButton, mode === option && styles.modeButtonActive)}
              key={option}
              type="button"
              aria-pressed={mode === option}
              onClick={() => { setMode(option); setPrepared(false); }}
            >
              {M10_MODE_COPY[option].label}
            </button>
          ))}
        </div>
        <div className={styles.modePanel} role="status">
          <strong>{M10_MODE_COPY[mode].label}:</strong> {M10_MODE_COPY[mode].description} {M10_MODE_COPY[mode].cue}
        </div>

        <div className={styles.plannerGrid}>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-ingredients`}>
            <h4 id={`${plannerId}-ingredients`}>Ingredientes</h4>
            <ul>{m10Manifest.planner.ingredients.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-materials`}>
            <h4 id={`${plannerId}-materials`}>Materiales</h4>
            <ul>{m10Manifest.planner.materials.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-preparation`}>
            <h4 id={`${plannerId}-preparation`}>Preparación</h4>
            <ol>{m10Manifest.planner.preparation.map((item) => <li key={item}>{item}</li>)}</ol>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-alternatives`}>
            <h4 id={`${plannerId}-alternatives`}>Alternativas</h4>
            <p><strong>Gratis:</strong> {m10Manifest.planner.freeAlternative}</p>
            <p><strong>Económica:</strong> {m10Manifest.planner.economicAlternative}</p>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-contexts`}>
            <h4 id={`${plannerId}-contexts`}>Modalidades</h4>
            <p><strong>Casa:</strong> {m10Manifest.planner.atHome}</p>
            <p><strong>Exterior:</strong> {m10Manifest.planner.outdoors}</p>
            <p><strong>Remoto:</strong> {m10Manifest.planner.remote}</p>
          </section>
          <section className={classNames(styles.plannerCard, styles.plannerCardSafety)} aria-labelledby={`${plannerId}-care`}>
            <h4 id={`${plannerId}-care`}>Seguridad y consentimiento</h4>
            <p>{m10Manifest.planner.safety}</p>
            <p>{m10Manifest.planner.consent}</p>
          </section>
        </div>

        <fieldset className={styles.boundaryPicker}>
          <legend>Límite de descanso</legend>
          <p className={styles.boundaryHint}>Elige una forma de cuidar el cierre. No se inicia un temporizador automático.</p>
          <div className={styles.boundaryOptions}>
            {M10_REST_BOUNDARIES.map((option) => (
              <label className={classNames(styles.boundaryOption, restBoundary === option.id && styles.boundaryOptionActive)} key={option.id}>
                <input
                  type="radio"
                  name={`${id}-rest-boundary`}
                  value={option.id}
                  checked={restBoundary === option.id}
                  onChange={() => { setRestBoundary(option.id); setPrepared(false); }}
                />
                <span><strong>{option.label}</strong><small>{option.description}</small></span>
              </label>
            ))}
          </div>
        </fieldset>

        <p className={styles.boundarySummary} role="status">
          {selectedBoundary ? <><strong>Límite elegido:</strong> {selectedBoundary.description}</> : "Todavía no hay un límite elegido; acuerden uno antes de comenzar."}
        </p>

        <label className={styles.consent}>
          <input type="checkbox" checked={consent} onChange={(event) => { setConsent(event.target.checked); setPrepared(false); }} />
          <span>Acepto que esto es una propuesta coordinable y que cualquiera puede pausar, cambiarla o rechazarla.</span>
        </label>
        <button className={styles.proposalButton} type="button" onClick={prepareProposal} disabled={!checklistComplete || !restBoundary || !consent}>
          {prepared ? "Propuesta preparada" : "Preparar propuesta local"}
        </button>
        <p className={styles.proposalStatus} role="status" aria-live="polite">
          {prepared
            ? "Estado local: propuesta preparada. Aún no se ha reservado, comprado ni contactado a nadie."
            : checklistComplete
              ? restBoundary
                ? consent ? "Puedes preparar una propuesta local cuando ambas personas estén de acuerdo." : "Marca el consentimiento para continuar."
                : "Elige un límite de descanso para continuar."
              : "Completa el checklist para preparar la propuesta local."}
        </p>
      </div>
    </section>
  );
}

export default M10Experience;
