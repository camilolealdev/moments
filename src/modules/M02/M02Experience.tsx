"use client";

import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { m02Manifest } from "./manifest";
import styles from "./M02Experience.module.css";

export type M02Phase =
  | "idle"
  | "blanket-ready"
  | "breathing"
  | "inhaling"
  | "exhaling"
  | "breathing-complete"
  | "coupon-revealed";

export const m02PhaseLabels: Record<M02Phase, string> = {
  idle: "Cuando quieras, podemos empezar",
  "blanket-ready": "Nubi prepara la manta",
  breathing: "Pausa manual",
  inhaling: "Inhala lentamente · 4 segundos",
  exhaling: "Exhala más despacio · 6 segundos",
  "breathing-complete": "Pausa completada · el cupón está listo",
  "coupon-revealed": "Cupón de descanso revelado",
};

export function canRevealM02Coupon(phase: M02Phase): boolean {
  return phase === "breathing-complete" || phase === "coupon-revealed";
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

function Nubi({
  bodyRef,
  blanketRef,
  breathRef,
}: {
  bodyRef: React.RefObject<SVGGElement | null>;
  blanketRef: React.RefObject<SVGGElement | null>;
  breathRef: React.RefObject<SVGCircleElement | null>;
}) {
  return (
    <svg className={styles.sceneSvg} viewBox="0 0 420 300" role="img" aria-label="Nubi acompaña una pausa respiratoria bajo una manta suave">
      <defs>
        <linearGradient id="m02NubiBody" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#a99bd5" />
          <stop offset="1" stopColor="#806db6" />
        </linearGradient>
        <linearGradient id="m02Blanket" x1="0" x2="1">
          <stop stopColor="#d8cff1" />
          <stop offset="1" stopColor="#aa9bd4" />
        </linearGradient>
      </defs>
      <ellipse cx="210" cy="260" rx="124" ry="15" fill="#253d3318" />
      <path d="M92 223c-25-22-35-55-16-71 17-15 36 4 49 28" fill="none" stroke="#8e7cc366" strokeWidth="13" strokeLinecap="round" />
      <path d="M328 223c25-22 35-55 16-71-17-15-36 4-49 28" fill="none" stroke="#8e7cc366" strokeWidth="13" strokeLinecap="round" />
      <g ref={bodyRef} className={styles.nubiBody}>
        <path d="M210 47c38 0 66 19 78 53 10 28 12 73-11 99-17 19-42 25-67 25s-50-6-67-25c-23-26-21-71-11-99 12-34 40-53 78-53Z" fill="url(#m02NubiBody)" stroke="#253d33" strokeWidth="5" strokeLinejoin="round" />
        <path d="M158 128q12-13 24 0M238 128q12-13 24 0" fill="none" stroke="#253d33" strokeWidth="5" strokeLinecap="round" />
        <path d="M190 158q20 16 40 0" fill="none" stroke="#253d33" strokeWidth="5" strokeLinecap="round" />
        <circle cx="157" cy="160" r="9" fill="#f5a994" opacity=".82" />
        <circle cx="263" cy="160" r="9" fill="#f5a994" opacity=".82" />
        <path d="M188 78q22-19 44 0" fill="none" stroke="#fff5e5" strokeWidth="8" strokeLinecap="round" opacity=".72" />
      </g>
      <circle ref={breathRef} className={styles.breathOrb} cx="210" cy="90" r="20" fill="#fff5e5" opacity=".65" />
      <g ref={blanketRef} className={styles.blanket}>
        <path d="M91 200q42-35 119-15 77-20 119 15l-15 47H106Z" fill="url(#m02Blanket)" stroke="#253d33" strokeWidth="5" strokeLinejoin="round" />
        <path d="M123 216q18 18 36 0M185 213q18 18 36 0M247 216q18 18 36 0" fill="none" stroke="#fff5e5" strokeWidth="5" strokeLinecap="round" opacity=".82" />
        <path d="M105 247q105 16 210 0" fill="none" stroke="#68569e" strokeWidth="5" strokeLinecap="round" opacity=".72" />
      </g>
      <g fill="#8e7cc3" opacity=".78">
        <path d="M62 76l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" />
        <path d="M352 98l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" />
      </g>
    </svg>
  );
}

function PlannerList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className={styles.plannerGroup}>
      <h4>{title}</h4>
      <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
    </div>
  );
}

