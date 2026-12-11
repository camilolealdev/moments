"use client";

import { gsap } from "gsap";
import { useEffect, useId, useRef, useState } from "react";

import {
  canCompleteM18Step,
  getM18SemanticState,
  getNextM18Step,
  M18_CHECKLIST_STEPS,
  M18_ERRANDS,
  M18_MODE_COPY,
  m18Manifest,
  type M18ChecklistId,
  type M18ErrandId,
  type M18Mode,
} from "./manifest";
import styles from "./M18Experience.module.css";

function classNames(...names: Array<string | false | undefined>) {
  return names.filter(Boolean).join(" ");
}

export function M18Experience() {
  const [selectedErrand, setSelectedErrand] = useState<M18ErrandId | null>(null);
  const [completedSteps, setCompletedSteps] = useState<M18ChecklistId[]>([]);
  const [mode, setMode] = useState<M18Mode | null>(null);
  const [consent, setConsent] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [announcement, setAnnouncement] = useState("Elige una diligencia para comenzar.");

  const rootRef = useRef<HTMLElement>(null);
  const routeRef = useRef<SVGGElement>(null);
  const markersRef = useRef<SVGGElement>(null);
  const momoRef = useRef<SVGGElement>(null);
  const id = useId().replaceAll(":", "");
  const titleId = `${id}-title`;
  const plannerId = `${id}-planner`;
  const svgTitleId = `${id}-svg-title`;
  const svgDescriptionId = `${id}-svg-description`;
  const fallbackId = `${id}-fallback`;

  const selectedErrandDetails = M18_ERRANDS.find((item) => item.id === selectedErrand);
  const activeStep = getNextM18Step(completedSteps);
  const checklistComplete = completedSteps.length === M18_CHECKLIST_STEPS.length;
  const displayedMode = mode ?? "outdoors";
  const semanticState = getM18SemanticState({
    selectedErrand: Boolean(selectedErrand),
    completedCount: completedSteps.length,
    checklistCount: M18_CHECKLIST_STEPS.length,
    modeSelected: Boolean(mode),
    consent,
    prepared,
    reducedMotion,
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReducedMotion(mediaQuery.matches);
    updateMotionPreference();
    mediaQuery.addEventListener?.("change", updateMotionPreference);
    return () => mediaQuery.removeEventListener?.("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    const route = routeRef.current;
    const markers = markersRef.current;
    const momo = momoRef.current;
    if (!route || !markers || !momo) return;

    const progress = completedSteps.length / M18_CHECKLIST_STEPS.length;
    const routeOpacity = selectedErrand ? 1 : 0.35;
    const markersOpacity = selectedErrand ? 0.98 : 0.38;

    if (reducedMotion) {
      gsap.set(route, { opacity: routeOpacity, strokeDashoffset: 150 - progress * 150 });
      gsap.set(markers, { opacity: markersOpacity, scale: selectedErrand ? 1 : 0.94 });
      gsap.set(momo, { x: progress * 14, y: selectedErrand ? 0 : 8 });
      return;
    }

    const context = gsap.context(() => {
      gsap.to(route, {
        opacity: routeOpacity,
        strokeDashoffset: 150 - progress * 150,
        duration: 0.45,
        ease: "power2.out",
      });
      gsap.to(markers, {
        opacity: markersOpacity,
        scale: selectedErrand ? 1 : 0.94,
        duration: 0.4,
        ease: "back.out(1.4)",
      });
      gsap.to(momo, {
        x: progress * 14,
        y: selectedErrand ? 0 : 8,
        duration: 0.55,
        ease: "power2.out",
      });
    }, rootRef);

    return () => context.revert();
  }, [completedSteps.length, reducedMotion, selectedErrand]);

  function chooseErrand(errandId: M18ErrandId) {
    setSelectedErrand(errandId);
    setCompletedSteps(["name-errand"]);
    setConsent(false);
    setPrepared(false);
    const errand = M18_ERRANDS.find((item) => item.id === errandId);
    setAnnouncement(`${errand?.label ?? "Diligencia"} elegida. Ahora: reúne lo mínimo.`);
  }

  function completeStep(stepId: M18ChecklistId) {
    if (!selectedErrand || !canCompleteM18Step(completedSteps, stepId)) return;

    const stepIndex = completedSteps.length;
    const nextSteps = [...completedSteps, stepId];
    const nextStep = M18_CHECKLIST_STEPS[stepIndex + 1];
    setCompletedSteps(nextSteps);
    setPrepared(false);
    setAnnouncement(
      nextStep
        ? `${M18_CHECKLIST_STEPS[stepIndex].label} listo. Ahora: ${nextStep.label.toLowerCase()}.`
        : "La diligencia ya tiene una secuencia amable. Elige una modalidad para acompañarla.",
    );
  }

  function resetExperience() {
    setSelectedErrand(null);
    setCompletedSteps([]);
    setMode(null);
    setConsent(false);
    setPrepared(false);
    setAnnouncement("Elige una diligencia para comenzar.");
  }

  function changeMode(nextMode: M18Mode) {
    setMode(nextMode);
    setConsent(false);
    setPrepared(false);
    setAnnouncement(`${M18_MODE_COPY[nextMode].label} seleccionado. Revisa sus límites antes de continuar.`);
  }

  function revokeConsent() {
    setConsent(false);
    setPrepared(false);
    setAnnouncement("Consentimiento retirado. La propuesta local dejó de estar preparada.");
  }

  function prepareProposal() {
    if (!selectedErrand || !checklistComplete || !mode || !consent) return;
    setPrepared(true);
    setAnnouncement("Propuesta preparada solo en esta tarjeta; no se contactó ni reservó nada.");
  }

  const sceneDescription = selectedErrandDetails
    ? `Ruta esquemática para ${selectedErrandDetails.label.toLowerCase()}: salida, paso, destino genérico y regreso.`
    : "Un recorrido esquemático espera una diligencia; no representa una ubicación real ni usa geolocalización.";

  return (
    <section
      ref={rootRef}
      className={styles.root}
      data-state={semanticState}
      data-reduced-motion={reducedMotion}
      aria-labelledby={titleId}
    >
      <header className={styles.intro}>
        <p className={styles.eyebrow}>M18 · Acompañamiento · módulo planificado</p>
        <h2 id={titleId}>Cómplice de <em>diligencias.</em></h2>
        <p className={styles.lede}>{m18Manifest.copy.promise} El plan se queda en esta tarjeta: nadie reserva, compra, contacta ni recibe tu ubicación.</p>
        <p className={styles.statusNote} role="note">
          Esta tarjeta prepara una propuesta local. El mapa es esquemático, no muestra una ruta real y no usa geolocalización precisa.
        </p>
      </header>

      <div className={styles.workspace}>
        <div className={styles.sceneCard}>
          <div className={styles.sceneHeader}>
            <div>
              <p className={styles.eyebrow}>Escena vectorial</p>
              <h3>Una ruta con compañía</h3>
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
              <title id={svgTitleId}>Mapa esquemático de una diligencia acompañada</title>
              <desc id={svgDescriptionId}>{sceneDescription} Es una ilustración abstracta y no contiene datos de ubicación.</desc>
              <rect className={styles.canvas} x="0" y="0" width="640" height="390" rx="28" />
              <path className={styles.road} d="M26 314c91-49 139-10 217-44 76-33 91-111 190-125 67-10 100 17 181-35" />
              <path className={styles.roadMark} d="M26 314c91-49 139-10 217-44 76-33 91-111 190-125 67-10 100 17 181-35" />

              <g ref={routeRef} className={styles.route} aria-hidden="true">
                <path className={styles.routeLine} pathLength="150" d="M56 289c84-35 126-8 200-39 75-31 91-105 184-118 62-9 95 15 159-25" />
              </g>

              <g ref={markersRef} className={styles.markers} aria-hidden="true">
                <g className={styles.marker}>
                  <circle className={styles.markerDisc} cx="60" cy="288" r="22" />
                  <path className={styles.markerIcon} d="M60 277v22m-8-11h16" />
                </g>
                <g className={styles.marker}>
                  <circle className={styles.markerDisc} cx="264" cy="250" r="22" />
                  <path className={styles.markerIcon} d="M255 249h18m-9-9v18" />
                </g>
                <g className={styles.marker}>
                  <circle className={styles.markerDisc} cx="444" cy="126" r="22" />
                  <path className={styles.markerIcon} d="M436 126h16m-8-8v16" />
                </g>
                <g className={styles.marker}>
                  <circle className={styles.markerDisc} cx="580" cy="102" r="22" />
                  <path className={styles.markerIcon} d="M572 102h16m-8-8v16" />
                </g>
              </g>

              <g className={styles.mapLabel} aria-hidden="true">
                <rect x="28" y="326" width="79" height="25" rx="12" />
                <text x="67" y="343">salida</text>
                <rect x="225" y="278" width="80" height="25" rx="12" />
                <text x="265" y="295">paso</text>
                <rect x="391" y="79" width="106" height="25" rx="12" />
                <text x="444" y="96">destino genérico</text>
                <rect x="536" y="133" width="80" height="25" rx="12" />
                <text x="576" y="150">regreso</text>
              </g>

              <g ref={momoRef} className={styles.momo} aria-hidden="true">
                <ellipse className={styles.momoShadow} cx="315" cy="350" rx="43" ry="8" />
                <path className={styles.momoBody} d="M282 286c-3-28 11-49 33-49s36 21 33 49v54h-66Z" />
                <path className={styles.momoHead} d="M279 247c0-30 14-49 36-49s36 19 36 49c0 25-14 42-36 42s-36-17-36-42Z" />
                <path className={styles.momoScarf} d="M283 278c17 11 47 11 64 0l-4 17c-18 9-39 9-56 0Z" />
                <ellipse className={styles.momoEye} cx="301" cy="245" rx="4" ry="7" />
                <ellipse className={styles.momoEye} cx="329" cy="245" rx="4" ry="7" />
                <path className={styles.momoSmile} d="M304 260c6 6 14 6 20 0" />
                <circle className={styles.momoCheek} cx="288" cy="260" r="5" />
                <circle className={styles.momoCheek} cx="342" cy="260" r="5" />
                <path className={styles.momoArm} d="M286 296c-17 5-22 17-30 31m58-31c16 5 22 17 30 31" />
              </g>
            </svg>
            <figcaption id={fallbackId} className={styles.fallback}>
              <strong>Ruta accesible:</strong> {sceneDescription} {reducedMotion ? "La animación está reducida; el checklist y el estado siguen disponibles como texto y controles." : "La ilustración acompaña, pero no es necesaria: todos los pasos aparecen debajo."}
            </figcaption>
          </figure>

          <p className={styles.liveStatus} role="status" aria-live="polite">{announcement}</p>
          <div className={styles.progressRow}>
            <div
              className={styles.progressTrack}
              role="progressbar"
              aria-label="Progreso de preparación de la diligencia"
              aria-valuemin={0}
              aria-valuemax={M18_CHECKLIST_STEPS.length}
              aria-valuenow={completedSteps.length}
            >
              <span className={styles.progressValue} style={{ width: `${(completedSteps.length / M18_CHECKLIST_STEPS.length) * 100}%` }} />
            </div>
            <span className={styles.progressText}>{completedSteps.length}/{M18_CHECKLIST_STEPS.length} pasos</span>
          </div>
        </div>

        <div className={styles.controls}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>Interacción principal</p>
              <h3>Una diligencia a la vez</h3>
            </div>
            <button className={styles.resetButton} type="button" onClick={resetExperience}>Reiniciar</button>
          </div>
          <p className={styles.helper}>Elige una opción genérica. No hace falta escribir una dirección, un comercio ni un dato personal.</p>

          <div className={styles.errandOptions} role="group" aria-label="Tipo de diligencia">
            {M18_ERRANDS.map((errand) => {
              const selected = selectedErrand === errand.id;
              return (
                <button
                  className={classNames(styles.errandButton, selected && styles.errandButtonActive)}
                  type="button"
                  key={errand.id}
                  aria-pressed={selected}
                  onClick={() => chooseErrand(errand.id)}
                >
                  <span className={styles.errandLabel}>{errand.label}</span>
                  <small>{errand.description}</small>
                </button>
              );
            })}
          </div>

          <ol className={styles.checklist} aria-label="Checklist para acompañar la diligencia">
            {M18_CHECKLIST_STEPS.map((step, index) => {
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
            <h3>Acompañar sin invadir</h3>
          </div>
          <span className={styles.duration}>{m18Manifest.planner.duration}</span>
        </div>

        <div className={styles.modePicker} role="group" aria-label="Modalidad de acompañamiento">
          {(Object.keys(M18_MODE_COPY) as M18Mode[]).map((option) => (
            <button
              className={classNames(styles.modeButton, mode === option && styles.modeButtonActive)}
              key={option}
              type="button"
              aria-pressed={mode === option}
              onClick={() => changeMode(option)}
            >
              {M18_MODE_COPY[option].label}
            </button>
          ))}
        </div>
        <div className={styles.modePanel} role="status">
          <strong>{M18_MODE_COPY[displayedMode].label}:</strong> {M18_MODE_COPY[displayedMode].description} {M18_MODE_COPY[displayedMode].cue}
        </div>

        <div className={styles.plannerGrid}>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-ingredients`}>
            <h4 id={`${plannerId}-ingredients`}>Ingredientes</h4>
            <ul>{m18Manifest.planner.ingredients.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-materials`}>
            <h4 id={`${plannerId}-materials`}>Materiales</h4>
            <ul>{m18Manifest.planner.materials.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-preparation`}>
            <h4 id={`${plannerId}-preparation`}>Preparación</h4>
            <ol>{m18Manifest.planner.preparation.map((item) => <li key={item}>{item}</li>)}</ol>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-alternatives`}>
            <h4 id={`${plannerId}-alternatives`}>Alternativas</h4>
            <p><strong>Gratis:</strong> {m18Manifest.planner.freeAlternative}</p>
            <p><strong>Económica:</strong> {m18Manifest.planner.economicAlternative}</p>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-contexts`}>
            <h4 id={`${plannerId}-contexts`}>Modalidades</h4>
            <p><strong>Casa:</strong> {m18Manifest.planner.atHome}</p>
            <p><strong>Exterior:</strong> {m18Manifest.planner.outdoors}</p>
            <p><strong>Remoto:</strong> {m18Manifest.planner.remote}</p>
          </section>
          <section className={classNames(styles.plannerCard, styles.plannerCardSafety)} aria-labelledby={`${plannerId}-care`}>
            <h4 id={`${plannerId}-care`}>Seguridad y consentimiento</h4>
            <p>{m18Manifest.planner.safety}</p>
            <p>{m18Manifest.planner.consent}</p>
          </section>
        </div>

        <label className={styles.consent}>
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => {
              setConsent(event.target.checked);
              setPrepared(false);
              setAnnouncement(event.target.checked ? "Consentimiento dado; todavía puedes retirarlo antes o después de preparar." : "Consentimiento retirado; la propuesta local no está preparada.");
            }}
          />
          <span>Doy consentimiento para preparar esta propuesta local y entiendo que puedo retirarlo en cualquier momento.</span>
        </label>
        <div className={styles.actionRow}>
          <button className={styles.proposalButton} type="button" onClick={prepareProposal} disabled={!selectedErrand || !checklistComplete || !mode || !consent}>
            {prepared ? "Propuesta preparada" : "Preparar propuesta local"}
          </button>
          {consent && <button className={styles.revokeButton} type="button" onClick={revokeConsent}>Retirar consentimiento</button>}
        </div>
        <p className={styles.proposalStatus} role="status" aria-live="polite">
          {prepared
            ? "Estado local: propuesta preparada. No se reservó, compró, contactó ni envió ningún mensaje. Puedes retirar el consentimiento."
            : !selectedErrand
              ? "Elige una diligencia para comenzar."
              : !checklistComplete
                ? "Completa el checklist para continuar."
                : !mode
                  ? "Elige si acompañarán desde casa, exterior o a distancia."
                  : consent ? "Puedes preparar una propuesta local o retirar el consentimiento." : "Marca el consentimiento explícito para preparar la propuesta."}
        </p>
      </div>
    </section>
  );
}

export default M18Experience;
