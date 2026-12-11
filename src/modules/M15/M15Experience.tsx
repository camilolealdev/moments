"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { gsap } from "gsap";
import {
  canPrepareM15,
  getM15SemanticState,
  M15_CONTEXT_COPY,
  M15_MAX_TRACKS,
  M15_MODE_COPY,
  M15_TRACKS,
  m15Manifest,
  toggleM15Track,
  type M15ContextMode,
  type M15ListenMode,
  type M15Phase,
  type M15Track,
} from "./manifest";
import styles from "./M15Experience.module.css";

function MomoScene({
  noteRefs,
  starRef,
}: {
  noteRefs: React.MutableRefObject<(SVGGElement | null)[]>;
  starRef: React.RefObject<SVGGElement | null>;
}) {
  return (
    <svg className={styles.sceneSvg} viewBox="0 0 620 390" role="img" aria-label="Momo acompaña una mini playlist con notas musicales ilustradas">
      <defs>
        <linearGradient id="m15Sky" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#f1e9ff" />
          <stop offset="1" stopColor="#fbdccf" />
        </linearGradient>
        <linearGradient id="m15Body" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#fff8e7" />
          <stop offset="1" stopColor="#f3dcb7" />
        </linearGradient>
      </defs>
      <rect x="18" y="18" width="584" height="350" rx="34" fill="url(#m15Sky)" />
      <circle cx="102" cy="82" r="32" fill="#fff8e7" opacity=".64" />
      <circle cx="520" cy="94" r="48" fill="#fff8e7" opacity=".46" />
      <path d="M59 301c102-43 145-36 230-7 98 34 163 35 272-14" fill="none" stroke="#ffffff9c" strokeWidth="18" strokeLinecap="round" />
      <ellipse cx="309" cy="328" rx="128" ry="18" fill="#4e3a5130" />

      <g ref={(node) => { noteRefs.current[0] = node; }} className={styles.note} aria-hidden="true">
        <rect x="86" y="120" width="106" height="54" rx="27" fill="#fff8e7" stroke="#3d3046" strokeWidth="4" />
        <path d="M116 148v-23l18-5v24" fill="none" stroke="#8d6bc1" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="116" cy="148" r="7" fill="#8d6bc1" /><circle cx="134" cy="144" r="7" fill="#8d6bc1" />
      </g>
      <g ref={(node) => { noteRefs.current[1] = node; }} className={styles.note} aria-hidden="true">
        <rect x="414" y="142" width="110" height="54" rx="27" fill="#fff8e7" stroke="#3d3046" strokeWidth="4" />
        <path d="M446 169v-22l18-5v24" fill="none" stroke="#e68772" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="446" cy="169" r="7" fill="#e68772" /><circle cx="464" cy="166" r="7" fill="#e68772" />
      </g>
      <g ref={(node) => { noteRefs.current[2] = node; }} className={styles.note} aria-hidden="true">
        <rect x="72" y="230" width="112" height="54" rx="27" fill="#fff8e7" stroke="#3d3046" strokeWidth="4" />
        <path d="M106 256v-24l18-5v25" fill="none" stroke="#6b9fbb" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="106" cy="256" r="7" fill="#6b9fbb" /><circle cx="124" cy="252" r="7" fill="#6b9fbb" />
      </g>

      <g className={styles.momo}>
        <path d="M260 257c-25 19-43 21-58 9 12-13 27-22 48-25" fill="none" stroke="#3d3046" strokeWidth="8" strokeLinecap="round" />
        <path d="M360 257c25 19 43 21 58 9-12-13-27-22-48-25" fill="none" stroke="#3d3046" strokeWidth="8" strokeLinecap="round" />
        <path d="M265 152c0-62 25-98 70-98s70 36 70 98v72c0 39-24 65-70 65s-70-26-70-65Z" fill="url(#m15Body)" stroke="#3d3046" strokeWidth="6" />
        <path d="M284 207c26 18 75 18 102 0" fill="none" stroke="#d16d69" strokeWidth="14" strokeLinecap="round" />
        <ellipse cx="305" cy="150" rx="10" ry="14" fill="#3d3046" /><ellipse cx="365" cy="150" rx="10" ry="14" fill="#3d3046" />
        <circle cx="287" cy="181" r="13" fill="#eda59a" opacity=".75" /><circle cx="383" cy="181" r="13" fill="#eda59a" opacity=".75" />
        <path d="M307 229c18 11 36 11 54 0" fill="none" stroke="#3d3046" strokeWidth="5" strokeLinecap="round" />
        <path d="M285 82c28-35 81-37 110 0" fill="none" stroke="#d35f61" strokeWidth="14" strokeLinecap="round" />
      </g>
      <g ref={starRef} className={styles.star} aria-hidden="true">
        <path d="m309 36 7 17 18 2-14 12 4 18-15-9-16 9 5-18-14-12 18-2Z" fill="#f0b45b" stroke="#3d3046" strokeWidth="3" />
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

export function M15Experience() {
  const instanceId = useId().replace(/:/g, "");
  const titleId = `m15-title-${instanceId}`;
  const playlistId = `m15-playlist-${instanceId}`;
  const [selected, setSelected] = useState<M15Track[]>([]);
  const [phase, setPhase] = useState<M15Phase>("idle");
  const [consent, setConsent] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [listenMode, setListenMode] = useState<M15ListenMode>("free");
  const [contextMode, setContextMode] = useState<M15ContextMode>("home");
  const sceneRef = useRef<HTMLDivElement>(null);
  const noteRefs = useRef<(SVGGElement | null)[]>([]);
  const starRef = useRef<SVGGElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const semanticState = getM15SemanticState({ phase, consent, prepared, reducedMotion, selectedCount: selected.length });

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
      noteRefs.current.forEach((note, index) => {
        if (note) gsap.set(note, { transformOrigin: "50% 50%", rotation: index % 2 === 0 ? -3 : 3 });
      });
      if (starRef.current) gsap.set(starRef.current, { transformOrigin: "50% 50%", scale: 1 });
    }, sceneRef);
    return () => {
      timelineRef.current?.kill();
      context.revert();
    };
  }, []);

  useEffect(() => {
    timelineRef.current?.kill();
    if (reducedMotion || selected.length === 0) return;
    const notes = noteRefs.current.filter((note): note is SVGGElement => Boolean(note));
    if (notes.length === 0) return;
    timelineRef.current = gsap.timeline({ defaults: { ease: "sine.inOut" }, repeat: -1, yoyo: true });
    notes.forEach((note, index) => {
      timelineRef.current?.to(note, { y: index % 2 === 0 ? -7 : 7, rotation: index % 2 === 0 ? 3 : -3, duration: 1.1 + index * 0.15 }, index * 0.12);
    });
    if (starRef.current) timelineRef.current.to(starRef.current, { rotation: 12, scale: 1.08, duration: 1.2 }, 0);
    return () => {
      timelineRef.current?.kill();
    };
  }, [selected.length, reducedMotion]);

  const chooseTrack = (track: M15Track) => {
    if (prepared) return;
    const next = toggleM15Track(selected, track);
    setSelected(next);
    setPhase(next.length === 0 ? "idle" : next.length === 1 ? "track-selected" : "playlist-building");
  };

  const prepareDedication = () => {
    if (!canPrepareM15({ selected, consent })) return;
    setPrepared(true);
    setPhase("ready-to-dedicate");
  };

  const revokeConsent = () => {
    setConsent(false);
    setPrepared(false);
    setPhase(selected.length === 0 ? "idle" : selected.length === 1 ? "track-selected" : "playlist-building");
  };

  return (
    <section className={styles.root} data-state={semanticState} aria-labelledby={titleId}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>M15 · Conexión · 1 unidad</p>
        <h2 className={styles.title} id={titleId}>Una <em>banda sonora</em> para ti.</h2>
        <p className={styles.lede}>No hace falta encontrar la canción perfecta. Escoge una intención, arma una lista pequeña y regálale a alguien un momento para sentirse acompañado.</p>
      </header>

      <div className={styles.workspace} ref={sceneRef}>
        <div className={styles.scene}>
          <div className={styles.sceneTopline}>
            <span>Momo cuida el ritmo</span>
            <span className={styles.stateBadge}>{semanticState.replaceAll("-", " ")}</span>
          </div>
          <MomoScene noteRefs={noteRefs} starRef={starRef} />
          <p className={styles.sceneHint} role="status" aria-live="polite">
            {selected.length === 0 ? "Elige una pista para empezar." : `${selected.length} de ${M15_MAX_TRACKS} pistas elegidas. No se reproduce audio.`}
          </p>
          <p className={styles.fallback}><strong>Ruta textual:</strong> esta tarjeta solo propone títulos e intenciones; puedes leerlos, tararear o usar música que ya tengas. {reducedMotion ? "Movimiento reducido activado." : "La animación es decorativa."}</p>
        </div>

        <div className={styles.selector}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>Escoge el ánimo</p>
              <h3>Una pista o una mini playlist.</h3>
            </div>
            <span className={styles.counter}>{selected.length}/{M15_MAX_TRACKS}</span>
          </div>
          <div className={styles.trackGrid} role="group" aria-label="Pistas conceptuales">
            {M15_TRACKS.map((track) => {
              const isSelected = selected.some((item) => item.id === track.id);
              return (
                <button
                  className={`${styles.trackCard} ${isSelected ? styles.trackCardSelected : ""}`}
                  key={track.id}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={!isSelected && selected.length >= M15_MAX_TRACKS || prepared}
                  onClick={() => chooseTrack(track)}
                >
                  <span className={styles.trackTopline}><span>{track.character}</span><span>{track.mood}</span></span>
                  <strong>{track.title}</strong>
                  <span>{track.description}</span>
                  <span className={styles.trackAction}>{isSelected ? "Quitar" : "Añadir"}</span>
                </button>
              );
            })}
          </div>
          <p className={styles.status} role="status" aria-live="polite">
            {prepared ? "Dedicatoria preparada localmente; nada se envió." : !consent && selected.length > 0 ? "Revisa la selección y confirma el consentimiento para preparar la dedicatoria." : "La selección queda en esta vista hasta que decidas qué hacer."}
          </p>
          <label className={styles.consent}>
            <input type="checkbox" checked={consent} onChange={(event) => {
              const nextConsent = event.target.checked;
              setConsent(nextConsent);
              setPrepared(false);
              setPhase(nextConsent
                ? selected.length === 1 ? "track-selected" : "playlist-building"
                : selected.length === 0 ? "idle" : selected.length === 1 ? "track-selected" : "playlist-building");
            }} />
            <span>Quiero preparar esta selección y entiendo que la otra persona puede rechazarla, pausarla o retirarse cuando quiera.</span>
          </label>
          <div className={styles.actions}>
            <button className={styles.primaryButton} type="button" onClick={prepareDedication} disabled={!canPrepareM15({ selected, consent }) || prepared}>
              {prepared ? "Dedicatoria preparada" : "Preparar dedicatoria"}
            </button>
            {prepared && <button className={styles.secondaryButton} type="button" onClick={revokeConsent}>Revocar consentimiento</button>}
          </div>
        </div>

        <aside className={styles.playlist} id={playlistId} aria-labelledby={`${playlistId}-title`}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>Tu selección local</p>
              <h3 id={`${playlistId}-title`}>{selected.length === 0 ? "Todavía no hay playlist." : selected.length === 1 ? "Una canción con intención." : "Una mini playlist para compartir."}</h3>
            </div>
            <span className={styles.localBadge}>sin audio</span>
          </div>
          {selected.length === 0 ? (
            <p className={styles.emptyState}>Las pistas que elijas aparecerán aquí con su intención. No se guardan, reproducen ni comparten desde esta tarjeta.</p>
          ) : (
            <ol className={styles.selectedList}>
              {selected.map((track) => <li key={track.id}><span className={styles.playIndex}>{selected.indexOf(track) + 1}</span><span><strong>{track.title}</strong><small>{track.description}</small></span></li>)}
            </ol>
          )}
        </aside>
      </div>

      <aside className={styles.planner} aria-label="Planner de la banda sonora">
        <div className={styles.plannerHeading}>
          <div><p className={styles.eyebrow}>Planner completo</p><h3>Haz espacio para escuchar.</h3></div>
          <span className={styles.duration}>{m15Manifest.planner.duration}</span>
        </div>
        <div className={styles.modePicker} role="group" aria-label="Presupuesto del momentito">
          {(Object.keys(M15_MODE_COPY) as M15ListenMode[]).map((mode) => <button className={`${styles.modeButton} ${listenMode === mode ? styles.modeButtonActive : ""}`} key={mode} type="button" aria-pressed={listenMode === mode} onClick={() => setListenMode(mode)}>{M15_MODE_COPY[mode].label}</button>)}
        </div>
        <p className={styles.modePanel} role="status">{M15_MODE_COPY[listenMode].description}</p>
        <div className={styles.contextPicker} role="group" aria-label="Lugar del momentito">
          {(Object.keys(M15_CONTEXT_COPY) as M15ContextMode[]).map((mode) => <button className={`${styles.contextButton} ${contextMode === mode ? styles.contextButtonActive : ""}`} key={mode} type="button" aria-pressed={contextMode === mode} onClick={() => setContextMode(mode)}>{M15_CONTEXT_COPY[mode].label}</button>)}
        </div>
        <p className={styles.contextPanel} role="status">{M15_CONTEXT_COPY[contextMode].description}</p>
        <div className={styles.plannerGrid}>
          <PlannerList title="Ingredientes" items={m15Manifest.planner.ingredients} />
          <PlannerList title="Materiales" items={m15Manifest.planner.materials} />
          <PlannerList title="Preparación" items={m15Manifest.planner.preparation} ordered />
          <section className={styles.plannerCard}><h4>Alternativas</h4><p><strong>Libre:</strong> {m15Manifest.planner.freeAlternative}</p><p><strong>Económica:</strong> {m15Manifest.planner.economicAlternative}</p></section>
          <section className={styles.plannerCard}><h4>Casa y remoto</h4><p><strong>Casa:</strong> {m15Manifest.planner.atHome}</p><p><strong>Exterior:</strong> {m15Manifest.planner.outdoors}</p><p><strong>Remoto:</strong> {m15Manifest.planner.remote}</p></section>
          <section className={`${styles.plannerCard} ${styles.plannerCardSafety}`}><h4>Seguridad y consentimiento</h4><p><strong>Seguridad:</strong> {m15Manifest.planner.safety}</p><p><strong>Consentimiento:</strong> {m15Manifest.planner.consent}</p></section>
        </div>
      </aside>
    </section>
  );
}

export default M15Experience;
