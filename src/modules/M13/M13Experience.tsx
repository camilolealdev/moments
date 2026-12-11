"use client";

import { gsap } from "gsap";
import { useEffect, useId, useRef, useState, type RefObject } from "react";
import {
  canRevealM13Prompt,
  formatM13Timer,
  getM13SemanticState,
  getNextM13Prompt,
  isM13Personalized,
  M13_CONVERSATION_PROMPTS,
  M13_FIELD_LIMITS,
  M13_MODE_COPY,
  M13_SESSION_SECONDS,
  m13Manifest,
  normalizeM13Text,
  type M13Draft,
  type M13PlannerMode,
  type M13ConversationPromptId,
} from "./manifest";
import styles from "./M13Experience.module.css";

const initialDraft: M13Draft = { from: "", to: "", note: "" };

function classNames(...names: Array<string | false | undefined>) {
  return names.filter(Boolean).join(" ");
}

function Person({ side, label }: { side: "left" | "right"; label: string }) {
  return (
    <g className={side === "left" ? styles.personLeft : styles.personRight} aria-hidden="true">
      <ellipse className={styles.personShadow} cx={side === "left" ? 126 : 474} cy="275" rx="67" ry="10" />
      <path className={styles.personBody} d={side === "left" ? "M82 178c7-33 30-51 44-51s37 18 44 51v74H82Z" : "M430 178c7-33 30-51 44-51s37 18 44 51v74h-88Z"} />
      <circle className={styles.personHead} cx={side === "left" ? 126 : 474} cy="103" r="49" />
      <path className={styles.personHair} d={side === "left" ? "M80 102c4-43 28-66 52-66 29 0 43 27 44 63-14-12-25-20-43-20-20 0-32 10-53 23Z" : "M428 99c2-38 20-63 48-63 25 0 48 25 48 67-17-17-34-24-52-24-17 0-29 7-44 20Z"} />
      <ellipse className={styles.personEye} cx={side === "left" ? 108 : 456} cy="104" rx="5" ry="8" />
      <ellipse className={styles.personEye} cx={side === "left" ? 143 : 491} cy="104" rx="5" ry="8" />
      <path className={styles.personSmile} d={side === "left" ? "M111 125c9 8 20 8 29 0" : "M459 125c9 8 20 8 29 0"} />
      <circle className={styles.personCheek} cx={side === "left" ? 93 : 441} cy="120" r="7" />
      <circle className={styles.personCheek} cx={side === "left" ? 159 : 507} cy="120" r="7" />
      <text className={styles.personLabel} x={side === "left" ? 126 : 474} y="296" textAnchor="middle">{label}</text>
    </g>
  );
}

