"use client";

import { gsap } from "gsap";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import {
  canPrepareM24,
  getM24Moment,
  getM24Promise,
  getM24SemanticState,
  M24_MODE_COPY,
  M24_MONTHS,
  m24Manifest,
  sanitizeM24Promise,
  toggleM24Month,
  type M24Mode,
  type M24MonthId,
} from "./manifest";
import styles from "./M24Experience.module.css";

function classNames(...names: Array<string | false | undefined>) {
  return names.filter(Boolean).join(" ");
}

function PlannerList({ title, items, ordered = false }: { title: string; items: readonly string[]; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <section className={styles.plannerCard}>
      <h4>{title}</h4>
      <List>{items.map((item) => <li key={item}>{item}</li>)}</List>
    </section>
  );
}

function CalendarScene({
  selectedMonthIds,
  calendarRef,
  sparklesRef,
  momoRef,
  pipoRef,
}: {
  selectedMonthIds: readonly M24MonthId[];
  calendarRef: React.RefObject<SVGGElement | null>;
  sparklesRef: React.RefObject<SVGGElement | null>;
  momoRef: React.RefObject<SVGGElement | null>;
  pipoRef: React.RefObject<SVGGElement | null>;
}) {
  return (
    <svg className={styles.sceneSvg} viewBox="0 0 720 430" role="img" aria-labelledby="m24-scene-title m24-scene-description">
      <title id="m24-scene-title">Calendario de doce pequeños momentos con Momo y Pipo</title>
      <desc id="m24-scene-description">Cada casilla representa un mes. Las casillas elegidas se iluminan; la selección también está disponible como botones y texto.</desc>
      <rect className={styles.sceneSky} x="0" y="0" width="720" height="430" rx="30" />
      <path className={styles.sceneGround} d="M34 363c150-28 492-28 652 0v37H34Z" />
      <g ref={sparklesRef} className={styles.sparkles} aria-hidden="true">
        <path d="M95 72v28M81 86h28M616 72v28M602 86h28M360 28v22M349 39h22" />
        <circle cx="142" cy="53" r="5" /><circle cx="574" cy="50" r="5" />
      </g>
      <g ref={calendarRef} aria-hidden="true">
        <rect className={styles.calendarBack} x="188" y="57" width="344" height="252" rx="22" />
        <path className={styles.calendarTop} d="M188 103h344" />
        <circle className={styles.calendarRing} cx="240" cy="57" r="9" /><circle className={styles.calendarRing} cx="480" cy="57" r="9" />
        {M24_MONTHS.map((month, index) => {
          const column = index % 4;
          const row = Math.floor(index / 4);
          const x = 210 + column * 78;
          const y = 122 + row * 58;
          const selected = selectedMonthIds.includes(month.id);
          return (
            <g key={month.id} className={classNames(styles.monthTile, selected && styles.monthTileSelected)} transform={`translate(${x} ${y})`}>
              <rect width="62" height="42" rx="10" />
              <text x="31" y="18" textAnchor="middle">{String(month.id).padStart(2, "0")}</text>
              <circle cx="31" cy="31" r="3" />
            </g>
          );
        })}
      </g>
      <g ref={momoRef} aria-hidden="true" transform="translate(74 239)">
        <ellipse className={styles.shadow} cx="72" cy="112" rx="64" ry="11" />
        <path className={styles.momoBody} d="M32 68c0-25 18-39 40-39s40 14 40 39v44H32Z" />
        <path className={styles.momoHead} d="M12 39C12 12 35 0 72 0s60 12 60 39c0 27-24 43-60 43S12 66 12 39Z" />
        <path className={styles.momoScarf} d="M22 72c26 11 74 11 100 0l-5 17c-28 9-62 9-90 0Z" />
        <ellipse className={styles.eye} cx="56" cy="38" rx="6" ry="9" /><ellipse className={styles.eye} cx="88" cy="38" rx="6" ry="9" />
        <path className={styles.smile} d="M57 56c9 8 19 8 29 0" /><circle className={styles.cheek} cx="38" cy="58" r="6" />
        <path className={styles.arm} d="M34 84 4 105m106-21 28 19" />
      </g>
      <g ref={pipoRef} aria-hidden="true" transform="translate(540 239)">
        <ellipse className={styles.shadow} cx="72" cy="112" rx="64" ry="11" />
        <path className={styles.pipoBody} d="M32 68c0-25 18-39 40-39s40 14 40 39v44H32Z" />
        <path className={styles.pipoHead} d="M12 39C12 12 35 0 72 0s60 12 60 39c0 27-24 43-60 43S12 66 12 39Z" />
        <path className={styles.ear} d="M16 25 0 6l4 35m124-16 16-19-4 35" />
        <ellipse className={styles.eyePipo} cx="56" cy="38" rx="6" ry="9" /><ellipse className={styles.eyePipo} cx="88" cy="38" rx="6" ry="9" />
        <path className={styles.smilePipo} d="M57 56c9 8 19 8 29 0" /><circle className={styles.cheekPipo} cx="38" cy="58" r="6" />
        <path className={styles.armPipo} d="M34 84 4 105m106-21 28 19" />
      </g>
      <text className={styles.sceneLabel} x="360" y="342" textAnchor="middle">un mes a la vez, sin deuda</text>
    </svg>
  );
}

