"use client";

import { useEffect, useId, useRef, useState } from "react";
import { gsap } from "gsap";
import {
  M12_MODE_COPY,
  M12_RHYTHMS,
  getM12Rhythm,
  getM12SemanticState,
  m12Manifest,
  type M12PlannerMode,
  type M12RhythmId,
} from "./manifest";
import styles from "./M12Experience.module.css";

function classNames(...names: Array<string | false | undefined>) {
  return names.filter(Boolean).join(" ");
}

function DancingPair({
  leftDancerRef,
  rightDancerRef,
  sparkRef,
  complete,
}: {
  leftDancerRef: React.RefObject<SVGGElement | null>;
  rightDancerRef: React.RefObject<SVGGElement | null>;
  sparkRef: React.RefObject<SVGGElement | null>;
  complete: boolean;
}) {
  return (
    <svg className={styles.sceneArt} viewBox="0 0 420 270" role="img" aria-label="Momo y Pipo practican una secuencia de baile ilustrada">
      <defs>
        <linearGradient id="m12-stage" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff8f8" />
          <stop offset="1" stopColor="#f6dced" />
        </linearGradient>
      </defs>
      <rect className={styles.sceneGlow} x="12" y="12" width="396" height="246" rx="34" />
      <path className={styles.musicLine} d="M38 74h50m244 0h50M28 102h38m288 0h38" />
      <ellipse className={styles.stage} cx="210" cy="222" rx="154" ry="22" />
      <g ref={leftDancerRef} transform="translate(42 30)">
        <ellipse className={styles.dancerShadow} cx="72" cy="191" rx="47" ry="8" />
        <circle className={styles.momoHead} cx="72" cy="55" r="31" />
        <path className={styles.momoEar} d="M48 35 33 17l24 9m31 9 15-18-24 9" />
        <circle className={styles.eye} cx="62" cy="55" r="3.5" />
        <circle className={styles.eye} cx="82" cy="55" r="3.5" />
        <path className={styles.smile} d="M63 69c6 5 12 5 18 0" />
        <path className={styles.momoBody} d="M44 97c5-19 16-27 28-27s23 8 28 27l-6 61H50Z" />
        <path className={styles.arm} d="M49 104 16 82m79 22 30-28" />
        <path className={styles.leg} d="m61 154-9 38m26-38 14 38" />
        <path className={styles.foot} d="m52 192-17 2m57-2 18 4" />
        <circle className={styles.cheek} cx="48" cy="67" r="5" />
        <circle className={styles.cheek} cx="96" cy="67" r="5" />
      </g>
      <g ref={rightDancerRef} transform="translate(220 31)">
        <ellipse className={styles.dancerShadow} cx="72" cy="190" rx="47" ry="8" />
        <circle className={styles.pipoHead} cx="72" cy="55" r="31" />
        <path className={styles.pipoEar} d="M49 35 35 20l23 7m30 8 15-15-24 8" />
        <circle className={styles.eye} cx="62" cy="55" r="3.5" />
        <circle className={styles.eye} cx="82" cy="55" r="3.5" />
        <path className={styles.smile} d="M63 69c6 5 12 5 18 0" />
        <path className={styles.pipoBody} d="M44 97c5-19 16-27 28-27s23 8 28 27l-6 61H50Z" />
        <path className={styles.arm} d="M49 104 17 78m79 26 31-22" />
        <path className={styles.leg} d="m61 154-14 38m26-38 9 38" />
        <path className={styles.foot} d="m47 192-18 4m53-4 18 1" />
        <circle className={styles.cheek} cx="48" cy="67" r="5" />
        <circle className={styles.cheek} cx="96" cy="67" r="5" />
      </g>
      <g ref={sparkRef} className={classNames(styles.spark, complete && styles.sparkComplete)} aria-hidden="true">
        <path d="m210 66 4 12 12 4-12 4-4 13-4-13-12-4 12-4Z" />
        <circle cx="171" cy="45" r="4" />
        <circle cx="249" cy="44" r="4" />
      </g>
    </svg>
  );
}