export function M02Experience() {
  const [phase, setPhase] = useState<M02Phase>("idle");
  const [consent, setConsent] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const couponRevealed = phase === "coupon-revealed";
  const sceneRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const blanketRef = useRef<SVGGElement>(null);
  const breathRef = useRef<SVGCircleElement>(null);
  const couponRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const planner = m02Manifest.planner;

  useEffect(() => {
    setReducedMotion(prefersReducedMotion());
  }, []);

  useEffect(() => {
    if (!sceneRef.current) return;
    const context = gsap.context(() => {
      if (blanketRef.current) {
        gsap.set(blanketRef.current, { opacity: 0, y: 22, scale: 0.94, transformOrigin: "50% 100%" });
      }
      if (bodyRef.current) {
        gsap.set(bodyRef.current, { scale: 1, transformOrigin: "50% 100%" });
      }
      if (breathRef.current) {
        gsap.set(breathRef.current, { scale: 0.82, transformOrigin: "50% 50%" });
      }
    }, sceneRef);
    return () => {
      timelineRef.current?.kill();
      context.revert();
    };
  }, []);

  const changeConsent = (checked: boolean) => {
    setConsent(checked);
    if (checked) return;
    timelineRef.current?.kill();
    if (couponRef.current) gsap.killTweensOf(couponRef.current);
    if (blanketRef.current) gsap.set(blanketRef.current, { opacity: 0, y: 22, scale: 0.94 });
    if (bodyRef.current) gsap.set(bodyRef.current, { scale: 1 });
    if (breathRef.current) gsap.set(breathRef.current, { scale: 0.82 });
    setPhase("idle");
  };

  const startPause = () => {
    if (!consent || phase !== "idle") return;

    setPhase("blanket-ready");
    if (!blanketRef.current || !bodyRef.current || !breathRef.current) {
      setPhase("breathing");
      return;
    }

    if (reducedMotion) {
      gsap.set([blanketRef.current, bodyRef.current, breathRef.current], { opacity: 1, y: 0, scale: 1 });
      setPhase("breathing");
      return;
    }

    const animatedTargets = [bodyRef.current, breathRef.current];
    timelineRef.current?.kill();
    timelineRef.current = gsap.timeline({
      defaults: { ease: "sine.inOut" },
      onComplete: () => setPhase("breathing-complete"),
    });
    timelineRef.current
      .to(blanketRef.current, { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "power2.out" })
      .call(() => setPhase("inhaling"))
      .to(animatedTargets, { scale: 1.12, duration: 4 }, ">")
      .call(() => setPhase("exhaling"))
      .to(animatedTargets, { scale: 1, duration: 6 })
      .call(() => setPhase("inhaling"))
      .to(animatedTargets, { scale: 1.12, duration: 4 })
      .call(() => setPhase("exhaling"))
      .to(animatedTargets, { scale: 1, duration: 6 });
  };

  const completeReducedMotionPause = () => {
    if (phase !== "breathing") return;
    setPhase("breathing-complete");
  };

  const revealCoupon = () => {
    if (!canRevealM02Coupon(phase) || phase === "coupon-revealed") return;
    setPhase("coupon-revealed");
    if (!couponRef.current || reducedMotion) {
      if (couponRef.current) gsap.set(couponRef.current, { opacity: 1, y: 0, rotation: 0 });
      return;
    }
    gsap.fromTo(
      couponRef.current,
      { opacity: 0, y: 18, rotation: -2 },
      { opacity: 1, y: 0, rotation: 0, duration: 0.75, ease: "back.out(1.4)" },
    );
  };

  const isBreathing = phase === "blanket-ready" || phase === "inhaling" || phase === "exhaling";
  const action = () => {
    if (isBreathing) return { label: "Detener pausa", run: () => changeConsent(false) };
    if (phase === "breathing") return { label: "Marcar pausa como hecha", run: completeReducedMotionPause };
    if (phase === "breathing-complete") return { label: "Revelar cupón de descanso", run: revealCoupon };
    return { label: couponRevealed ? "Cupón revelado" : "Empezar pausa", run: startPause };
  };
  const { label, run } = action();

  return (
    <section className={styles.root} aria-labelledby="m02-title" data-phase={phase}>
      <div className={styles.stage} ref={sceneRef}>
        <header className={styles.stageHeader}>
          <div>
            <p className={styles.eyebrow}>M02 · Cuidado</p>
            <h2 className={styles.title} id="m02-title">Modo avión para <em>tus hombros.</em></h2>
          </div>
          <span className={styles.stateBadge}>{m02PhaseLabels[phase]}</span>
        </header>

        <div className={styles.stageBody}>
          <div className={styles.scene}>
            <Nubi bodyRef={bodyRef} blanketRef={blanketRef} breathRef={breathRef} />
            <p className={styles.sceneCaption}>Nubi baja el volumen del día contigo.</p>
          </div>

          <div className={styles.guide}>
            <p className={styles.guideIntro}>Una pausa pequeña también cuenta. Sigue a Nubi durante dos respiraciones, sin forzar el ritmo. Si te incomoda, desmarca la casilla para parar.</p>
            <ol className={styles.breathSteps} aria-label="Guía textual de respiración">
              <li className={styles.breathStep}><strong>Inhala</strong><span>4 s</span></li>
              <li className={styles.breathStep}><strong>Exhala</strong><span>6 s</span></li>
            </ol>
            <label className={styles.consent}>
              <input type="checkbox" checked={consent} onChange={(event) => changeConsent(event.target.checked)} />
              <span>Quiero hacer esta pausa y entiendo que puedo detenerla, cambiar de postura o no usar el cupón en cualquier momento.</span>
            </label>
            <p className={styles.status} role="status" aria-live="polite">{m02PhaseLabels[phase]}</p>
            <p className={styles.fallbackText}>{reducedMotion ? "Sigue la guía a tu ritmo y marca la pausa como hecha cuando termines." : "Puedes seguir los tiempos de la guía sin mirar la animación."}</p>
            <div className={styles.actions}>
              <button
                className={phase === "idle" ? styles.button : `${styles.button} ${styles.buttonSecondary}`}
                type="button"
                onClick={run}
                disabled={!consent || couponRevealed}
              >
                {label}
              </button>
            </div>
          </div>
        </div>

        <article ref={couponRef} className={`${styles.coupon} ${couponRevealed ? styles.couponRevealed : ""}`} aria-hidden={!couponRevealed}>
          <span className={styles.couponLabel}>Cupón de descanso · M02</span>
          <h3 className={styles.couponTitle}>20 minutos sin explicaciones.</h3>
          <p className={styles.couponCopy}>Una pausa elegida por quien la recibe: manta, silencio, respiración o simplemente no hacer nada.</p>
          <p className={styles.couponNote}>Redención local simulada. Coordinen la fecha y la forma de la pausa entre ustedes.</p>
        </article>
      </div>

      <section className={styles.planner} aria-labelledby="m02-planner-title">
        <header className={styles.plannerHeader}>
          <div>
            <p className={styles.eyebrow}>Tu plan de descanso</p>
            <h3 className={styles.plannerTitle} id="m02-planner-title">Que descansar sea fácil.</h3>
          </div>
          <span className={styles.duration}>{planner.duration}</span>
        </header>
        <div className={styles.plannerGrid}>
          <PlannerList title="Ingredientes" items={planner.ingredients} />
          <PlannerList title="Materiales" items={planner.materials} />
          <PlannerList title="Preparación" items={planner.preparation} />
          <PlannerList title="Alternativas" items={[planner.freeAlternative, planner.economicAlternative]} />
        </div>
        <div className={styles.plannerDetails}>
          <p><strong>En casa</strong>{planner.atHome}</p>
          <p><strong>Al aire libre</strong>{planner.outdoors}</p>
          <p><strong>A distancia</strong>{planner.remote}</p>
          <p><strong>Seguridad</strong>{planner.safety}</p>
          <p><strong>Consentimiento</strong>{planner.consent}</p>
        </div>
        <p className={styles.simulatedNote}><strong>Simulación local.</strong> Elijan juntos cuándo descansar. Esta tarjeta no envía mensajes ni hace reservas.</p>
      </section>
    </section>
  );
}

export default M02Experience;
