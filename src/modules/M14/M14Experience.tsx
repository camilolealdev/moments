"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { gsap } from "gsap";
import {
  canRevealM14Letter,
  getM14LetterMessage,
  getM14SemanticState,
  M14_DEFAULT_MESSAGE,
  M14_MAX_MESSAGE_LENGTH,
  M14_MAX_RECIPIENT_LENGTH,
  M14_MODE_COPY,
  m14Manifest,
  normalizeM14Text,
  type M14Phase,
  type M14PlannerMode,
} from "./manifest";
import styles from "./M14Experience.module.css";

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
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

function EnvelopeScene({
  envelopeRef,
  flapRef,
  sealRef,
}: {
  envelopeRef: React.RefObject<SVGGElement | null>;
  flapRef: React.RefObject<SVGPathElement | null>;
  sealRef: React.RefObject<SVGCircleElement | null>;
}) {
  return (
    <svg className={styles.envelopeSvg} viewBox="0 0 480 340" role="img" aria-label="Sobre color coral con un sello en forma de corazón">
      <defs>
        <linearGradient id="m14Envelope" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#e89b8b" />
          <stop offset="1" stopColor="#c9655e" />
        </linearGradient>
        <linearGradient id="m14Paper" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#fffdf5" />
          <stop offset="1" stopColor="#fff0df" />
        </linearGradient>
      </defs>
      <ellipse className={styles.envelopeShadow} cx="240" cy="294" rx="150" ry="18" />
      <g ref={envelopeRef} className={styles.envelopeGroup}>
        <rect x="88" y="102" width="304" height="190" rx="18" fill="url(#m14Paper)" stroke="#3f2f2c" strokeWidth="5" />
        <path d="M91 117 226 218a24 24 0 0 0 28 0l135-101" fill="#f8ddc7" stroke="#3f2f2c" strokeWidth="5" strokeLinejoin="round" />
        <path d="M91 276 197 190M389 276 283 190" fill="none" stroke="#b95c59" strokeWidth="5" strokeLinecap="round" opacity=".75" />
        <path ref={flapRef} className={styles.envelopeFlap} d="M91 113 222 220a30 30 0 0 0 36 0l131-107H91Z" fill="url(#m14Envelope)" stroke="#3f2f2c" strokeWidth="5" strokeLinejoin="round" />
        <circle ref={sealRef} className={styles.envelopeSeal} cx="240" cy="204" r="24" fill="#f1b466" stroke="#3f2f2c" strokeWidth="4" />
        <path d="M240 214c-3-4-12-8-12-15a7 7 0 0 1 12-4 7 7 0 0 1 12 4c0 7-9 11-12 15Z" fill="#fff5e5" />
      </g>
      <path className={styles.spark} d="m58 89 5 14 14 5-14 5-5 14-5-14-14-5 14-5ZM410 64l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" />
    </svg>
  );
}

