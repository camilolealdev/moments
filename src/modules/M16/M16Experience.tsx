"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { gsap } from "gsap";
import {
  canPrepareM16,
  getM16SemanticState,
  M16_CONTEXT_COPY,
  M16_MODES,
  M16_PHRASES,
  m16Manifest,
  type M16ContextMode,
  type M16Mode,
  type M16Phase,
  type M16Phrase,
} from "./manifest";
import styles from "./M16Experience.module.css";

function CompanionsScene({
  momoRef,
  nubiRef,
  heartRef,
}: {
  momoRef: React.RefObject<SVGGElement | null>;
  nubiRef: React.RefObject<SVGGElement | null>;
  heartRef: React.RefObject<SVGGElement | null>;
}) {
  return (
    <svg className={styles.sceneSvg} viewBox="0 0 640 380" role="img" aria-label="Momo y Nubi se acompañan con calma">
      <defs>
        <linearGradient id="m16Sky" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#dfeaff" />
          <stop offset="1" stopColor="#f7dfe1" />
        </linearGradient>
        <linearGradient id="m16Momo" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#fff8e7" />
          <stop offset="1" stopColor="#ecd5bf" />
        </linearGradient>
      </defs>
      <rect x="18" y="18" width="604" height="344" rx="38" fill="url(#m16Sky)" />
      <circle cx="105" cy="87" r="34" fill="#fff8e7" opacity=".6" />
      <circle cx="535" cy="85" r="49" fill="#fff8e7" opacity=".42" />
      <path d="M54 306c100-41 179-37 270-7 97 32 168 31 266-18" fill="none" stroke="#ffffff9c" strokeWidth="18" strokeLinecap="round" />
      <ellipse cx="320" cy="327" rx="206" ry="18" fill="#3e527329" />

      <g ref={momoRef} className={styles.character} aria-hidden="true">
        <path d="M182 264c-25 20-44 22-62 10 13-15 29-24 53-27" fill="none" stroke="#354454" strokeWidth="8" strokeLinecap="round" />
        <path d="M282 264c25 20 44 22 62 10-13-15-29-24-53-27" fill="none" stroke="#354454" strokeWidth="8" strokeLinecap="round" />
        <path d="M175 149c0-60 23-95 67-95s67 35 67 95v69c0 40-24 66-67 66s-67-26-67-66Z" fill="url(#m16Momo)" stroke="#354454" strokeWidth="6" />
        <path d="M194 202c25 16 68 16 96 0" fill="none" stroke="#7792c8" strokeWidth="14" strokeLinecap="round" />
        <ellipse cx="214" cy="147" rx="10" ry="14" fill="#354454" /><ellipse cx="270" cy="147" rx="10" ry="14" fill="#354454" />
        <circle cx="198" cy="177" r="13" fill="#e8a3a7" opacity=".72" /><circle cx="286" cy="177" r="13" fill="#e8a3a7" opacity=".72" />
        <path d="M216 226c17 9 35 9 52 0" fill="none" stroke="#354454" strokeWidth="5" strokeLinecap="round" />
        <path d="M195 81c26-33 73-35 99 0" fill="none" stroke="#d35f61" strokeWidth="14" strokeLinecap="round" />
      </g>

      <g ref={nubiRef} className={styles.character} aria-hidden="true">
        <path d="M375 278c-21 12-36 11-48-1 10-10 22-16 39-17" fill="none" stroke="#354454" strokeWidth="7" strokeLinecap="round" />
        <path d="M543 278c21 12 36 11 48-1-10-10-22-16-39-17" fill="none" stroke="#354454" strokeWidth="7" strokeLinecap="round" />
        <path d="M369 168c0-48 29-77 90-77s90 29 90 77v60c0 34-32 61-90 61s-90-27-90-61Z" fill="#d5e5f5" stroke="#354454" strokeWidth="6" />
        <path d="M391 204c32 15 70 15 103 0" fill="none" stroke="#b2cbe8" strokeWidth="13" strokeLinecap="round" />
        <ellipse cx="423" cy="163" rx="9" ry="12" fill="#354454" /><ellipse cx="495" cy="163" rx="9" ry="12" fill="#354454" />
        <circle cx="403" cy="189" r="12" fill="#ecafb1" opacity=".68" /><circle cx="515" cy="189" r="12" fill="#ecafb1" opacity=".68" />
        <path d="M438 224c13 8 28 8 42 0" fill="none" stroke="#354454" strokeWidth="5" strokeLinecap="round" />
        <path d="M393 110c15-28 66-36 107-4" fill="none" stroke="#8eb4d1" strokeWidth="14" strokeLinecap="round" />
      </g>

      <g ref={heartRef} aria-hidden="true">
        <path d="M323 104c-14-19-47-5-32 21l32 31 32-31c15-26-18-40-32-21Z" fill="#e88993" stroke="#354454" strokeWidth="4" />
      </g>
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

export function M16Experience() {
  const instanceId = useId().replace(/:/g, "");
  const titleId = `m16-title-${instanceId}`;
  const modeGroupId = `m16-modes-${instanceId}`;
  const [mode, setMode] = useState<M16Mode | null>(null);
  const [phrase, setPhrase] = useState<M16Phrase | null>(null);
  const [phase, setPhase] = useState<M16Phase>("idle");
  const [consent, setConsent] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [contextMode, setContextMode] = useState<M16ContextMode>("home");
  const [supportMode, setSupportMode] = useState<"free" | "economic">("free");
  const sceneRef = useRef<HTMLDivElement>(null);
  const momoRef = useRef<SVGGElement>(null);
  const nubiRef = useRef<SVGGElement>(null);
  const heartRef = useRef<SVGGElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const semanticState = getM16SemanticState({ phase, mode, phrase, consent, prepared, reducedMotion });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (!sceneRef.current) return;
    const context = gsap.context(() => {
      if (momoRef.current) gsap.set(momoRef.current, { transformOrigin: "50% 85%" });
      if (nubiRef.current) gsap.set(nubiRef.current, { transformOrigin: "50% 85%" });
      if (heartRef.current) gsap.set(heartRef.current, { transformOrigin: "50% 50%", scale: 1 });
    }, sceneRef);
    return () => {
      timelineRef.current?.kill();
      context.revert();
    };
  }, []);

  useEffect(() => {
    timelineRef.current?.kill();
    if (reducedMotion || !mode) return;
    timelineRef.current = gsap.timeline({ defaults: { ease: "sine.inOut" }, repeat: -1, yoyo: true });
    if (momoRef.current) timelineRef.current.to(momoRef.current, { y: -5, rotation: -1.5, duration: 1.8 }, 0);
    if (nubiRef.current) timelineRef.current.to(nubiRef.current, { y: -4, rotation: 1.5, duration: 2 }, 0.15);
    if (heartRef.current) timelineRef.current.to(heartRef.current, { scale: 1.08, y: -5, duration: 1.5 }, 0);
    return () => {
      timelineRef.current?.kill();
    };
  }, [mode, reducedMotion]);

  const chooseMode = (nextMode: M16Mode) => {
    if (prepared) return;
    setMode(nextMode);
    if (nextMode !== "phrase") setPhrase(null);
    setConsent(false);
    setPrepared(false);
    setPhase(nextMode === "phrase" ? "phrase-draft" : "mode-selected");
  };

  const choosePhrase = (nextPhrase: M16Phrase) => {
    if (prepared) return;
    setPhrase(nextPhrase);
    setMode("phrase");
    setConsent(false);
    setPhase("phrase-draft");
  };

  const prepare = () => {
    if (!canPrepareM16({ mode, consent, phrase })) return;
    setPrepared(true);
    setPhase("ready");
  };

  const revoke = () => {
    setConsent(false);
    setPrepared(false);
    setPhase(mode === "phrase" ? "phrase-draft" : mode ? "mode-selected" : "revoked");
  };

  return (
    <section className={styles.root} data-state={semanticState} aria-labelledby={titleId}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>M16 · Cuidado · 1 unidad</p>
        <h2 className={styles.title} id={titleId}>Hoy no tienes que <em>hacerte el fuerte.</em></h2>
        <p className={styles.lede}>No vengo a arreglarlo todo. Puedo escucharte, sentarme contigo en silencio o ayudarte a preparar una frase. Tú decides qué necesitas y puedes cambiar de opinión.</p>
      </header>

      <div className={styles.workspace} ref={sceneRef}>
        <div className={styles.scene}>
          <div className={styles.sceneTopline}><span>Momo y Nubi hacen espacio</span><span className={styles.stateBadge}>{semanticState.replaceAll("-", " ")}</span></div>
          <CompanionsScene momoRef={momoRef} nubiRef={nubiRef} heartRef={heartRef} />
          <p className={styles.sceneHint} role="status" aria-live="polite">
            {!mode ? "Elige una forma de compañía para empezar." : mode === "listen" ? "La escucha no necesita una solución inmediata." : mode === "silence" ? "El silencio también puede ser compañía." : phrase ? "La frase queda aquí, lista para copiar si algún día quieres usarla." : "Elige una frase que te suene honesta."}
          </p>
          <p className={styles.fallback}><strong>Ruta textual:</strong> {mode ? "La escena visual es decorativa; las opciones, límites y frases están disponibles abajo." : "Puedes usar esta tarjeta sin animación: lee, elige y pausa cuando quieras."} {reducedMotion ? "Movimiento reducido activado." : "La animación no controla ninguna decisión."}</p>
        </div>

        <div className={styles.selector} id={modeGroupId}>
          <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>Tu manera de acompañar</p><h3>¿Qué te gustaría ofrecer?</h3></div><span className={styles.localBadge}>local</span></div>
          <div className={styles.modeGrid} role="group" aria-label="Modos de compañía">
            {M16_MODES.map((item) => {
              const selected = mode === item.id;
              return <button className={`${styles.modeCard} ${selected ? styles.modeCardSelected : ""}`} key={item.id} type="button" aria-pressed={selected} disabled={prepared} onClick={() => chooseMode(item.id)}><span className={styles.modeIcon}>{item.id === "listen" ? "◌" : item.id === "silence" ? "…" : "✦"}</span><strong>{item.label}</strong><span>{item.description}</span></button>;
            })}
          </div>

          {mode === "phrase" && <div className={styles.phrasePanel} aria-labelledby={`${modeGroupId}-phrase-title`}>
            <p className={styles.eyebrow} id={`${modeGroupId}-phrase-title`}>Frases para mirar y escoger</p>
            <div className={styles.phraseGrid} role="group" aria-label="Frases de compañía">
              {M16_PHRASES.map((item) => <button className={`${styles.phraseCard} ${phrase?.id === item.id ? styles.phraseCardSelected : ""}`} key={item.id} type="button" aria-pressed={phrase?.id === item.id} disabled={prepared} onClick={() => choosePhrase(item)}><strong>{item.text}</strong><span>{item.note}</span></button>)}
            </div>
            <p className={styles.microcopy}>Puedes copiarla a mano o decirla con tus propias palabras. Esta vista no la envía.</p>
          </div>}

          <p className={styles.status} role="status" aria-live="polite">{prepared ? "Acompañamiento preparado localmente; nada se envió." : !mode ? "Todavía no has elegido un modo." : !consent ? "Revisa los límites y confirma el consentimiento antes de preparar." : "Consentimiento confirmado para esta preparación local."}</p>
          <label className={styles.consent}><input type="checkbox" checked={consent} disabled={prepared} onChange={(event) => { setConsent(event.target.checked); setPrepared(false); setPhase(event.target.checked ? "consent-pending" : mode === "phrase" ? "phrase-draft" : mode ? "mode-selected" : "idle"); }} /><span>Entiendo que acompañar no es diagnosticar ni reemplazar ayuda profesional; la otra persona puede decir no, pausar o retirarse.</span></label>
          <div className={styles.actions}><button className={styles.primaryButton} type="button" onClick={prepare} disabled={!canPrepareM16({ mode, consent, phrase }) || prepared}>{prepared ? "Preparado localmente" : "Preparar este momentito"}</button>{prepared && <button className={styles.secondaryButton} type="button" onClick={revoke}>Revocar consentimiento</button>}</div>
        </div>
      </div>

      <aside className={styles.planner} aria-label="Planner de compañía">
        <div className={styles.plannerHeading}><div><p className={styles.eyebrow}>Planner completo</p><h3>Estar cerca también tiene límites.</h3></div><span className={styles.duration}>{m16Manifest.planner.duration}</span></div>
        <div className={styles.toggleRow} role="group" aria-label="Versión del plan"><button className={supportMode === "free" ? styles.toggleActive : styles.toggle} type="button" aria-pressed={supportMode === "free"} onClick={() => setSupportMode("free")}>Gratis</button><button className={supportMode === "economic" ? styles.toggleActive : styles.toggle} type="button" aria-pressed={supportMode === "economic"} onClick={() => setSupportMode("economic")}>Económica</button></div>
        <p className={styles.modeNote}>{supportMode === "free" ? m16Manifest.planner.freeAlternative : m16Manifest.planner.economicAlternative}</p>
        <div className={styles.plannerGrid}>
          <PlannerList title="Ingredientes" items={m16Manifest.planner.ingredients} />
          <PlannerList title="Materiales" items={m16Manifest.planner.materials} />
          <PlannerList title="Preparación" items={m16Manifest.planner.preparation} ordered />
          <PlannerList title="Casa" items={[m16Manifest.planner.atHome]} />
          <PlannerList title="Exterior" items={[m16Manifest.planner.outdoors]} />
          <PlannerList title="A distancia" items={[m16Manifest.planner.remote ?? "Acordar el canal con la otra persona."]} />
        </div>
        <div className={styles.notice}><strong>Seguridad y consentimiento</strong><p>{m16Manifest.planner.safety}</p><p>{m16Manifest.planner.consent}</p></div>
        <p className={styles.footerNote}>Esta tarjeta propone compañía, no atención clínica. Si alguien está en peligro inmediato, busca ayuda local de emergencia o a una persona de confianza.</p>
      </aside>
    </section>
  );
}

export default M16Experience;