export default function M24Experience() {
  const instanceId = useId().replace(/:/g, "");
  const titleId = `m24-title-${instanceId}`;
  const fallbackId = `m24-fallback-${instanceId}`;
  const plannerId = `m24-planner-${instanceId}`;
  const [selectedMonthIds, setSelectedMonthIds] = useState<M24MonthId[]>([]);
  const [customPromises, setCustomPromises] = useState<Record<number, string>>({});
  const [reviewed, setReviewed] = useState(false);
  const [consent, setConsent] = useState(false);
  const [consentRevoked, setConsentRevoked] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [plannerMode, setPlannerMode] = useState<M24Mode>("home");
  const [announcement, setAnnouncement] = useState("Elige uno o varios meses para comenzar.");

  const sceneRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<SVGGElement>(null);
  const sparklesRef = useRef<SVGGElement>(null);
  const momoRef = useRef<SVGGElement>(null);
  const pipoRef = useRef<SVGGElement>(null);
  const selectedMoments = useMemo(() => selectedMonthIds.map(getM24Moment), [selectedMonthIds]);
  const canPrepare = canPrepareM24({ selectedMonthIds, customPromises, reviewed, consent });
  const semanticState = getM24SemanticState({ selectedCount: selectedMonthIds.length, reviewed, consent, prepared, consentRevoked, reducedMotion });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotionPreference = () => setReducedMotion(mediaQuery.matches);
    syncMotionPreference();
    mediaQuery.addEventListener?.("change", syncMotionPreference);
    return () => mediaQuery.removeEventListener?.("change", syncMotionPreference);
  }, []);

  useEffect(() => {
    if (!sceneRef.current || !calendarRef.current || !sparklesRef.current || !momoRef.current || !pipoRef.current) return;
    const context = gsap.context(() => {
      if (reducedMotion) {
        gsap.set([calendarRef.current, sparklesRef.current, momoRef.current, pipoRef.current], { clearProps: "all" });
        return;
      }
      gsap.to(calendarRef.current, { y: -3, duration: 2.8, ease: "sine.inOut", repeat: -1, yoyo: true });
      gsap.to(sparklesRef.current, { rotation: 360, transformOrigin: "50% 50%", duration: 20, ease: "none", repeat: -1 });
      gsap.to(momoRef.current, { y: -4, duration: 2.4, ease: "sine.inOut", repeat: -1, yoyo: true });
      gsap.to(pipoRef.current, { y: -5, duration: 2.7, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 0.2 });
    }, sceneRef);
    return () => context.revert();
  }, [reducedMotion]);

  function resetPlanState(nextAnnouncement?: string) {
    setReviewed(false);
    setConsent(false);
    setPrepared(false);
    setConsentRevoked(false);
    if (nextAnnouncement) setAnnouncement(nextAnnouncement);
  }

  function chooseMonth(monthId: M24MonthId) {
    const next = toggleM24Month(selectedMonthIds, monthId);
    setSelectedMonthIds(next);
    resetPlanState(next.includes(monthId) ? `${getM24Moment(monthId).name} elegido. Puedes sumar otro mes o adaptar esta promesa.` : `${getM24Moment(monthId).name} quitado del plan.`);
  }

  function updatePromise(monthId: M24MonthId, value: string) {
    setCustomPromises((current) => ({ ...current, [monthId]: value }));
    resetPlanState("Promesa actualizada. Revisa el calendario antes de confirmar.");
  }

  function reviewPlan() {
    if (selectedMonthIds.length === 0) return;
    if (selectedMonthIds.some((id) => !getM24Promise(id, customPromises))) {
      setAnnouncement("Completa la promesa de cada mes elegido antes de revisar el plan.");
      return;
    }
    setReviewed(true);
    setConsent(false);
    setPrepared(false);
    setConsentRevoked(false);
    setAnnouncement("Plan revisado. Lee los límites y confirma el consentimiento si todavía les sirve.");
  }

  function updateConsent(nextConsent: boolean) {
    setConsent(nextConsent);
    setPrepared(false);
    setConsentRevoked(!nextConsent && consent);
    setAnnouncement(nextConsent ? "Consentimiento recibido; la preparación seguirá siendo local." : "Consentimiento retirado. El plan ya no está listo para preparar.");
  }

  function prepareLocalPlan() {
    if (!canPrepare) return;
    setPrepared(true);
    setAnnouncement("Plan preparado en esta tarjeta. No se enviaron invitaciones ni se crearon eventos.");
  }

  function resetExperience() {
    setSelectedMonthIds([]);
    setCustomPromises({});
    resetPlanState("Elige uno o varios meses para comenzar.");
  }

  return (
    <section className={styles.root} data-state={semanticState} data-reduced-motion={reducedMotion} aria-labelledby={titleId}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>M24 · Recuerdos · Invitación local</p>
        <h2 id={titleId}>No dejemos pasar <em>otro año.</em></h2>
        <p className={styles.lede}>{m24Manifest.copy.promise} Elige solo los meses que de verdad quieran cuidar; omitir o mover un mes también cuenta.</p>
        <p className={styles.statusNote} role="note">Propuesta local: no envía invitaciones, no crea eventos, no abre contactos y no sincroniza información.</p>
      </header>

      <div className={styles.workspace}>
        <div className={styles.sceneCard} ref={sceneRef}>
          <div className={styles.sceneHeader}>
            <div><p className={styles.eyebrow}>Calendario de bolsillo</p><h3>{selectedMonthIds.length ? `${selectedMonthIds.length} ${selectedMonthIds.length === 1 ? "mes elegido" : "meses elegidos"}` : "Doce espacios para cuidar"}</h3></div>
            <span className={styles.stateBadge} data-state={semanticState}>{semanticState.replaceAll("-", " ")}</span>
          </div>
          <figure className={styles.illustration}>
            <CalendarScene selectedMonthIds={selectedMonthIds} calendarRef={calendarRef} sparklesRef={sparklesRef} momoRef={momoRef} pipoRef={pipoRef} />
            <figcaption id={fallbackId} className={styles.fallback}><strong>Ruta textual:</strong> selecciona uno o varios meses en la lista, adapta cada promesa, revisa el resumen y confirma el consentimiento. {reducedMotion ? "Movimiento reducido activado; todas las decisiones siguen disponibles." : "Momo, Pipo y el movimiento son decoración."}</figcaption>
          </figure>
          <p className={styles.liveStatus} role="status" aria-live="polite">{announcement}</p>
          {prepared && <div className={styles.localClosure} role="status" aria-live="polite"><p className={styles.eyebrow}>Plan local preparado</p><h4>El año tiene algunos momentos esperándolos.</h4><p>{selectedMonthIds.length} {selectedMonthIds.length === 1 ? "mes" : "meses"} · sin fechas ni invitaciones automáticas.</p><small>Si cambia la energía o el plan, pueden retirar el consentimiento y volver a editar.</small></div>}
        </div>

        <div className={styles.controls}>
          <fieldset className={styles.controlSection}>
            <legend><span className={styles.stepLabel}>1 · Meses</span> ¿Qué quieren cuidar?</legend>
            <div className={styles.monthGrid} role="group" aria-label="Meses del calendario">
              {M24_MONTHS.map((month) => {
                const selected = selectedMonthIds.includes(month.id);
                return <button key={month.id} type="button" className={classNames(styles.monthButton, selected && styles.monthButtonActive)} aria-pressed={selected} onClick={() => chooseMonth(month.id)}><strong>{month.name}</strong><span>{month.season}</span></button>;
              })}
            </div>
          </fieldset>

          {selectedMoments.length > 0 && <section className={styles.controlSection} aria-labelledby={`${titleId}-promises`}>
            <div className={styles.sectionHeader}><div><p className={styles.stepLabel}>2 · Promesas</p><h3 id={`${titleId}-promises`}>Hazlas de ustedes.</h3></div><span className={styles.localBadge}>máx. 180 caracteres</span></div>
            <p className={styles.helper}>La sugerencia es un punto de partida. Pueden cambiarla, dejarla igual o hacerla más pequeña.</p>
            <div className={styles.promiseList}>
              {selectedMoments.map((moment) => {
                const promise = customPromises[moment.id] ?? moment.promise;
                return <article className={styles.promiseCard} key={moment.id}><div className={styles.promiseMeta}><span>{String(moment.id).padStart(2, "0")} · {moment.name}</span><span>{moment.season}</span></div><label htmlFor={`${titleId}-promise-${moment.id}`}>{moment.detail}</label><textarea id={`${titleId}-promise-${moment.id}`} value={promise} maxLength={180} rows={2} onChange={(event) => updatePromise(moment.id, event.target.value)} aria-describedby={`${titleId}-promise-hint-${moment.id}`} /><p id={`${titleId}-promise-hint-${moment.id}`} className={styles.inputHint}>{sanitizeM24Promise(promise).length}/180 · Solo se usa en esta vista.</p></article>;
              })}
            </div>
            <div className={styles.actionRow}><button type="button" className={styles.secondaryButton} onClick={reviewPlan}>Revisar este plan</button><button type="button" className={styles.ghostButton} onClick={resetExperience}>Empezar de nuevo</button></div>
          </section>}

          {selectedMoments.length > 0 && <section className={classNames(styles.controlSection, styles.reviewSection)} aria-labelledby={`${titleId}-review`}>
            <p className={styles.stepLabel}>3 · Revisión y consentimiento</p>
            <h3 id={`${titleId}-review`}>{reviewed ? "Así queda por ahora." : "Primero revisemos el plan."}</h3>
            <ul className={styles.reviewList}>{selectedMoments.map((moment) => <li key={moment.id}><strong>{moment.name}:</strong> {getM24Promise(moment.id, customPromises)}<span>{moment.steps.join(" · ")}</span></li>)}</ul>
            {!reviewed && <p className={styles.status} role="status">Pulsa “Revisar este plan” después de adaptar las promesas. Nada se agenda desde aquí.</p>}
            <label className={styles.consent}><input type="checkbox" checked={consent} disabled={!reviewed} onChange={(event) => updateConsent(event.target.checked)} /><span>Confirmo que estas propuestas son voluntarias, flexibles y pueden pausarse o retirarse sin explicaciones.</span></label>
            <p className={styles.status} role="status" aria-live="polite">{!reviewed ? "La revisión aún no está confirmada." : consent ? "Consentimiento recibido; falta preparar el cierre local." : consentRevoked ? "Consentimiento retirado; el plan se puede editar." : "Revisa los límites y confirma el consentimiento para continuar."}</p>
            <div className={styles.actionRow}><button type="button" className={styles.primaryButton} onClick={prepareLocalPlan} disabled={!canPrepare}>{prepared ? "Plan preparado" : "Preparar plan local"}</button>{prepared && <button type="button" className={styles.secondaryButton} onClick={() => updateConsent(false)}>Revocar y reabrir</button>}</div>
            <p className={styles.fallback}><strong>Límite claro:</strong> preparar este plan no envía invitaciones, no crea calendarios, no reserva lugares y no avisa a nadie.</p>
          </section>}
        </div>
      </div>

      <aside className={styles.planner} id={plannerId} aria-labelledby={`${plannerId}-title`}>
        <div className={styles.plannerHeading}><div><p className={styles.eyebrow}>Planner completo</p><h3 id={`${plannerId}-title`}>Un año posible, no perfecto.</h3></div><span className={styles.duration}>{m24Manifest.planner.duration}</span></div>
        <div className={styles.modePicker} role="group" aria-label="Modalidad del momentito">{(Object.keys(M24_MODE_COPY) as M24Mode[]).map((mode) => <button key={mode} type="button" className={classNames(styles.modeButton, plannerMode === mode && styles.modeButtonActive)} aria-pressed={plannerMode === mode} onClick={() => setPlannerMode(mode)}>{M24_MODE_COPY[mode].label}</button>)}</div>
        <p className={styles.modePanel} role="status">{M24_MODE_COPY[plannerMode].description}</p>
        <div className={styles.plannerGrid}>
          <PlannerList title="Ingredientes" items={m24Manifest.planner.ingredients} />
          <PlannerList title="Materiales" items={m24Manifest.planner.materials} />
          <PlannerList title="Preparación" items={m24Manifest.planner.preparation} ordered />
          <section className={styles.plannerCard}><h4>Alternativas</h4><p><strong>Gratis:</strong> {m24Manifest.planner.freeAlternative}</p><p><strong>Económica:</strong> {m24Manifest.planner.economicAlternative}</p></section>
          <section className={styles.plannerCard}><h4>Contextos</h4><p><strong>Casa:</strong> {m24Manifest.planner.atHome}</p><p><strong>Exterior:</strong> {m24Manifest.planner.outdoors}</p><p><strong>Remoto:</strong> {m24Manifest.planner.remote}</p></section>
          <section className={classNames(styles.plannerCard, styles.safetyCard)}><h4>Seguridad y consentimiento</h4><p><strong>Seguridad:</strong> {m24Manifest.planner.safety}</p><p><strong>Consentimiento:</strong> {m24Manifest.planner.consent}</p></section>
        </div>
      </aside>
    </section>
  );
}
