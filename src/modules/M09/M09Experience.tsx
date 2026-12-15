"use client";

import { useMomentitoSession } from "../../store/useMomentitoSession";
import { PrivateCardLink, privateMessageLimit } from "../../components/PrivateCardLink";
import { gsap } from "gsap";
import { useEffect, useId, useRef, useState, type CSSProperties, type RefObject } from "react";
import styles from "./M09Experience.module.css";
import {
  buildM09CinemaSearchUrl,
  getM09SemanticState,
  getM09TicketCopy,
  isM09Personalized,
  M09_FIELD_LIMITS,
  M09_MODES,
  m09Manifest,
  normalizeM09Text,
  type M09ModeId,
  type M09TicketDraft,
} from "./manifest";

const initialDraft: M09TicketDraft = {
  from: "",
  to: "",
  title: "",
  city: "",
  mode: "theater",
  note: "",
};

function CurtainScene({
  draft,
  curtainsOpen,
  leftCurtainRef,
  rightCurtainRef,
  ticketGroupRef,
}: {
  draft: M09TicketDraft;
  curtainsOpen: boolean;
  leftCurtainRef: RefObject<SVGGElement | null>;
  rightCurtainRef: RefObject<SVGGElement | null>;
  ticketGroupRef: RefObject<SVGGElement | null>;
}) {
  const ticketCopy = getM09TicketCopy(draft);

  return (
    <svg
      className={styles.sceneSvg}
      viewBox="0 0 620 340"
      role="img"
      aria-label={`${curtainsOpen ? "Cortinas abiertas" : "Cortinas cerradas"}. ${ticketCopy}`}
    >
      <defs>
        <linearGradient id="m09-stage" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#fffaf0" />
          <stop offset="1" stopColor="#e9efff" />
        </linearGradient>
        <linearGradient id="m09-curtain" x1="0" x2="1" y1="0" y2="0">
          <stop stopColor="#263b86" />
          <stop offset="0.55" stopColor="#5d76c7" />
          <stop offset="1" stopColor="#354a9b" />
        </linearGradient>
      </defs>
      <rect x="28" y="22" width="564" height="278" rx="28" fill="#253d33" opacity=".1" />
      <rect x="54" y="45" width="512" height="230" rx="18" fill="url(#m09-stage)" stroke="#253d33" strokeWidth="4" />
      <path d="M85 239c95-30 354-30 450 0" fill="none" stroke="#5d76c7" strokeDasharray="3 12" strokeLinecap="round" strokeWidth="4" opacity=".35" />
      <g ref={ticketGroupRef} className={styles.ticketGroup} aria-hidden="true">
        <g transform="translate(148 101) rotate(-5 104 62)">
          <path d="M9 11h190a11 11 0 0 1 11 11v26a12 12 0 0 0 0 24v26a11 11 0 0 1-11 11H9A11 11 0 0 1-2 98V72a12 12 0 0 0 0-24V22A11 11 0 0 1 9 11Z" fill="#fffdf8" stroke="#253d33" strokeWidth="3" />
          <path d="M28 35h142M28 52h94M28 87h67" stroke="#5d76c7" strokeLinecap="round" strokeWidth="5" opacity=".7" />
          <text x="28" y="77" fill="#253d33" fontSize="12" fontWeight="800">MOMENTITO · 01</text>
          <circle cx="165" cy="77" r="16" fill="#5d76c7" opacity=".2" />
          <path d="M157 77h16M165 69v16" stroke="#5d76c7" strokeLinecap="round" strokeWidth="3" />
        </g>
        <g transform="translate(284 119) rotate(6 104 62)">
          <path d="M9 11h190a11 11 0 0 1 11 11v26a12 12 0 0 0 0 24v26a11 11 0 0 1-11 11H9A11 11 0 0 1-2 98V72a12 12 0 0 0 0-24V22A11 11 0 0 1 9 11Z" fill="#fffdf8" stroke="#253d33" strokeWidth="3" />
          <path d="M28 35h142M28 52h94M28 87h67" stroke="#5d76c7" strokeLinecap="round" strokeWidth="5" opacity=".7" />
          <text x="28" y="77" fill="#253d33" fontSize="12" fontWeight="800">MOMENTITO · 02</text>
          <circle cx="165" cy="77" r="16" fill="#5d76c7" opacity=".2" />
          <path d="M157 77h16M165 69v16" stroke="#5d76c7" strokeLinecap="round" strokeWidth="3" />
        </g>
      </g>
      <g ref={leftCurtainRef} className={styles.curtain} aria-hidden="true">
        <path d="M29 21h239c-18 28-23 70-18 115 4 47 16 94 37 139H29Z" fill="url(#m09-curtain)" stroke="#253d33" strokeWidth="4" />
        <path d="M63 28c-10 66-5 155 29 242M117 27c-6 72 4 166 39 243M174 25c1 74 15 165 41 235M226 23c9 65 25 139 39 188" fill="none" stroke="#a9baff" strokeLinecap="round" strokeWidth="8" opacity=".24" />
      </g>
      <g ref={rightCurtainRef} className={styles.curtain} aria-hidden="true">
        <path d="M591 21H352c18 28 23 70 18 115-4 47-16 94-37 139h258Z" fill="url(#m09-curtain)" stroke="#253d33" strokeWidth="4" />
        <path d="M557 28c10 66 5 155-29 242M503 27c6 72-4 166-39 243M446 25c-1 74-15 165-41 235M394 23c-9 65-25 139-39 188" fill="none" stroke="#a9baff" strokeLinecap="round" strokeWidth="8" opacity=".24" />
      </g>
      <path d="M56 286h508" stroke="#253d33" strokeLinecap="round" strokeWidth="6" opacity=".3" />
      <text x="310" y="316" fill="#253d33" fontSize="13" fontWeight="800" textAnchor="middle">{curtainsOpen ? "Tu función puede empezar cuando ambos digan sí" : "Una invitación esperando su película"}</text>
    </svg>
  );
}