function ConversationScene({
  from,
  to,
  revealedCount,
  bubbleRefs,
  timerArcRef,
}: {
  from: string;
  to: string;
  revealedCount: number;
  bubbleRefs: RefObject<Array<SVGGElement | null>>;
  timerArcRef: RefObject<SVGCircleElement | null>;
}) {
  return (
    <svg className={styles.sceneSvg} viewBox="0 0 600 330" role="img" aria-label={`Escena de conversación entre ${from || "dos personas"} y ${to || "alguien querido"}`}>
      <defs>
        <linearGradient id="m13-sky" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#eee8ff" />
          <stop offset="1" stopColor="#fff8ec" />
        </linearGradient>
        <linearGradient id="m13-clock" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#8b78c9" />
          <stop offset="1" stopColor="#e6a1a7" />
        </linearGradient>
      </defs>
      <rect x="16" y="18" width="568" height="284" rx="32" fill="url(#m13-sky)" stroke="#30294a" strokeOpacity=".12" strokeWidth="3" />
      <path d="M44 258c90-30 422-30 512 0" fill="none" stroke="#8b78c9" strokeDasharray="3 13" strokeLinecap="round" strokeOpacity=".35" strokeWidth="5" />
      <Person side="left" label={from || "Tú"} />
      <Person side="right" label={to || "Tu persona"} />
      <g className={styles.clock} aria-hidden="true">
        <circle cx="300" cy="244" r="34" fill="#fffdf8" stroke="#30294a" strokeOpacity=".14" strokeWidth="3" />
        <circle ref={timerArcRef} cx="300" cy="244" r="28" fill="none" stroke="url(#m13-clock)" strokeDasharray="176" strokeDashoffset={176 - Math.max(0, Math.min(176, (revealedCount / M13_CONVERSATION_PROMPTS.length) * 176))} strokeLinecap="round" strokeWidth="5" transform="rotate(-90 300 244)" />
        <path d="M300 223v22l12 8" fill="none" stroke="#30294a" strokeLinecap="round" strokeWidth="3" />
      </g>
      {M13_CONVERSATION_PROMPTS.map((prompt, index) => (
        <g
          className={styles.bubble}
          data-visible={index < revealedCount ? "true" : "false"}
          key={prompt.id}
          ref={(node) => { bubbleRefs.current[index] = node; }}
          aria-hidden="true"
        >
          <path className={index % 2 === 0 ? styles.bubbleLeft : styles.bubbleRight} d={index % 2 === 0 ? "M70 40h208a16 16 0 0 1 16 16v40a16 16 0 0 1-16 16H155l-21 18 3-18H70a16 16 0 0 1-16-16V56a16 16 0 0 1 16-16Z" : "M322 57h208a16 16 0 0 1 16 16v40a16 16 0 0 1-16 16H445l3 18-21-18H322a16 16 0 0 1-16-16V73a16 16 0 0 1 16-16Z"} />
          <text className={styles.bubbleText} x={index % 2 === 0 ? 168 : 426} y={index % 2 === 0 ? 79 : 96} textAnchor="middle">{prompt.label}</text>
          <text className={styles.bubbleHint} x={index % 2 === 0 ? 168 : 426} y={index % 2 === 0 ? 101 : 118} textAnchor="middle">{index < revealedCount ? "una pregunta suave" : "cuando estén listos"}</text>
        </g>
      ))}
    </svg>
  );
}

