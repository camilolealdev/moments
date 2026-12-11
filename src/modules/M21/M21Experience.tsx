"use client";

import { gsap } from "gsap";
import { useEffect, useId, useRef, useState } from "react";

import {
  canPrepareM21,
  getM21Frame,
  getM21Scene,
  getM21SemanticState,
  M21_FRAMES,
  M21_MODE_COPY,
  M21_PHRASES,
  M21_SCENES,
  m21Manifest,
  sanitizeM21Phrase,
  type M21FrameId,
  type M21Mode,
  type M21PhraseId,
  type M21SceneId,
} from "./manifest";
import styles from "./M21Experience.module.css";

function classNames(...names: Array<string | false | undefined>) {
  return names.filter(Boolean).join(" ");
}

function PlannerList({ title, items, ordered = false }: { title: string; items: string[]; ordered?: boolean }) {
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

function SceneArt({ sceneId }: { sceneId: M21SceneId | null }) {
  if (sceneId === "street-colors") {
    return (
      <g aria-hidden="true">
        <rect className={styles.sky} x="0" y="0" width="640" height="380" />
        <circle className={styles.sun} cx="512" cy="80" r="32" />
        <path className={styles.buildingBack} d="M0 213h86v-70h92v70h86v-96h91v96h78v-58h106v58h91v167H0Z" />
        <path className={styles.street} d="M0 302c152-39 271-47 640 8v70H0Z" />
        <path className={styles.streetLine} d="M32 337c112-30 219-37 319-31 119 6 185 20 257 36" />
        <path className={styles.streetAccent} d="M75 270h72m38 12h70m90-6h78m51 15h80" />
        <circle className={styles.photoSpark} cx="130" cy="114" r="7" />
        <path className={styles.photoSpark} d="m130 91 4 15 15 4-15 4-4 15-4-15-15-4 15-4Z" />
      </g>
    );
  }

  if (sceneId === "shared-table") {
    return (
      <g aria-hidden="true">
        <rect className={styles.tableRoom} x="0" y="0" width="640" height="380" />
        <path className={styles.wallLine} d="M70 112h500M70 139h500" />
        <path className={styles.table} d="M52 282c127-30 404-30 536 0l-26 56H78Z" />
        <path className={styles.tableEdge} d="M75 304c145-24 348-24 490 0" />
        <ellipse className={styles.plate} cx="323" cy="270" rx="82" ry="18" />
        <circle className={styles.plateDetail} cx="323" cy="267" r="42" />
        <path className={styles.mug} d="M177 215h51v50h-51Z" />
        <path className={styles.mugHandle} d="M228 228c26-13 31 24 0 24" />
        <path className={styles.mug} d="M412 216h51v49h-51Z" />
        <path className={styles.mugHandle} d="M463 228c26-13 31 24 0 24" />
        <path className={styles.steam} d="M194 202c-10-13 11-18 0-32m22 32c-10-13 11-18 0-32m215 32c-10-13 11-18 0-32" />
        <circle className={styles.photoSpark} cx="98" cy="92" r="7" />
        <path className={styles.photoSpark} d="m98 69 4 15 15 4-15 4-4 15-4-15-15-4 15-4Z" />
      </g>
    );
  }

  return (
    <g aria-hidden="true">
      <rect className={styles.windowRoom} x="0" y="0" width="640" height="380" />
      <rect className={styles.window} x="390" y="45" width="165" height="180" rx="12" />
      <path className={styles.windowCross} d="M472 45v180M390 135h165" />
      <path className={styles.windowLight} d="M405 60h140v155H405Z" />
      <path className={styles.plantPot} d="M91 253h74l-12 60H103Z" />
      <path className={styles.plant} d="M128 253c-20-32-2-56 12-72m-12 72c-25-17-42-9-54-24m54 24c22-25 42-24 56-43" />
      <path className={styles.sill} d="M360 235h240" />
      <circle className={styles.photoSpark} cx="282" cy="82" r="7" />
      <path className={styles.photoSpark} d="m282 59 4 15 15 4-15 4-4 15-4-15-15-4 15-4Z" />
    </g>
  );
}

export function M21Experience() {
  const instanceId = useId().replace(/:/g, "");
  const titleId = `m21-title-${instanceId}`;
  const plannerId = `m21-planner-${instanceId}`;
  const fallbackId = `m21-fallback-${instanceId}`;
  const svgTitleId = `m21-svg-title-${instanceId}`;
  const svgDescriptionId = `m21-svg-description-${instanceId}`;
  const phraseInputId = `m21-phrase-${instanceId}`;

  const [sceneId, setSceneId] = useState<M21SceneId | null>(null);
  const [frameId, setFrameId] = useState<M21FrameId | null>(null);
  const [phraseId, setPhraseId] = useState<M21PhraseId | null>(null);
  const [customPhrase, setCustomPhrase] = useState("");
  const [consent, setConsent] = useState(false);
  const [consentRevoked, setConsentRevoked] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [plannerMode, setPlannerMode] = useState<M21Mode>("home");
  const [announcement, setAnnouncement] = useState("Elige una escena para comenzar.");

  const rootRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<SVGRectElement>(null);
  const momoRef = useRef<SVGGElement>(null);
  const pipoRef = useRef<SVGGElement>(null);

  const selectedScene = sceneId ? getM21Scene(sceneId) : undefined;
  const selectedFrame = frameId ? getM21Frame(frameId) : undefined;
  const selectedPhrase = phraseId ? M21_PHRASES.find((phrase) => phrase.id === phraseId)?.label : undefined;
  const phraseText = sanitizeM21Phrase(selectedPhrase ?? customPhrase);
  const canPrepare = canPrepareM21({ sceneId, frameId, phrase: phraseText, consent });
  const semanticState = getM21SemanticState({
    sceneSelected: Boolean(sceneId),
    frameSelected: Boolean(frameId),
    phraseSelected: Boolean(phraseText),
    consent,
    consentRevoked,
    prepared,
    reducedMotion,
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReducedMotion(mediaQuery.matches);
    updateMotionPreference();
    mediaQuery.addEventListener?.("change", updateMotionPreference);
    return () => mediaQuery.removeEventListener?.("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    if (!sceneRef.current || !frameRef.current || !momoRef.current || !pipoRef.current) return;

    const context = gsap.context(() => {
      gsap.set(frameRef.current, { transformOrigin: "50% 50%", scale: 1 });
      gsap.set(momoRef.current, { transformOrigin: "50% 88%", y: 0 });
      gsap.set(pipoRef.current, { transformOrigin: "50% 88%", y: 0 });

      if (reducedMotion) {
        gsap.set(frameRef.current, { scale: 1, opacity: 1 });
        gsap.set(momoRef.current, { y: prepared ? -3 : 0 });
        gsap.set(pipoRef.current, { y: prepared ? -3 : 0 });
        return;
      }

      gsap.to(momoRef.current, { y: -4, duration: 2.5, ease: "sine.inOut", repeat: -1, yoyo: true });
      gsap.to(pipoRef.current, { y: -5, duration: 2.8, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 0.2 });
      gsap.to(frameRef.current, { scale: prepared ? 1.018 : 1, opacity: prepared ? 1 : 0.9, duration: 0.55, ease: "back.out(1.5)" });
    }, rootRef);

    return () => context.revert();
  }, [prepared, reducedMotion]);

  function resetConsent() {
    setConsent(false);
    setConsentRevoked(false);
    setPrepared(false);
  }

  function chooseScene(nextSceneId: M21SceneId) {
    setSceneId(nextSceneId);
    resetConsent();
    const scene = getM21Scene(nextSceneId);
    setAnnouncement(`${scene.label} elegida. Ahora decide el encuadre.`);
  }

  function chooseFrame(nextFrameId: M21FrameId) {
    setFrameId(nextFrameId);
    resetConsent();
    const frame = getM21Frame(nextFrameId);
    setAnnouncement(`${frame.label} elegido. Falta escoger una frase.`);
  }

  function choosePhrase(nextPhraseId: M21PhraseId) {
    setPhraseId(nextPhraseId);
    setCustomPhrase("");
    resetConsent();
    const phrase = M21_PHRASES.find((item) => item.id === nextPhraseId);
    setAnnouncement(`${phrase?.label ?? "Frase"} elegida. Revisa el consentimiento cuando estés listo.`);
  }

  function updateCustomPhrase(value: string) {
    setPhraseId(null);
    setCustomPhrase(value.slice(0, 140));
    resetConsent();
    setAnnouncement(value.trim() ? "Frase propia actualizada. Puedes revisarla antes de preparar el cierre." : "La frase propia está vacía.");
  }

  function updateConsent(nextConsent: boolean) {
    setConsent(nextConsent);
    setPrepared(false);
    setConsentRevoked(!nextConsent && consent);
    setAnnouncement(nextConsent ? "Consentimiento recibido. El cierre seguirá siendo local." : "Consentimiento retirado. La intención ya no está lista.");
  }

  function prepareLocalClosure() {
    if (!canPrepare) return;
    setPrepared(true);
    setAnnouncement("Intención preparada en esta tarjeta. No se abrió la cámara ni se envió nada.");
  }

  function resetExperience() {
    setSceneId(null);
    setFrameId(null);
    setPhraseId(null);
    setCustomPhrase("");
    setConsent(false);
    setConsentRevoked(false);
    setPrepared(false);
    setAnnouncement("Elige una escena para comenzar.");
  }

  const sceneDescription = selectedScene
    ? `${selectedScene.label}: ${selectedScene.description}`
    : "Un marco vacío espera una escena cotidiana.";
  const frameDescription = selectedFrame?.description ?? "Elige un encuadre para decidir qué queda dentro y fuera.";
  const phraseDescription = phraseText || "Todavía no hay una frase elegida.";
  const frameBox = selectedFrame?.viewBox ?? M21_FRAMES[0].viewBox;

  return (
    <section ref={rootRef} className={styles.root} data-state={semanticState} data-reduced-motion={reducedMotion} aria-labelledby={titleId}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>M21 · Recuerdos · módulo planificado</p>
        <h2 id={titleId}>Una foto que todavía <em>no existe.</em></h2>
        <p className={styles.lede}>{m21Manifest.copy.promise} No hace falta abrir la cámara: aquí se prepara la intención, no un archivo.</p>
        <p className={styles.statusNote} role="note">Esta experiencia no pide cámara, no sube imágenes y no guarda fotografías. El cierre se queda en esta vista.</p>
      </header>

      <div className={styles.workspace}>
        <div className={styles.sceneCard} ref={sceneRef}>
          <div className={styles.sceneHeader}>
            <div>
              <p className={styles.eyebrow}>Marco imaginario</p>
              <h3>{selectedScene?.label ?? "La foto espera una escena"}</h3>
            </div>
            <span className={styles.stateBadge} data-state={semanticState}>{semanticState.replaceAll("-", " ")}</span>
          </div>

          <figure className={styles.illustration}>
            <svg className={styles.svg} viewBox="0 0 640 380" role="img" aria-labelledby={`${svgTitleId} ${svgDescriptionId}`} aria-describedby={fallbackId}>
              <title id={svgTitleId}>Marco de una fotografía imaginada con Momo y Pipo</title>
              <desc id={svgDescriptionId}>{sceneDescription} {frameDescription} La frase elegida es: {phraseDescription}</desc>
              <rect className={styles.canvas} x="0" y="0" width="640" height="380" rx="28" />
              <SceneArt sceneId={sceneId} />
              <g ref={momoRef} aria-hidden="true">
                <ellipse className={styles.characterShadow} cx="264" cy="309" rx="48" ry="8" />
                <path className={styles.momoBody} d="M228 226c-4-28 11-49 36-49s40 21 36 49v67h-72Z" />
                <path className={styles.momoHead} d="M223 189c0-31 16-50 41-50s41 19 41 50c0 28-16 45-41 45s-41-17-41-45Z" />
                <path className={styles.momoScarf} d="M226 220c19 11 39 11 76 0l-4 17c-26 10-47 10-68 0Z" />
                <ellipse className={styles.characterEye} cx="248" cy="188" rx="5" ry="8" />
                <ellipse className={styles.characterEye} cx="279" cy="188" rx="5" ry="8" />
                <path className={styles.characterSmile} d="M250 207c8 8 17 8 26 0" />
                <circle className={styles.characterCheek} cx="234" cy="208" r="6" />
                <path className={styles.characterArm} d="M233 243c-20 8-27 21-33 38m93-38c16 7 23 20 28 36" />
              </g>
              <g ref={pipoRef} aria-hidden="true">
                <ellipse className={styles.characterShadow} cx="393" cy="312" rx="48" ry="8" />
                <path className={styles.pipoBody} d="M356 229c-4-28 11-49 36-49s40 21 36 49v65h-72Z" />
                <path className={styles.pipoHead} d="M351 192c0-31 16-50 41-50s41 19 41 50c0 28-16 45-41 45s-41-17-41-45Z" />
                <path className={styles.pipoScarf} d="M354 222c19 11 39 11 76 0l-4 17c-26 10-47 10-68 0Z" />
                <ellipse className={styles.characterEye} cx="376" cy="191" rx="5" ry="8" />
                <ellipse className={styles.characterEye} cx="407" cy="191" rx="5" ry="8" />
                <path className={styles.characterSmile} d="M378 210c8 8 17 8 26 0" />
                <circle className={styles.characterCheek} cx="362" cy="211" r="6" />
                <path className={styles.characterArm} d="M361 245c-16 6-23 18-29 35m93-35c20 8 27 20 33 37" />
              </g>
              <rect ref={frameRef} className={styles.photoFrame} x={frameBox.x} y={frameBox.y} width={frameBox.width} height={frameBox.height} rx="20" />
              <path className={styles.frameCorner} d={`M${frameBox.x + 18} ${frameBox.y + 42}v-18h18M${frameBox.x + frameBox.width - 18} ${frameBox.y + 42}v-18h-18M${frameBox.x + 18} ${frameBox.y + frameBox.height - 42}v18h18M${frameBox.x + frameBox.width - 18} ${frameBox.y + frameBox.height - 42}v18h-18`} />
              {phraseText && <text className={styles.photoPhrase} x="320" y="350">{phraseText.slice(0, 46)}</text>}
            </svg>
            <figcaption id={fallbackId} className={styles.fallback}>
              <strong>Descripción accesible:</strong> {sceneDescription} {frameDescription} La frase es “{phraseDescription}”. {reducedMotion ? "La animación está reducida; las decisiones y el cierre siguen disponibles como texto." : "Momo y Pipo son decoración; el resumen textual contiene toda la intención."}
            </figcaption>
          </figure>

          <p className={styles.liveStatus} role="status" aria-live="polite">{announcement}</p>
          {prepared && (
            <div className={styles.localClosure} role="status" aria-live="polite">
              <p className={styles.eyebrow}>Cierre local preparado</p>
              <h4>La intención ya tiene un marco.</h4>
              <p>“{phraseText}” · {selectedScene?.label} · {selectedFrame?.label}</p>
              <small>No se capturó, guardó ni envió ninguna imagen. Si cambias de idea, retira el consentimiento.</small>
            </div>
          )}
        </div>

        <div className={styles.controls}>
          <fieldset className={styles.controlSection}>
            <legend><span className={styles.stepLabel}>1 · Escena</span> ¿Qué quieren recordar?</legend>
            <div className={styles.choiceGrid} role="group" aria-label="Escenas disponibles">
              {M21_SCENES.map((scene) => (
                <button key={scene.id} type="button" className={classNames(styles.choiceButton, sceneId === scene.id && styles.choiceButtonActive)} aria-pressed={sceneId === scene.id} onClick={() => chooseScene(scene.id)}>
                  <strong>{scene.label}</strong><span>{scene.description}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className={styles.controlSection}>
            <legend><span className={styles.stepLabel}>2 · Encuadre</span> ¿Qué queda dentro?</legend>
            <div className={styles.choiceGrid} role="group" aria-label="Encuadres disponibles">
              {M21_FRAMES.map((frame) => (
                <button key={frame.id} type="button" className={classNames(styles.choiceButton, frameId === frame.id && styles.choiceButtonActive)} aria-pressed={frameId === frame.id} onClick={() => chooseFrame(frame.id)}>
                  <strong>{frame.label}</strong><span>{frame.description}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className={styles.controlSection}>
            <legend><span className={styles.stepLabel}>3 · Frase</span> ¿Qué quieren que diga?</legend>
            <div className={styles.phraseGrid} role="group" aria-label="Frases sugeridas">
              {M21_PHRASES.map((phrase) => (
                <button key={phrase.id} type="button" className={classNames(styles.phraseButton, phraseId === phrase.id && styles.choiceButtonActive)} aria-pressed={phraseId === phrase.id} onClick={() => choosePhrase(phrase.id)}>{phrase.label}</button>
              ))}
            </div>
            <label className={styles.textLabel} htmlFor={phraseInputId}>O escribe una frase propia</label>
            <textarea id={phraseInputId} className={styles.textarea} value={customPhrase} maxLength={140} rows={2} onChange={(event) => updateCustomPhrase(event.target.value)} aria-describedby={`${phraseInputId}-hint`} placeholder="Una frase breve, solo para esta intención" />
            <p id={`${phraseInputId}-hint`} className={styles.inputHint}>{customPhrase.length}/140 · Se limpia en esta vista y no se envía.</p>
          </fieldset>

          <section className={styles.controlSection} aria-labelledby={`${titleId}-consent`}>
            <p className={styles.stepLabel}>4 · Consentimiento</p>
            <h3 id={`${titleId}-consent`}>¿Quieren preparar este momentito?</h3>
            <label className={styles.consent}>
              <input type="checkbox" checked={consent} onChange={(event) => updateConsent(event.target.checked)} disabled={!sceneId || !frameId || !phraseText} />
              <span>Acepto imaginar esta escena y, si alguna vez hacemos una foto, decidirlo entre las personas involucradas. Puedo retirar mi consentimiento sin explicaciones.</span>
            </label>
            <p className={styles.status} role="status" aria-live="polite">
              {!sceneId || !frameId || !phraseText ? "Completa la escena, el encuadre y la frase para revisar el consentimiento." : consent ? "Consentimiento recibido; el cierre todavía es local." : consentRevoked ? "Consentimiento retirado. La intención no está lista." : "Falta confirmar el consentimiento para preparar el cierre."}
            </p>
            <div className={styles.actions}>
              <button type="button" className={styles.primaryButton} onClick={prepareLocalClosure} disabled={!canPrepare}>Preparar cierre local</button>
              <button type="button" className={styles.secondaryButton} onClick={resetExperience}>Empezar de nuevo</button>
            </div>
            <p className={styles.fallback}><strong>Límite claro:</strong> no se abre la cámara, no se solicitan permisos, no se suben archivos, no se guarda una imagen y no se envían mensajes. Si hacen la foto más adelante, vuelvan a pedir permiso a quienes aparezcan.</p>
          </section>
        </div>
      </div>

      <aside className={styles.planner} id={plannerId} aria-labelledby={`${plannerId}-title`}>
        <div className={styles.plannerHeading}>
          <div><p className={styles.eyebrow}>Planner completo</p><h3 id={`${plannerId}-title`}>La intención también se prepara.</h3></div>
          <span className={styles.duration}>{m21Manifest.planner.duration}</span>
        </div>
        <div className={styles.modePicker} role="group" aria-label="Modalidad del momentito">
          {(Object.keys(M21_MODE_COPY) as M21Mode[]).map((mode) => (
            <button key={mode} type="button" className={classNames(styles.modeButton, plannerMode === mode && styles.modeButtonActive)} aria-pressed={plannerMode === mode} onClick={() => setPlannerMode(mode)}>{M21_MODE_COPY[mode].label}</button>
          ))}
        </div>
        <p className={styles.modePanel} role="status">{M21_MODE_COPY[plannerMode].description}</p>
        <div className={styles.plannerGrid}>
          <PlannerList title="Ingredientes" items={m21Manifest.planner.ingredients} />
          <PlannerList title="Materiales" items={m21Manifest.planner.materials} />
          <PlannerList title="Preparación" items={m21Manifest.planner.preparation} ordered />
          <section className={styles.plannerCard}><h4>Alternativas</h4><p><strong>Gratis:</strong> {m21Manifest.planner.freeAlternative}</p><p><strong>Económica:</strong> {m21Manifest.planner.economicAlternative}</p></section>
          <section className={styles.plannerCard}><h4>Modalidades</h4><p><strong>Casa:</strong> {m21Manifest.planner.atHome}</p><p><strong>Exterior:</strong> {m21Manifest.planner.outdoors}</p><p><strong>Remoto:</strong> {m21Manifest.planner.remote}</p></section>
          <section className={classNames(styles.plannerCard, styles.plannerCardSafety)}><h4>Seguridad y consentimiento</h4><p><strong>Seguridad:</strong> {m21Manifest.planner.safety}</p><p><strong>Consentimiento:</strong> {m21Manifest.planner.consent}</p></section>
        </div>
        <p className={styles.localNote}>Propuesta local: no hay cámara, carga de archivos, almacenamiento de imágenes, cuentas, proveedores ni mensajes automáticos.</p>
      </aside>
    </section>
  );
}

export default M21Experience;
