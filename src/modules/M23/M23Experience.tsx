"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import gsap from "gsap";

import {
  canPrepareM23,
  getM23Recommendations,
  getM23SemanticState,
  M23_BUDGET_OPTIONS,
  M23_ENERGY_OPTIONS,
  M23_MODE_OPTIONS,
  M23_PLANS,
  M23_TIME_OPTIONS,
  m23Manifest,
  type M23Budget,
  type M23Energy,
  type M23Mode,
  type M23Plan,
  type M23Time,
} from "./manifest";
import styles from "./M23Experience.module.css";

function PlannerList({ title, items, ordered = false }: { title: string; items: readonly string[]; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <section className={styles.plannerCard}>
      <h4>{title}</h4>
      <List>{items.map((item) => <li key={item}>{item}</li>)}</List>
    </section>
  );
}

function M23Scene({ momoRef, pipoRef, sparkleRef }: { momoRef: React.RefObject<SVGGElement | null>; pipoRef: React.RefObject<SVGGElement | null>; sparkleRef: React.RefObject<SVGGElement | null> }) {
  return (
    <svg className={styles.sceneSvg} viewBox="0 0 720 360" role="img" aria-label="Momo y Pipo preparan un plan con tarjetas de decisiones">
      <defs>
        <linearGradient id="m23-surface" x1="0" x2="1">
          <stop offset="0" stopColor="#fff8ef" />
          <stop offset="1" stopColor="#fce8ee" />
        </linearGradient>
      </defs>
      <rect className={styles.sceneBackdrop} x="0" y="0" width="720" height="360" rx="30" />
      <path className={styles.sceneGround} d="M56 285c140-28 466-28 608 0" />
      <g ref={sparkleRef} className={styles.sparkles} aria-hidden="true">
        <path d="M358 42v28M344 56h28M498 98v22M487 109h22M231 96v22M220 107h22" />
      </g>
      <g ref={momoRef} className={styles.character} aria-hidden="true" transform="translate(112 83)">
        <ellipse className={styles.shadow} cx="86" cy="199" rx="68" ry="13" />
        <path className={styles.momoBody} d="M47 137c0-31 16-50 39-50s39 19 39 50v55H47z" />
        <path className={styles.momoHead} d="M22 78c0-40 24-63 64-63s64 23 64 63c0 38-26 57-64 57S22 116 22 78Z" />
        <path className={styles.momoScarf} d="M37 129c28 14 70 14 98 0l-6 20c-27 11-59 11-86 0Z" />
        <ellipse className={styles.eye} cx="69" cy="77" rx="7" ry="11" />
        <ellipse className={styles.eye} cx="105" cy="77" rx="7" ry="11" />
        <path className={styles.smile} d="M73 101c11 8 22 8 33 0" />
        <path className={styles.arm} d="M51 151l-42 31M118 151l42 31" />
      </g>
      <g ref={pipoRef} className={styles.character} aria-hidden="true" transform="translate(470 83)">
        <ellipse className={styles.shadow} cx="86" cy="199" rx="68" ry="13" />
        <path className={styles.pipoBody} d="M47 137c0-31 16-50 39-50s39 19 39 50v55H47z" />
        <path className={styles.pipoHead} d="M22 78c0-40 24-63 64-63s64 23 64 63c0 38-26 57-64 57S22 116 22 78Z" />
        <path className={styles.ear} d="M24 58 2 31l9 54M148 58l22-27-9 54" />
        <ellipse className={styles.eyePipo} cx="69" cy="77" rx="7" ry="11" />
        <ellipse className={styles.eyePipo} cx="105" cy="77" rx="7" ry="11" />
        <path className={styles.smilePipo} d="M73 101c11 8 22 8 33 0" />
        <path className={styles.armPipo} d="M51 151l-42 31M118 151l42 31" />
      </g>
      <g className={styles.planCards} aria-hidden="true">
        <rect x="286" y="156" width="148" height="96" rx="15" fill="url(#m23-surface)" />
        <path d="M307 181h56M307 200h92M307 219h63" />
        <circle cx="394" cy="181" r="11" />
        <path d="m389 181 4 4 8-9" />
      </g>
      <text className={styles.sceneLabel} x="360" y="319">cuatro decisiones · un plan posible</text>
    </svg>
  );
}