function LabeledInput({
  id,
  label,
  value,
  placeholder,
  maxLength,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  maxLength: number;
  onChange: (value: string) => void;
}) {
  return (
    <label className={styles.fieldLabel} htmlFor={id}>
      <span>{label}</span>
      <input id={id} className={styles.input} value={value} maxLength={maxLength} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

export function M13Experience() {
  const [draft, setDraft] = useState<M13Draft>(initialDraft);
  const [mode, setMode] = useState<M13PlannerMode>("home");
  const [active, setActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(M13_SESSION_SECONDS);
  const [revealed, setRevealed] = useState<M13ConversationPromptId[]>([]);
  const [consent, setConsent] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [announcement, setAnnouncement] = useState("Escribe dos nombres para preparar el espacio.");
  const rootRef = useRef<HTMLElement>(null);
  const bubbleRefs = useRef<Array<SVGGElement | null>>([]);
  const timerArcRef = useRef<SVGCircleElement>(null);
  const id = useId().replaceAll(":", "");
  const titleId = `${id}-title`;
  const plannerId = `${id}-planner`;
  const personalized = isM13Personalized(draft);
  const nextPrompt = getNextM13Prompt(revealed);
  const conversationComplete = revealed.length === M13_CONVERSATION_PROMPTS.length;
  const semanticState = getM13SemanticState({
    personalized,
    active,
    paused,
    revealedCount: revealed.length,
    promptCount: M13_CONVERSATION_PROMPTS.length,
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
    if (!active || remainingSeconds <= 0) return;
    const intervalId = window.setInterval(() => {
      setRemainingSeconds((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [active, remainingSeconds]);

  useEffect(() => {
    if (remainingSeconds === 0 && active) {
      setActive(false);
      setPaused(false);
      setAnnouncement("El tiempo suave llegó a cero. Pueden cerrar, continuar sin reloj o reiniciar cuando quieran.");
    }
  }, [active, remainingSeconds]);

  useEffect(() => {
    const context = gsap.context(() => {
      bubbleRefs.current.forEach((bubble, index) => {
        if (!bubble) return;
        const visible = index < revealed.length;
        gsap.killTweensOf(bubble);
        if (visible && !reducedMotion && index === revealed.length - 1) {
          gsap.fromTo(bubble, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "back.out(1.4)" });
        } else {
          gsap.set(bubble, { autoAlpha: visible ? 1 : 0, y: visible ? 0 : 10 });
        }
      });
      if (timerArcRef.current) {
        const progress = 1 - remainingSeconds / M13_SESSION_SECONDS;
        if (reducedMotion) gsap.set(timerArcRef.current, { strokeDashoffset: 176 - progress * 176 });
        else gsap.to(timerArcRef.current, { strokeDashoffset: 176 - progress * 176, duration: 0.35, ease: "power2.out" });
      }
    }, rootRef);
    return () => context.revert();
  }, [reducedMotion, revealed.length, remainingSeconds]);

  function updateDraft(key: keyof M13Draft, value: string) {
    const limit = key === "note" ? M13_FIELD_LIMITS.note : M13_FIELD_LIMITS.name;
    setDraft((current) => ({ ...current, [key]: normalizeM13Text(value, limit) }));
    setPrepared(false);
  }

  function startRitual() {
    if (!personalized) return;
    if (remainingSeconds === 0) setRemainingSeconds(M13_SESSION_SECONDS);
    setActive(true);
    setPaused(false);
    setPrepared(false);
    setAnnouncement("El espacio está abierto. Avancen solo cuando les sirva; nadie tiene que responder todo.");
  }

  function togglePause() {
    if (!active && remainingSeconds <= 0) return;
    setActive((current) => !current);
    setPaused(active);
    setPrepared(false);
    setAnnouncement(active ? "El reloj quedó en pausa. La conversación también puede quedarse en silencio." : "El tiempo suave continúa cuando estén listos.");
  }

  function revealNextPrompt() {
    if (!active || !nextPrompt || !canRevealM13Prompt(revealed, nextPrompt)) return;
    const prompt = M13_CONVERSATION_PROMPTS.find((item) => item.id === nextPrompt);
    if (!prompt) return;
    const nextRevealed = [...revealed, nextPrompt];
    setRevealed(nextRevealed);
    setConsent(false);
    setPrepared(false);
    setAnnouncement(nextRevealed.length === M13_CONVERSATION_PROMPTS.length ? "Las tres burbujas están abiertas. Pueden cerrar antes, quedarse en silencio o preparar una propuesta local." : `${prompt.label} abierta. ${prompt.invitation}`);
  }

  function resetRitual() {
    setActive(false);
    setPaused(false);
    setRemainingSeconds(M13_SESSION_SECONDS);
    setRevealed([]);
    setConsent(false);
    setPrepared(false);
    setAnnouncement(personalized ? "El espacio volvió a estar en calma. Pueden comenzar cuando quieran." : "Escribe dos nombres para preparar el espacio.");
  }

  function prepareProposal() {
    if (!personalized || !conversationComplete || !consent) return;
    setPrepared(true);
    setAnnouncement("La propuesta quedó lista solo en esta tarjeta; no se grabó ni se envió nada.");
  }

  return (
    <section className={styles.module} data-reduced-motion={reducedMotion} ref={rootRef} aria-labelledby={titleId}>
      <div className={styles.scene}>
        <div className={styles.sceneHeader}>
          <div>
            <p className={styles.eyebrow}>M13 · Conectar · módulo planificado</p>
            <h2 className={styles.title} id={titleId}>Una llamada <em>sin mirar la hora.</em></h2>
            <p className={styles.lede}>{m13Manifest.copy.promise} Las burbujas son preguntas sugeridas, no mensajes enviados.</p>
          </div>
          <span className={styles.statusPill}>planned</span>
        </div>
        <div className={styles.sceneCanvas}>
          <ConversationScene from={draft.from} to={draft.to} revealedCount={revealed.length} bubbleRefs={bubbleRefs} timerArcRef={timerArcRef} />
        </div>
        <div className={styles.sceneStatus} role="status" aria-live="polite">
          <strong>Estado: {semanticState.replaceAll("-", " ")}.</strong> {announcement}
        </div>
        <p className={styles.fallback}><strong>Ruta accesible:</strong> las preguntas aparecen como texto mediante botones y el reloj funciona con iniciar, pausar y reiniciar. {reducedMotion ? "Las animaciones están reducidas." : "La animación es decorativa."}</p>
        <div className={styles.timerPanel} aria-label="Temporizador amable">
          <div>
            <span className={styles.timerLabel}>Tiempo suave restante</span>
            <strong className={styles.timerValue} aria-live="off">{formatM13Timer(remainingSeconds)}</strong>
          </div>
          <div className={styles.timerActions}>
            <button className={styles.primaryButton} type="button" onClick={startRitual} disabled={!personalized || active}>{active ? "Espacio abierto" : "Comenzar el espacio"}</button>
            <button className={styles.secondaryButton} type="button" onClick={togglePause} disabled={!active && !paused && (remainingSeconds === M13_SESSION_SECONDS || remainingSeconds === 0)}>{active ? "Pausar" : "Continuar"}</button>
            <button className={styles.textButton} type="button" onClick={resetRitual}>Reiniciar</button>
          </div>
        </div>
      </div>

      <div className={styles.editor}>
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.eyebrow}>Preparar el encuentro</p>
            <h3>Deja espacio para escucharse.</h3>
          </div>
          <span className={styles.localBadge}>sin permisos · sin mensajes</span>
        </div>
        <p className={styles.helper}>Esta tarjeta no abre una llamada, no usa micrófono ni cámara, no graba y no envía mensajes. Solo acompaña un rato que ustedes empiezan por su cuenta.</p>
        <div className={styles.formGrid}>
          <LabeledInput id={`${id}-from`} label="De parte de" value={draft.from} maxLength={M13_FIELD_LIMITS.name} placeholder="Tu nombre" onChange={(value) => updateDraft("from", value)} />
          <LabeledInput id={`${id}-to`} label="Para" value={draft.to} maxLength={M13_FIELD_LIMITS.name} placeholder="Nombre de quien recibe" onChange={(value) => updateDraft("to", value)} />
        </div>
        <label className={styles.fieldLabel} htmlFor={`${id}-note`}>
          <span>Dedicatoria opcional</span>
          <textarea id={`${id}-note`} className={styles.textarea} rows={3} maxLength={M13_FIELD_LIMITS.note} value={draft.note} placeholder="Hoy no tenemos que resolver nada…" onChange={(event) => updateDraft("note", event.target.value)} />
        </label>

        <fieldset className={styles.promptFieldset}>
          <legend>Burbujas de conversación</legend>
          <div className={styles.promptList}>
            {M13_CONVERSATION_PROMPTS.map((prompt, index) => {
              const isRevealed = revealed.includes(prompt.id);
              const isNext = nextPrompt === prompt.id;
              return (
                <div className={classNames(styles.promptCard, isRevealed && styles.promptCardRevealed)} key={prompt.id}>
                  <span className={styles.promptNumber}>{isRevealed ? "✓" : index + 1}</span>
                  <div><strong>{prompt.label}</strong><p>{isRevealed ? prompt.bubble : "Una pregunta suave aparecerá aquí."}</p></div>
                  <button className={styles.promptButton} type="button" onClick={revealNextPrompt} disabled={!active || !isNext} aria-label={`${isRevealed ? "Pregunta revelada" : isNext ? "Revelar" : "Esperar"}: ${prompt.label}`}>
                    {isRevealed ? "Abierta" : isNext ? "Revelar" : "Esperar"}
                  </button>
                </div>
              );
            })}
          </div>
        </fieldset>

        <fieldset className={styles.modeFieldset}>
          <legend>¿Cómo quieren compartirlo?</legend>
          <div className={styles.modeGrid}>
            {(Object.keys(M13_MODE_COPY) as M13PlannerMode[]).map((option) => (
              <label className={classNames(styles.modeOption, mode === option && styles.modeOptionSelected)} key={option}>
                <input type="radio" name={`${id}-mode`} value={option} checked={mode === option} onChange={() => { setMode(option); setPrepared(false); }} />
                <span><strong>{M13_MODE_COPY[option].label}</strong><small>{M13_MODE_COPY[option].description}</small></span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className={styles.consent}>
          <input type="checkbox" checked={consent} onChange={(event) => { setConsent(event.target.checked); setPrepared(false); }} />
          <span>Confirmo que ambas personas pueden pausar, cambiar la pregunta, no responder o decir que no sin presión.</span>
        </label>
        <button className={styles.prepareButton} type="button" onClick={prepareProposal} disabled={!personalized || !conversationComplete || !consent || prepared}>
          {prepared ? "Propuesta preparada en esta tarjeta" : "Preparar propuesta local"}
        </button>
        <p className={styles.proposalStatus} role="status" aria-live="polite">
          {prepared ? "Listo para conversar: no se inició una llamada, no se grabó nada y no se envió ningún mensaje." : conversationComplete ? "Revisa el consentimiento para preparar una propuesta local." : "Completa las burbujas solo si les sirven; no es obligatorio llegar al final."}
        </p>
      </div>

      <aside className={styles.planner} id={plannerId} aria-labelledby={`${plannerId}-title`}>
        <div className={styles.plannerHeader}>
          <div><p className={styles.eyebrow}>Planner completo</p><h3 id={`${plannerId}-title`}>Que hablar también sea descansar.</h3></div>
          <span className={styles.duration}>{m13Manifest.planner.duration}</span>
        </div>
        <p className={styles.modePanel} role="status"><strong>{M13_MODE_COPY[mode].label}:</strong> {M13_MODE_COPY[mode].description}</p>
        <div className={styles.plannerGrid}>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-ingredients`}><h4 id={`${plannerId}-ingredients`}>Ingredientes</h4><ul>{m13Manifest.planner.ingredients.map((item) => <li key={item}>{item}</li>)}</ul></section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-materials`}><h4 id={`${plannerId}-materials`}>Materiales</h4><ul>{m13Manifest.planner.materials.map((item) => <li key={item}>{item}</li>)}</ul></section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-preparation`}><h4 id={`${plannerId}-preparation`}>Preparación</h4><ol>{m13Manifest.planner.preparation.map((item) => <li key={item}>{item}</li>)}</ol></section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-alternatives`}><h4 id={`${plannerId}-alternatives`}>Alternativas</h4><p><strong>Gratis:</strong> {m13Manifest.planner.freeAlternative}</p><p><strong>Económica:</strong> {m13Manifest.planner.economicAlternative}</p></section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-contexts`}><h4 id={`${plannerId}-contexts`}>Modalidades</h4><p><strong>Casa:</strong> {m13Manifest.planner.atHome}</p><p><strong>Exterior:</strong> {m13Manifest.planner.outdoors}</p><p><strong>Remoto:</strong> {m13Manifest.planner.remote}</p></section>
          <section className={classNames(styles.plannerCard, styles.plannerCardSafety)} aria-labelledby={`${plannerId}-care`}><h4 id={`${plannerId}-care`}>Seguridad y consentimiento</h4><p>{m13Manifest.planner.safety}</p><p>{m13Manifest.planner.consent}</p></section>
        </div>
        <p className={styles.disclaimer}>M13 está en estado planned. Es una guía local: no inicia llamadas, no solicita permisos, no graba, no envía mensajes y no confirma una redención real.</p>
      </aside>
    </section>
  );
}

export default M13Experience;