export function M14Experience() {
  const instanceId = useId().replace(/:/g, "");
  const titleId = `m14-title-${instanceId}`;
  const plannerId = `m14-planner-${instanceId}`;
  const [recipient, setRecipient] = useState("");
  const [message, setMessage] = useState(M14_DEFAULT_MESSAGE);
  const [consent, setConsent] = useState(false);
  const [phase, setPhase] = useState<M14Phase>("idle");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [plannerMode, setPlannerMode] = useState<M14PlannerMode>("home");
  const sceneRef = useRef<HTMLDivElement>(null);
  const envelopeRef = useRef<SVGGElement>(null);
  const flapRef = useRef<SVGPathElement>(null);
  const sealRef = useRef<SVGCircleElement>(null);
  const letterRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const safeMessage = getM14LetterMessage(message);
  const safeRecipient = normalizeM14Text(recipient, M14_MAX_RECIPIENT_LENGTH);
  const isRevealed = phase === "letter-revealed";
  const semanticState = getM14SemanticState({
    phase,
    consent,
    reducedMotion,
    prepared,
    hasDraft: safeMessage.length > 0,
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
      if (envelopeRef.current) gsap.set(envelopeRef.current, { transformOrigin: "50% 50%" });
      if (flapRef.current) gsap.set(flapRef.current, { transformOrigin: "50% 0%", rotationX: 0 });
      if (sealRef.current) gsap.set(sealRef.current, { transformOrigin: "50% 50%", scale: 1 });
      if (letterRef.current) gsap.set(letterRef.current, { autoAlpha: 0, y: 18, rotation: -1.5 });
    }, sceneRef);
    return () => {
      timelineRef.current?.kill();
      context.revert();
    };
  }, []);

  const openLetter = () => {
    if (!canRevealM14Letter({ phase, consent, message })) return;
    setPrepared(false);
    setPhase("opening");
    timelineRef.current?.kill();

    if (reducedMotion || !flapRef.current || !sealRef.current || !letterRef.current) {
      if (flapRef.current) gsap.set(flapRef.current, { rotationX: -164 });
      if (sealRef.current) gsap.set(sealRef.current, { scale: 0.72, opacity: 0 });
      if (letterRef.current) gsap.set(letterRef.current, { autoAlpha: 1, y: 0, rotation: 0 });
      setPhase("letter-revealed");
      return;
    }

    timelineRef.current = gsap.timeline({
      defaults: { ease: "power2.out" },
      onComplete: () => setPhase("letter-revealed"),
    });
    timelineRef.current
      .to(flapRef.current, { rotationX: -164, duration: 0.65 })
      .to(sealRef.current, { scale: 0.72, opacity: 0, duration: 0.22 }, "<")
      .to(letterRef.current, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.65, ease: "back.out(1.15)" }, "-=0.12");
  };

  const prepareProposal = () => {
    if (!isRevealed || !consent) return;
    setPrepared(true);
  };

  const resetLetter = () => {
    timelineRef.current?.kill();
    if (flapRef.current) gsap.set(flapRef.current, { rotationX: 0 });
    if (sealRef.current) gsap.set(sealRef.current, { scale: 1, opacity: 1 });
    if (letterRef.current) gsap.set(letterRef.current, { autoAlpha: 0, y: 18, rotation: -1.5 });
    setPrepared(false);
    setConsent(false);
    setPhase("idle");
  };

  return (
    <section className={styles.root} data-state={semanticState} aria-labelledby={titleId}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>M14 · Palabras · 1 unidad</p>
        <h2 className={styles.title} id={titleId}>Algo que <em>nunca te dije.</em></h2>
        <p className={styles.lede}>Una carta personal para decir algo importante con calma. Lo que escribas se queda en esta vista: esta tarjeta no envía mensajes ni contacta a nadie.</p>
      </div>

      <div className={styles.workspace} ref={sceneRef}>
        <div className={styles.scene}>
          <div className={styles.sceneTopline}>
            <span>El sobre espera una intención</span>
            <span className={styles.stateBadge} data-state={semanticState}>{semanticState.replaceAll("-", " ")}</span>
          </div>
          <EnvelopeScene envelopeRef={envelopeRef} flapRef={flapRef} sealRef={sealRef} />
          <p className={styles.sceneHint}>{isRevealed ? "La carta está abierta; puedes leerla sin prisa." : "Cuando estés listo, confirma y abre el sobre."}</p>
        </div>

        <div className={styles.editor}>
          <div className={styles.editorHeading}>
            <p className={styles.eyebrow}>Tu carta</p>
            <h3>Escribe lo que quieres cuidar.</h3>
          </div>
          <label className={styles.field}>
            <span>¿Para quién? <small>Opcional</small></span>
            <input
              type="text"
              value={recipient}
              maxLength={M14_MAX_RECIPIENT_LENGTH}
              disabled={phase !== "idle"}
              onChange={(event) => setRecipient(normalizeM14Text(event.target.value, M14_MAX_RECIPIENT_LENGTH))}
              placeholder="Un nombre o apodo"
              autoComplete="off"
            />
          </label>
          <label className={styles.field}>
            <span>Mensaje <small>{message.length}/{M14_MAX_MESSAGE_LENGTH}</small></span>
            <textarea
              value={message}
              maxLength={M14_MAX_MESSAGE_LENGTH}
              disabled={phase !== "idle"}
              onChange={(event) => setMessage(normalizeM14Text(event.target.value, M14_MAX_MESSAGE_LENGTH))}
              rows={6}
            />
          </label>
          <p className={styles.privacyNote}>Privado por diseño: no guardamos este texto, no lo mandamos a servicios externos y no se comparte sin que tú lo decidas.</p>
          <label className={styles.consent}>
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
            <span>Quiero abrir esta carta y entiendo que leerla o compartirla es opcional; nadie queda obligado a responder.</span>
          </label>
          <p className={styles.status} role="status" aria-live="polite">
            {phase === "idle" && !consent ? "Falta una confirmación para abrir el sobre." : phase === "opening" ? "El sobre se está abriendo." : isRevealed ? "Carta revelada en esta vista local." : "El sobre está listo para abrirse."}
          </p>
          <p className={styles.fallback}><strong>Ruta accesible:</strong> el mensaje se muestra como texto, con controles de teclado y sin depender de movimiento. {reducedMotion ? "Las animaciones están reducidas." : "La animación es decorativa."}</p>
          <div className={styles.actions}>
            <button className={styles.primaryButton} type="button" onClick={openLetter} disabled={!consent || phase !== "idle"}>
              {phase === "opening" ? "Abriendo…" : isRevealed ? "Carta abierta" : "Abrir el sobre"}
            </button>
            {isRevealed && (
              <button className={styles.secondaryButton} type="button" onClick={resetLetter}>Editar o cerrar carta</button>
            )}
          </div>
        </div>

        <article ref={letterRef} className={`${styles.letter} ${isRevealed ? styles.letterVisible : ""}`} aria-hidden={!isRevealed}>
          <p className={styles.letterLabel}>Carta local · M14</p>
          <p className={styles.letterRecipient}>{safeRecipient ? `Para ${safeRecipient},` : "Para ti,"}</p>
          <p className={styles.letterMessage}>{safeMessage}</p>
          <p className={styles.letterSignoff}>Con cariño,<br />alguien que quería decírtelo.</p>
          <p className={styles.letterNote}>Esta carta no se envió. Si quieres compartirla, hazlo tú, cuando te parezca bien.</p>
        </article>
      </div>

      <aside className={styles.planner} id={plannerId} aria-labelledby={`${plannerId}-title`}>
        <div className={styles.plannerHeading}>
          <div>
            <p className={styles.eyebrow}>Planner completo</p>
            <h3 id={`${plannerId}-title`}>Que decirlo también sea fácil.</h3>
          </div>
          <span className={styles.duration}>{m14Manifest.planner.duration}</span>
        </div>
        <div className={styles.modePicker} role="group" aria-label="Modalidad del momentito">
          {(Object.keys(M14_MODE_COPY) as M14PlannerMode[]).map((mode) => (
            <button className={`${styles.modeButton} ${plannerMode === mode ? styles.modeButtonActive : ""}`} key={mode} type="button" aria-pressed={plannerMode === mode} onClick={() => setPlannerMode(mode)}>
              {M14_MODE_COPY[mode].label}
            </button>
          ))}
        </div>
        <p className={styles.modePanel} role="status">{M14_MODE_COPY[plannerMode].description}</p>
        <div className={styles.plannerGrid}>
          <PlannerList title="Ingredientes" items={m14Manifest.planner.ingredients} />
          <PlannerList title="Materiales" items={m14Manifest.planner.materials} />
          <PlannerList title="Preparación" items={m14Manifest.planner.preparation} ordered />
          <section className={styles.plannerCard}><h4>Alternativas</h4><p><strong>Gratis:</strong> {m14Manifest.planner.freeAlternative}</p><p><strong>Económica:</strong> {m14Manifest.planner.economicAlternative}</p></section>
          <section className={styles.plannerCard}><h4>Modalidades</h4><p><strong>Casa:</strong> {m14Manifest.planner.atHome}</p><p><strong>Exterior:</strong> {m14Manifest.planner.outdoors}</p><p><strong>Remoto:</strong> {m14Manifest.planner.remote}</p></section>
          <section className={`${styles.plannerCard} ${styles.plannerCardSafety}`}><h4>Seguridad y consentimiento</h4><p><strong>Seguridad:</strong> {m14Manifest.planner.safety}</p><p><strong>Consentimiento:</strong> {m14Manifest.planner.consent}</p></section>
        </div>
        <button className={styles.proposalButton} type="button" onClick={prepareProposal} disabled={!isRevealed || !consent || prepared}>
          {prepared ? "Propuesta preparada localmente" : "Preparar este momentito"}
        </button>
        <p className={styles.proposalStatus} role="status" aria-live="polite">
          {prepared ? "Listo para conversar: no se envió la carta, no se contactó a nadie y no se hizo ninguna reserva." : "La propuesta solo se prepara después de revelar la carta y confirmar el consentimiento."}
        </p>
      </aside>
    </section>
  );
}

export default M14Experience;