function LabeledInput({
  id,
  label,
  value,
  maxLength,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  maxLength: number;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className={styles.fieldLabel} htmlFor={id}>
      <span>{label}</span>
      <input id={id} className={styles.input} value={value} maxLength={maxLength} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

export function M09Experience() {
  const saved = useMomentitoSession((state) => state.saved.M09);
  const saveCinema = useMomentitoSession((state) => state.saveCinema);
  const [draft, setDraft] = useState<M09TicketDraft>(() => ({
    ...initialDraft,
    from: saved?.sender ?? "",
    to: saved?.recipient ?? "",
    title: saved?.cinema?.title ?? "",
    mode: saved?.cinema?.mode ?? "theater",
    note: saved?.dedication ?? "",
  }));
  const [curtainsOpen, setCurtainsOpen] = useState(false);
  const [consented, setConsented] = useState(false);
  const [ready, setReady] = useState(false);
  const sceneRef = useRef<HTMLDivElement>(null);
  const leftCurtainRef = useRef<SVGGElement>(null);
  const rightCurtainRef = useRef<SVGGElement>(null);
  const ticketGroupRef = useRef<SVGGElement>(null);
  const instanceId = useId().replace(/:/g, "");
  const titleId = `m09-title-${instanceId}`;
  const plannerId = `m09-planner-${instanceId}`;
  const personalized = isM09Personalized(draft);
  const semanticState = getM09SemanticState({ personalized, curtainsOpen, mode: draft.mode, consented, ready });
  const searchUrl = buildM09CinemaSearchUrl(draft.city);
  const modeLabel = M09_MODES.find((mode) => mode.id === draft.mode)?.label;
  const film = normalizeM09Text(draft.title, M09_FIELD_LIMITS.title) || "Película por elegir";
  const style = { "--m09-accent": m09Manifest.palette.accent } as CSSProperties;

  useEffect(() => {
    if (!sceneRef.current || !leftCurtainRef.current || !rightCurtainRef.current || !ticketGroupRef.current) return;
    const context = gsap.context(() => {
      gsap.set(leftCurtainRef.current, { x: 0, transformOrigin: "100% 50%" });
      gsap.set(rightCurtainRef.current, { x: 0, transformOrigin: "0% 50%" });
      gsap.set(ticketGroupRef.current, { autoAlpha: 0 });
    }, sceneRef);
    return () => context.revert();
  }, []);

  const animateCurtains = (open: boolean) => {
    if (!leftCurtainRef.current || !rightCurtainRef.current || !ticketGroupRef.current) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targetX = open ? 142 : 0;
    gsap.killTweensOf([leftCurtainRef.current, rightCurtainRef.current, ticketGroupRef.current]);
    if (reduceMotion) {
      gsap.set(leftCurtainRef.current, { x: -targetX });
      gsap.set(rightCurtainRef.current, { x: targetX });
      gsap.set(ticketGroupRef.current, { autoAlpha: open ? 1 : 0 });
      return;
    }
    gsap.timeline({ defaults: { duration: 0.75, ease: "power3.out" } })
      .to(leftCurtainRef.current, { x: -targetX }, 0)
      .to(rightCurtainRef.current, { x: targetX }, 0)
      .to(ticketGroupRef.current, { autoAlpha: open ? 1 : 0, duration: 0.35 }, open ? 0.3 : 0);
  };

  const updateDraft = <K extends keyof M09TicketDraft>(key: K, value: M09TicketDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setConsented(false);
    setReady(false);
  };

  const openCurtains = () => {
    if (!personalized) return;
    setCurtainsOpen(true);
    setConsented(false);
    setReady(false);
    animateCurtains(true);
  };

  const closeCurtains = () => {
    setCurtainsOpen(false);
    setConsented(false);
    setReady(false);
    animateCurtains(false);
  };

  const prepareInvite = () => {
    if (!personalized || !curtainsOpen || !consented) return;
    saveCinema({
      sender: normalizeM09Text(draft.from, M09_FIELD_LIMITS.name),
      recipient: normalizeM09Text(draft.to, M09_FIELD_LIMITS.name),
      dedication: normalizeM09Text(draft.note, privateMessageLimit),
      cinema: { title: normalizeM09Text(draft.title, M09_FIELD_LIMITS.title), mode: draft.mode },
    });
    setReady(true);
  };

  return (
    <section className={styles.module} style={style} aria-labelledby={titleId}>
      <div className={styles.scene} ref={sceneRef}>
        <div className={styles.sceneHeader}>
          <div>
            <p className={styles.eyebrow}>M09 · Tiempo compartido · 1 unidad</p>
            <h2 className={styles.title} id={titleId}>Nos vemos en los créditos.</h2>
            <p className={styles.sceneHint}>{m09Manifest.copy.promise}</p>
          </div>
          <span className={styles.statusPill}>Invitación local</span>
        </div>
        <div className={styles.sceneCanvas}>
          <CurtainScene draft={draft} curtainsOpen={curtainsOpen} leftCurtainRef={leftCurtainRef} rightCurtainRef={rightCurtainRef} ticketGroupRef={ticketGroupRef} />
        </div>
        <p className={styles.sceneStatus} role="status" aria-live="polite">
          <strong>Estado: {semanticState.replaceAll("_", " ")}.</strong>{" "}
          {ready ? "La invitación quedó lista en esta sesión; aún no es una reserva." : curtainsOpen ? getM09TicketCopy(draft) : "Completa los datos y abre las cortinas."}
        </p>
        <p className={styles.fallback}>
          <strong>Descripción accesible:</strong> {curtainsOpen ? `Las cortinas están abiertas y muestran dos entradas simbólicas. ${getM09TicketCopy(draft)}` : "Las cortinas están cerradas; al abrirlas aparecerán dos entradas simbólicas."}
        </p>
      </div>

      <div className={styles.editor} aria-describedby={`${titleId}-intro`}>
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>Personaliza la invitación</p>
          <h3>Una función elegida entre los dos.</h3>
          <p id={`${titleId}-intro`}>Al guardar, los nombres, la película y el mensaje quedan en este navegador. Las entradas son simbólicas.</p>
        </div>

        <div className={styles.formGrid}>
          <LabeledInput id={`m09-from-${instanceId}`} label="De parte de" value={draft.from} maxLength={M09_FIELD_LIMITS.name} placeholder="Tu nombre" onChange={(value) => updateDraft("from", value)} />
          <LabeledInput id={`m09-to-${instanceId}`} label="Para" value={draft.to} maxLength={M09_FIELD_LIMITS.name} placeholder="Nombre de quien recibe" onChange={(value) => updateDraft("to", value)} />
          <LabeledInput id={`m09-film-${instanceId}`} label="Película o idea de película" value={draft.title} maxLength={M09_FIELD_LIMITS.title} placeholder="La elegimos juntos" onChange={(value) => updateDraft("title", value)} />
          <LabeledInput id={`m09-city-${instanceId}`} label="Ciudad (solo para buscar cartelera)" value={draft.city} maxLength={M09_FIELD_LIMITS.city} placeholder="Opcional" onChange={(value) => updateDraft("city", value)} />
        </div>

        <label className={styles.fieldLabel} htmlFor={`m09-note-${instanceId}`}>
          <span>Dedicatoria</span>
          <textarea id={`m09-note-${instanceId}`} className={styles.textarea} rows={3} maxLength={privateMessageLimit} value={draft.note} placeholder="Hasta los créditos, sin afán…" onChange={(event) => updateDraft("note", event.target.value)} />
        </label>

        <fieldset className={styles.modeFieldset}>
          <legend>¿Dónde quieren ver la película?</legend>
          <div className={styles.modeGrid}>
            {M09_MODES.map((mode) => (
              <label className={`${styles.modeOption} ${draft.mode === mode.id ? styles.modeOptionSelected : ""}`} key={mode.id}>
                <input type="radio" name={`m09-mode-${instanceId}`} value={mode.id} checked={draft.mode === mode.id} onChange={() => updateDraft("mode", mode.id as M09ModeId)} />
                <span><strong>{mode.label}</strong><small>{mode.description}</small></span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={styles.actions}>
          <button className={styles.primaryButton} type="button" disabled={!personalized || curtainsOpen} onClick={openCurtains}>
            {curtainsOpen ? "Cortinas abiertas ✓" : "Abrir las cortinas"}
          </button>
          {curtainsOpen && <button className={styles.secondaryButton} type="button" onClick={closeCurtains}>Cerrar y editar</button>}
        </div>

        {draft.mode === "theater" && (
          <div className={styles.searchNote}>
            <p><strong>¿Buscan una sala?</strong> La tarjeta no inventa cartelera ni cupos. {searchUrl ? "Esta búsqueda abre Google para que verifiquen la información directamente." : "Escribe una ciudad para preparar una búsqueda opcional."}</p>
            {searchUrl && <a className={styles.searchLink} href={searchUrl} target="_blank" rel="noreferrer">Buscar cartelera en {normalizeM09Text(draft.city, M09_FIELD_LIMITS.city)} ↗</a>}
          </div>
        )}

        <label className={styles.consent}>
          <input type="checkbox" checked={consented} onChange={(event) => { setConsented(event.target.checked); setReady(false); }} />
          <span>Confirmo que preguntaré antes de fijar la función y que la otra persona puede cambiar la película, elegir casa o decir que no.</span>
        </label>
        <button className={styles.prepareButton} type="button" disabled={!personalized || !curtainsOpen || !consented} onClick={prepareInvite}>
          {ready ? "Invitación guardada aquí ✓" : "Guardar invitación local"}
        </button>
        {ready && <p className={styles.localNotice} role="status"><strong>Simulación local.</strong> {getM09TicketCopy(draft)} {draft.note ? `“${normalizeM09Text(draft.note, privateMessageLimit)}”` : ""} No se creó una reserva ni se contactó a un cine.</p>}
        <PrivateCardLink moduleId={m09Manifest.id} draft={{
          sender: draft.from, recipient: draft.to, message: draft.note,
          plan: `${modeLabel ?? m09Manifest.title} · ${film}`,
        }} />
      </div>

      <aside className={styles.planner} aria-labelledby={plannerId}>
        <div className={styles.plannerHeader}>
          <div><p className={styles.eyebrow}>Planner del momentito</p><h3 id={plannerId}>Que la película sea la excusa.</h3></div>
          <span className={styles.duration}>{m09Manifest.planner.duration}</span>
        </div>
        <div className={styles.plannerGrid}>
          <div className={styles.plannerBlock}><h4>Ingredientes</h4><ul>{m09Manifest.planner.ingredients.map((item) => <li key={item}>{item}</li>)}</ul></div>
          <div className={styles.plannerBlock}><h4>Materiales</h4><ul>{m09Manifest.planner.materials.map((item) => <li key={item}>{item}</li>)}</ul></div>
          <div className={styles.plannerBlock}><h4>Preparación</h4><ol>{m09Manifest.planner.preparation.map((item) => <li key={item}>{item}</li>)}</ol></div>
          <div className={styles.plannerBlock}><h4>Alternativas</h4><p><strong>Gratis:</strong> {m09Manifest.planner.freeAlternative}</p><p><strong>Económica:</strong> {m09Manifest.planner.economicAlternative}</p></div>
          <div className={styles.plannerBlock}><h4>Modalidades</h4><p><strong>Casa:</strong> {m09Manifest.planner.atHome}</p><p><strong>Exterior:</strong> {m09Manifest.planner.outdoors}</p><p><strong>Remoto:</strong> {m09Manifest.planner.remote}</p></div>
          <div className={styles.plannerBlock}><h4>Seguridad y consentimiento</h4><p><strong>Seguridad:</strong> {m09Manifest.planner.safety}</p><p><strong>Consentimiento:</strong> {m09Manifest.planner.consent}</p></div>
        </div>
        <p className={styles.disclaimer}>Esta experiencia prepara una invitación local y no compra, reserva, contacta ni confirma cartelera, precios o disponibilidad.</p>
      </aside>
    </section>
  );
}

export default M09Experience;