export function M12Experience() {
  const [rhythmId, setRhythmId] = useState<M12RhythmId | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [consent, setConsent] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [mode, setMode] = useState<M12PlannerMode>("home");
  const [announcement, setAnnouncement] = useState("Escoge un ritmo para comenzar.");
  const titleId = useId();
  const leftDancerRef = useRef<SVGGElement | null>(null);
  const rightDancerRef = useRef<SVGGElement | null>(null);
  const sparkRef = useRef<SVGGElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const rhythm = rhythmId ? getM12Rhythm(rhythmId) : null;

  const semanticState = getM12SemanticState({
    rhythmSelected: Boolean(rhythm),
    isPlaying,
    completed,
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
    if (!rhythm || !isPlaying) return;

    timelineRef.current?.kill();

    if (reducedMotion) {
      gsap.set([leftDancerRef.current, rightDancerRef.current], { x: 0, y: 0, rotation: 0 });
      gsap.set(sparkRef.current, { autoAlpha: 1, scale: 1 });
      setActiveStep(rhythm.steps.length);
      setCompleted(true);
      setIsPlaying(false);
      setAnnouncement(`Secuencia completa: ${rhythm.steps.join("; ")}. Las animaciones están reducidas.`);
      return;
    }

    const stepDuration = rhythm.stepDurationMs / 1000;
    const xPositions = [-12, 8, 12, -8];
    const rotations = [-4, 3, 4, -3];
    const timeline = gsap.timeline({ defaults: { ease: "power2.inOut" } });

    timelineRef.current = timeline;
    gsap.set([leftDancerRef.current, rightDancerRef.current], { x: 0, y: 0, rotation: 0, transformOrigin: "50% 100%" });
    gsap.set(sparkRef.current, { autoAlpha: 0.55, scale: 0.9, transformOrigin: "50% 50%" });

    rhythm.steps.forEach((step, index) => {
      const position = index * stepDuration;
      timeline.call(() => {
        setActiveStep(index + 1);
        setAnnouncement(`Paso ${index + 1} de ${rhythm.steps.length}: ${step}.`);
      }, [], position);
      timeline.to(leftDancerRef.current, { x: xPositions[index], y: index % 2 ? -5 : 0, rotation: rotations[index], duration: stepDuration }, position);
      timeline.to(rightDancerRef.current, { x: -xPositions[index], y: index % 2 ? 0 : -5, rotation: -rotations[index], duration: stepDuration }, position);
      timeline.to(sparkRef.current, { autoAlpha: index === rhythm.steps.length - 1 ? 1 : 0.7, scale: index === rhythm.steps.length - 1 ? 1.12 : 1, duration: stepDuration / 2 }, position);
    });

    timeline.eventCallback("onComplete", () => {
      setActiveStep(rhythm.steps.length);
      setCompleted(true);
      setIsPlaying(false);
      setAnnouncement("Secuencia completa. Pueden repetirla, adaptarla o simplemente celebrar la pose final.");
    });

    return () => {
      timeline.kill();
      if (timelineRef.current === timeline) timelineRef.current = null;
    };
  }, [isPlaying, reducedMotion, rhythm]);

  function chooseRhythm(nextRhythmId: M12RhythmId) {
    if (isPlaying && nextRhythmId === rhythmId) return;
    const nextRhythm = getM12Rhythm(nextRhythmId);
    timelineRef.current?.kill();
    setRhythmId(nextRhythmId);
    setActiveStep(0);
    setCompleted(false);
    setConsent(false);
    setPrepared(false);
    setIsPlaying(true);
    setAnnouncement(`${nextRhythm.label} seleccionado. Empieza una secuencia visual de cuatro pasos; no se reproduce audio.`);
  }

  function replayRhythm() {
    if (!rhythm || isPlaying) return;
    setConsent(false);
    timelineRef.current?.kill();
    setActiveStep(0);
    setCompleted(false);
    setPrepared(false);
    setIsPlaying(true);
    setAnnouncement(`Repetimos ${rhythm.label}. Puedes seguirlo, adaptarlo o quedarte mirando.`);
  }

  function resetExperience() {
    timelineRef.current?.kill();
    setRhythmId(null);
    setMode("home");
    setActiveStep(0);
    setCompleted(false);
    setConsent(false);
    setPrepared(false);
    setIsPlaying(false);
    setAnnouncement("Escoge un ritmo para comenzar.");
    gsap.set([leftDancerRef.current, rightDancerRef.current], { x: 0, y: 0, rotation: 0 });
    gsap.set(sparkRef.current, { autoAlpha: 0.55, scale: 0.9 });
  }

  function prepareProposal() {
    if (!rhythm || !completed || !consent) return;
    setPrepared(true);
    setAnnouncement(`Cuatro pasos al ritmo de «${rhythm.label}».`);
  }

  return (
    <section className={styles.root} data-reduced-motion={reducedMotion} aria-labelledby={`${titleId}-title`}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>M12 · Disfrute · Demo local</p>
        <h2 className={styles.title} id={`${titleId}-title`}>Una canción y <em>dos pies izquierdos</em></h2>
        <p className={styles.lede}>Bailar no tiene que verse bien. Escoge un ritmo y deja que una secuencia visual de cuatro pasos les dé una excusa para moverse, reírse o simplemente acompañarse.</p>
        <p className={styles.statusNote} role="note">Esta tarjeta no reproduce audio ni solicita permisos de dispositivo.</p>
      </div>

      <div className={styles.workspace}>
        <div className={styles.scene}>
          <div className={styles.sceneTopline}>
            <span>Dos pies izquierdos</span>
            <span className={styles.stateBadge} data-state={semanticState}>{rhythm?.label ?? "Sin ritmo"}</span>
          </div>
          <div className={styles.illustration}>
            <DancingPair leftDancerRef={leftDancerRef} rightDancerRef={rightDancerRef} sparkRef={sparkRef} complete={completed} />
            <div className={styles.stepCard}>
              <span className={styles.stepCount}>{rhythm ? `${Math.min(activeStep, rhythm.steps.length)}/${rhythm.steps.length}` : "—"}</span>
              <span>{rhythm ? (activeStep > 0 && activeStep <= rhythm.steps.length ? rhythm.steps[activeStep - 1] : completed ? "Pose final" : "Listos para empezar") : "Elige un ritmo"}</span>
            </div>
          </div>
          <p className={styles.liveStatus} role="status" aria-live="polite">{announcement}</p>
          <p className={styles.fallback}>Sigue los cuatro pasos de la lista a tu ritmo. Puedes hacerlos en una silla o marcar el pulso con las manos. No necesitas cámara ni micrófono.</p>
        </div>

        <div className={styles.controls}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>A tu ritmo</p>
              <h3>Elige el pulso</h3>
            </div>
            <button className={styles.resetButton} type="button" onClick={resetExperience}>Empezar de nuevo</button>
          </div>
          <p className={styles.helper}>La tarjeta usa un pulso visual propio. Si quieren una canción, pueden elegirla ustedes por separado; no hay audio integrado ni acceso a bibliotecas musicales.</p>

          <fieldset className={styles.rhythmFieldset}>
            <legend>Ritmos visuales</legend>
            <div className={styles.rhythmGrid}>
              {M12_RHYTHMS.map((option) => (
                <button
                  className={classNames(styles.rhythmButton, rhythmId === option.id && styles.rhythmButtonActive)}
                  key={option.id}
                  type="button"
                  aria-pressed={rhythmId === option.id}
                  onClick={() => chooseRhythm(option.id)}
                >
                  <span className={styles.rhythmLabel}>{option.label}</span>
                  <span className={styles.rhythmTempo}>{option.tempo}</span>
                  <span className={styles.rhythmDescription}>{option.description}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className={styles.sequence} role="group" aria-labelledby={`${titleId}-sequence-title`}>
            <div className={styles.sequenceHeading}>
              <h4 id={`${titleId}-sequence-title`}>Cuatro pasos, cero presión</h4>
              <button className={styles.replayButton} type="button" onClick={replayRhythm} disabled={!rhythm || isPlaying}>Repetir pasos</button>
            </div>
            <ol className={styles.stepList} aria-label={rhythm ? `Pasos del ritmo ${rhythm.label}` : "Pasos del ritmo"}>
              {(rhythm?.steps ?? ["Elige un ritmo", "Lee el paso", "Muévete como quieras", "Celebra la pose"]).map((step, index) => {
                const current = isPlaying && index + 1 === activeStep;
                const done = completed || index + 1 < activeStep;
                return (
                  <li className={styles.stepItem} data-state={done ? "done" : current ? "active" : "waiting"} aria-current={current ? "step" : undefined} key={step}>
                    <span className={styles.stepNumber} aria-hidden="true">{done ? "✓" : index + 1}</span>
                    <span>{step}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>

      <div className={styles.planner}>
        <div className={styles.plannerHeading}>
          <div>
            <p className={styles.eyebrow}>Antes de bailar</p>
            <h3>Una invitación a moverse juntos</h3>
          </div>
          <span className={styles.duration}>{m12Manifest.planner.duration}</span>
        </div>

        <div className={styles.modePicker} role="group" aria-label="Modalidad del momentito">
          {(Object.keys(M12_MODE_COPY) as M12PlannerMode[]).map((option) => (
            <button
              className={classNames(styles.modeButton, mode === option && styles.modeButtonActive)}
              key={option}
              type="button"
              aria-pressed={mode === option}
              onClick={() => {
                if (mode === option) return;
                setMode(option);
                setPrepared(false);
                setConsent(false);
              }}
            >
              {M12_MODE_COPY[option].label}
            </button>
          ))}
        </div>
        <p className={styles.modePanel} role="status">{M12_MODE_COPY[mode].description}</p>

        <div className={styles.plannerGrid}>
          <section className={styles.plannerCard} aria-labelledby={`${titleId}-ingredients`}>
            <h4 id={`${titleId}-ingredients`}>Ingredientes</h4>
            <ul>{m12Manifest.planner.ingredients.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${titleId}-materials`}>
            <h4 id={`${titleId}-materials`}>Materiales</h4>
            <ul>{m12Manifest.planner.materials.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${titleId}-preparation`}>
            <h4 id={`${titleId}-preparation`}>Preparación</h4>
            <ol>{m12Manifest.planner.preparation.map((item) => <li key={item}>{item}</li>)}</ol>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${titleId}-alternatives`}>
            <h4 id={`${titleId}-alternatives`}>Alternativas</h4>
            <p><strong>Gratis:</strong> {m12Manifest.planner.freeAlternative}</p>
            <p><strong>Económica:</strong> {m12Manifest.planner.economicAlternative}</p>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${titleId}-contexts`}>
            <h4 id={`${titleId}-contexts`}>Modalidades</h4>
            <p><strong>Casa:</strong> {m12Manifest.planner.atHome}</p>
            <p><strong>Exterior:</strong> {m12Manifest.planner.outdoors}</p>
            <p><strong>Remoto:</strong> {m12Manifest.planner.remote}</p>
          </section>
          <section className={classNames(styles.plannerCard, styles.plannerCardSafety)} aria-labelledby={`${titleId}-care`}>
            <h4 id={`${titleId}-care`}>Seguridad y consentimiento</h4>
            <p>{m12Manifest.planner.safety}</p>
            <p>{m12Manifest.planner.consent}</p>
          </section>
        </div>

        <label className={styles.consent}>
          <input type="checkbox" disabled={!completed} checked={consent} onChange={(event) => { setConsent(event.target.checked); setPrepared(false); }} />
          <span>Acepto este ritmo y esta modalidad. Podemos adaptar los pasos, apagar la cámara o decir que no.</span>
        </label>
        <button className={styles.proposalButton} type="button" onClick={prepareProposal} disabled={!rhythm || !completed || !consent || prepared}>
          {prepared ? "Propuesta preparada en esta tarjeta" : "Preparar propuesta"}
        </button>
        <p className={styles.proposalStatus} role="status" aria-live="polite">
          {prepared ? `Propuesta lista. ${rhythm?.label} · ${M12_MODE_COPY[mode].label}. Sin audio, permisos, envíos ni reservas.` : "Para preparar la propuesta elige un ritmo, completa sus pasos y confirma el consentimiento."}
        </p>
      </div>
    </section>
  );
}

export default M12Experience;