function ChoiceButtons<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { id: T; label: string; description?: string }[];
  value: T | null;
  onChange: (next: T) => void;
}) {
  return (
    <fieldset className={styles.fieldset}>
      <legend>{label}</legend>
      <div className={styles.choiceGrid}>
        {options.map((option) => (
          <button
            className={`${styles.choiceButton} ${value === option.id ? styles.choiceButtonActive : ""}`}
            key={String(option.id)}
            type="button"
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
          >
            <strong>{option.label}</strong>
            {option.description && <span>{option.description}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function M23Experience() {
  const titleId = useId();
  const sceneRef = useRef<HTMLDivElement>(null);
  const momoRef = useRef<SVGGElement>(null);
  const pipoRef = useRef<SVGGElement>(null);
  const sparkleRef = useRef<SVGGElement>(null);
  const [time, setTime] = useState<M23Time | null>(null);
  const [energy, setEnergy] = useState<M23Energy | null>(null);
  const [budget, setBudget] = useState<M23Budget | null>(null);
  const [mode, setMode] = useState<M23Mode | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [consentRevoked, setConsentRevoked] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const recommendations = useMemo(() => getM23Recommendations({ time, energy, budget, mode }), [time, energy, budget, mode]);
  const selectedPlan = useMemo<M23Plan | undefined>(() => recommendations.find((plan) => plan.id === selectedPlanId), [recommendations, selectedPlanId]);
  const configuredCount = [time, energy, budget, mode].filter(Boolean).length;
  const semanticState = getM23SemanticState({
    configuredCount,
    selectedPlan: Boolean(selectedPlan),
    consent,
    prepared,
    consentRevoked,
    reducedMotion,
  });
  const canPrepare = canPrepareM23({ time, energy, budget, mode, selectedPlanId: selectedPlan?.id ?? null, consent });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotionPreference = () => setReducedMotion(mediaQuery.matches);
    syncMotionPreference();
    mediaQuery.addEventListener?.("change", syncMotionPreference);
    return () => mediaQuery.removeEventListener?.("change", syncMotionPreference);
  }, []);

  useEffect(() => {
    const context = gsap.context(() => {
      if (reducedMotion) {
        gsap.set([momoRef.current, pipoRef.current, sparkleRef.current], { clearProps: "all" });
        return;
      }
      gsap.to(momoRef.current, { y: -4, rotation: 1.5, duration: 2.5, ease: "sine.inOut", repeat: -1, yoyo: true });
      gsap.to(pipoRef.current, { y: -3, rotation: -1.5, duration: 2.8, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 0.25 });
      gsap.to(sparkleRef.current, { rotation: 360, transformOrigin: "50% 50%", duration: 18, ease: "none", repeat: -1 });
    }, sceneRef);
    return () => context.revert();
  }, [reducedMotion]);

  const updateChoice = <T extends M23Time | M23Energy | M23Budget | M23Mode>(setter: (next: T) => void, next: T) => {
    setter(next);
    setSelectedPlanId(null);
    setConsent(false);
    setConsentRevoked(false);
    setPrepared(false);
  };

  const reset = () => {
    setTime(null);
    setEnergy(null);
    setBudget(null);
    setMode(null);
    setSelectedPlanId(null);
    setConsent(false);
    setConsentRevoked(false);
    setPrepared(false);
  };

  const revokeConsent = () => {
    setConsent(false);
    setPrepared(false);
    setConsentRevoked(true);
  };

  const selectPlan = (planId: string) => {
    setSelectedPlanId(planId);
    setConsent(false);
    setConsentRevoked(false);
    setPrepared(false);
  };

  return (
    <section className={styles.root} data-state={semanticState} aria-labelledby={titleId}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>M23 · Sorpresa · 1 unidad</p>
        <h2 id={titleId}>Tú eliges <em>el plan.</em></h2>
        <p className={styles.lede}>Cuatro decisiones pequeñas para encontrar un momentito que sí quepa en el día de ustedes.</p>
        <p className={styles.statusNote}>Propuesta local: no usa cuentas, APIs, precios, negocios, disponibilidad ni contactos externos.</p>
      </header>

      <div className={styles.workspace} ref={sceneRef}>
        <div className={styles.sceneCard}>
          <div className={styles.sceneTopline}>
            <span>Momo y Pipo ordenan las posibilidades</span>
            <span className={styles.stateBadge}>{semanticState.replaceAll("-", " ")}</span>
          </div>
          <M23Scene momoRef={momoRef} pipoRef={pipoRef} sparkleRef={sparkleRef} />
          <p className={styles.liveStatus} role="status" aria-live="polite">
            {prepared ? `Plan preparado localmente: ${selectedPlan?.title ?? "una opción elegida"}.` : configuredCount === 4 ? `${recommendations.length} recomendación${recommendations.length === 1 ? "" : "es"} posible${recommendations.length === 1 ? "" : "s"}.` : `${configuredCount} de 4 decisiones elegidas.`}
          </p>
          <p className={styles.fallback}><strong>Ruta textual:</strong> elige tiempo, energía, presupuesto y modo; revisa las opciones, escoge una, confirma tu consentimiento y prepara el resumen. {reducedMotion ? "El movimiento reducido está activo; nada depende de la animación." : "La animación es decorativa."}</p>
        </div>

        <div className={styles.controls}>
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>1 · El punto de partida</p><h3>¿Qué cabe hoy?</h3></div>
            <span className={styles.localBadge}>solo local</span>
          </div>

          <ChoiceButtons label="Tiempo disponible" options={M23_TIME_OPTIONS.map((value) => ({ id: value, label: `${value} minutos`, description: value === 15 ? "Una pausa breve." : value === 30 ? "Un rato sin correr." : "Una experiencia más larga." }))} value={time} onChange={(next) => updateChoice(setTime, next)} />
          <ChoiceButtons label="Energía de hoy" options={M23_ENERGY_OPTIONS} value={energy} onChange={(next) => updateChoice(setEnergy, next)} />
          <ChoiceButtons label="Presupuesto" options={M23_BUDGET_OPTIONS} value={budget} onChange={(next) => updateChoice(setBudget, next)} />
          <ChoiceButtons label="Modo" options={M23_MODE_OPTIONS} value={mode} onChange={(next) => updateChoice(setMode, next)} />

          {configuredCount === 4 && (
            <section className={styles.recommendations} aria-labelledby={`${titleId}-recommendations`}>
              <div className={styles.sectionHeading}>
                <div><p className={styles.eyebrow}>2 · Lo que podría encajar</p><h3 id={`${titleId}-recommendations`}>Elige una posibilidad</h3></div>
                <span className={styles.countBadge}>{recommendations.length}</span>
              </div>
              {recommendations.length === 0 ? (
                <p className={styles.emptyState} role="status">No hay una combinación exacta en este catálogo local. Cambia una condición; no tienes que gastar más ni hacer algo que no quieras.</p>
              ) : (
                <div className={styles.planGrid} role="list" aria-label="Recomendaciones locales">
                  {recommendations.map((plan) => (
                    <button className={`${styles.planButton} ${selectedPlan?.id === plan.id ? styles.planButtonActive : ""}`} key={plan.id} type="button" role="listitem" aria-pressed={selectedPlan?.id === plan.id} onClick={() => selectPlan(plan.id)}>
                      <span className={styles.planTag}>{plan.requiredTime} min · {plan.requiredEnergy === "low" ? "suave" : plan.requiredEnergy === "medium" ? "media" : "alta"}</span>
                      <strong>{plan.title}</strong>
                      <span>{plan.description}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {selectedPlan && (
            <section className={styles.selectedPlan} aria-labelledby={`${titleId}-selected`}>
              <div className={styles.sectionHeading}>
                <div><p className={styles.eyebrow}>3 · Una propuesta, no una obligación</p><h3 id={`${titleId}-selected`}>{selectedPlan.title}</h3></div>
                <span className={styles.localBadge}>editable</span>
              </div>
              <p>{selectedPlan.description}</p>
              <p className={styles.safetyInline}><strong>Antes de empezar:</strong> {selectedPlan.safety}</p>
              <label className={styles.consentRow}>
                <input type="checkbox" checked={consent} onChange={(event) => { setConsent(event.target.checked); setConsentRevoked(false); setPrepared(false); }} />
                <span>Consiento preparar este plan solo en esta pantalla. Puedo cambiarlo, pausarlo o retirarlo cuando quiera; no se enviará nada.</span>
              </label>
              <div className={styles.actionRow}>
                <button className={styles.primaryButton} type="button" disabled={!canPrepare} onClick={() => setPrepared(true)}>{prepared ? "Plan preparado localmente" : "Preparar este momentito"}</button>
                <button className={styles.secondaryButton} type="button" disabled={!consent && !prepared} onClick={revokeConsent}>Revocar consentimiento</button>
              </div>
              {consentRevoked && <p className={styles.revokedNote} role="status">Consentimiento retirado. La propuesta sigue editable y no está lista para preparar.</p>}
            </section>
          )}

          <div className={styles.utilityRow}>
            <button className={styles.resetButton} type="button" onClick={reset}>Reiniciar constructor</button>
            {prepared && <button className={styles.resetButton} type="button" onClick={() => { setPrepared(false); setConsent(false); }}>Ajustar este plan</button>}
          </div>
        </div>

        {selectedPlan && (
          <section className={styles.planner} aria-labelledby={`${titleId}-planner`}>
            <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>Planner completo</p><h3 id={`${titleId}-planner`}>Para que el plan aterrice</h3></div></div>
            <div className={styles.plannerGrid}>
              <PlannerList title="Ingredientes / ideas" items={selectedPlan.ingredients} />
              <PlannerList title="Materiales" items={selectedPlan.materials} />
              <PlannerList title="Preparación" items={selectedPlan.preparation} ordered />
              <PlannerList title="Duración" items={[`${selectedPlan.requiredTime} minutos como máximo`, m23Manifest.planner.duration]} />
              <PlannerList title="Alternativa gratis" items={[selectedPlan.freeAlternative]} />
              <PlannerList title="Alternativa económica" items={[selectedPlan.economicAlternative]} />
              <PlannerList title="En casa" items={[selectedPlan.atHome]} />
              <PlannerList title="En exterior" items={[selectedPlan.outdoors]} />
              <PlannerList title="A distancia" items={[selectedPlan.remote]} />
              <PlannerList title="Seguridad" items={[selectedPlan.safety]} />
              <PlannerList title="Consentimiento" items={[selectedPlan.consent]} />
            </div>
          </section>
        )}
      </div>
    </section>
  );
}
