"use client";

import { gsap } from "gsap";
import { useEffect, useId, useRef, useState } from "react";

import {
  m03Manifest,
  m03RouteModes,
  m03RouteStops,
  type M03RouteMode,
} from "./manifest";
import styles from "./M03Experience.module.css";

const ROUTE_PATH = "M 112 278 C 180 128 286 304 354 186 S 486 70 542 164";

export function M03Experience() {
  const headingId = useId().replaceAll(":", "");
  const routeTitleId = `${headingId}-route-title`;
  const routeDescriptionId = `${headingId}-route-description`;
  const routePathRef = useRef<SVGPathElement>(null);
  const routeProgressRef = useRef<SVGPathElement>(null);
  const pipoRef = useRef<SVGGElement>(null);
  const [activeStopIndex, setActiveStopIndex] = useState(0);
  const [routeMode, setRouteMode] = useState<M03RouteMode>("memory");

  const activeStop = m03RouteStops[activeStopIndex];
  const activeMode = m03RouteModes.find((mode) => mode.id === routeMode) ?? m03RouteModes[1];
  const isComplete = activeStopIndex === m03RouteStops.length - 1;

  useEffect(() => {
    const path = routePathRef.current;
    const progress = routeProgressRef.current;
    const pipo = pipoRef.current;
    if (!path || !progress || !pipo) return;

    const routeLength = typeof path.getTotalLength === "function" ? path.getTotalLength() : 1000;
    gsap.set(progress, { strokeDasharray: routeLength, strokeDashoffset: routeLength });
    gsap.set(pipo, {
      attr: {
        transform: `translate(${m03RouteStops[0].position.x} ${m03RouteStops[0].position.y})`,
      },
    });
  }, []);

  useEffect(() => {
    const progress = routeProgressRef.current;
    const pipo = pipoRef.current;
    const path = routePathRef.current;
    const stop = m03RouteStops[activeStopIndex];
    if (!progress || !pipo || !path || !stop) return;

    const routeLength = typeof path.getTotalLength === "function" ? path.getTotalLength() : 1000;
    const progressLength = routeLength * (activeStopIndex / (m03RouteStops.length - 1));
    const destination = `translate(${stop.position.x} ${stop.position.y})`;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      gsap.set(pipo, { attr: { transform: destination } });
      gsap.set(progress, { strokeDashoffset: routeLength - progressLength });
      return;
    }

    const timeline = gsap.timeline({ defaults: { ease: "power2.out" } });
    timeline
      .to(pipo, { attr: { transform: destination }, duration: 0.85 }, 0)
      .to(progress, { strokeDashoffset: routeLength - progressLength, duration: 0.85 }, 0);

    return () => {
      timeline.kill();
    };
  }, [activeStopIndex]);

  const selectStop = (index: number) => {
    setActiveStopIndex(Math.min(Math.max(index, 0), m03RouteStops.length - 1));
  };

  const advanceRoute = () => {
    setActiveStopIndex(isComplete ? 0 : activeStopIndex + 1);
  };

  return (
    <section className={styles.module} aria-labelledby={headingId}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>M03 · Afuera · estado: planificado</p>
        <h2 id={headingId}>
          Una vuelta a la <em>manzana.</em>
        </h2>
        <p className={styles.lede}>{m03Manifest.copy.promise} Pipo dibuja el paseo sin pedir coordenadas.</p>
      </header>

      <div className={styles.layout}>
        <div className={styles.sceneCard}>
          <div className={styles.sceneHeader}>
            <div>
              <p className={styles.eyebrow}>Ruta ilustrada</p>
              <h3>Un paso, un detalle, un regreso</h3>
            </div>
            <span className={styles.status}>M03 · planned</span>
          </div>

          <figure className={styles.routeFigure}>
            <svg
              className={styles.routeSvg}
              viewBox="0 0 640 360"
              role="img"
              aria-labelledby={`${routeTitleId} ${routeDescriptionId}`}
            >
              <title id={routeTitleId}>Ruta de Pipo con tres hitos</title>
              <desc id={routeDescriptionId}>
                Una línea verde conecta la salida, una pausa curiosa y el regreso elegido. Pipo se mueve hasta el hito activo.
              </desc>
              <path className={styles.routePath} d={ROUTE_PATH} />
              <path ref={routePathRef} className={styles.routeProgress} d={ROUTE_PATH} />

              {m03RouteStops.map((stop, index) => (
                <g key={stop.id} aria-hidden="true">
                  <circle
                    className={`${styles.routeHito} ${index === activeStopIndex ? styles["routeHito--active"] : ""}`}
                    cx={stop.position.x}
                    cy={stop.position.y}
                    r="18"
                  />
                  <text className={styles.hitoNumber} x={stop.position.x} y={stop.position.y + 5}>
                    {index + 1}
                  </text>
                </g>
              ))}

              <g ref={pipoRef} className={styles.pipo} transform={`translate(${m03RouteStops[0].position.x} ${m03RouteStops[0].position.y})`} aria-hidden="true">
                <ellipse cx="0" cy="21" rx="28" ry="6" fill="#253d3320" />
                <path className={styles.pipoBody} d="M-18 2c-5-20 3-36 18-36s23 16 18 36c-3 15-9 23-18 23S-15 17-18 2Z" />
                <path className={styles.pipoScarf} d="M-18-2h36l-3 10h-30Z" />
                <path className={styles.pipoScarf} d="M8 5l15 18-8 4L2 8Z" />
                <circle className={styles.pipoFace} cx="-7" cy="-17" r="3" />
                <circle className={styles.pipoFace} cx="7" cy="-17" r="3" />
                <path d="M-5-8q5 5 10 0" fill="none" stroke="#253d33" strokeLinecap="round" strokeWidth="3" />
                <path d="M-13-32l13-13 13 13" fill="none" stroke="#253d33" strokeLinecap="round" strokeWidth="4" />
              </g>
            </svg>
            <figcaption className={styles.routeFallback} aria-live="polite">
              <strong>{activeStop.label}:</strong> {activeStop.description} <span>Clave: {activeStop.cue}.</span>
            </figcaption>
          </figure>

          <div className={styles.progress} aria-label="Progreso de la ruta">
            <div className={styles.progressTrack} aria-hidden="true">
              <span className={styles.progressValue} style={{ width: `${((activeStopIndex + 1) / m03RouteStops.length) * 100}%` }} />
            </div>
            <p className={styles.progressText} role="status">
              Hito {activeStopIndex + 1} de {m03RouteStops.length}: {activeStop.shortLabel}
            </p>
          </div>

          <button className={styles.button} type="button" onClick={advanceRoute}>
            {isComplete ? "Volver a empezar la vuelta" : activeStopIndex === 0 ? "Comenzar la vuelta" : `Seguir a ${m03RouteStops[activeStopIndex + 1].shortLabel.toLowerCase()}`}
          </button>
        </div>

        <div className={styles.details}>
          <div>
            <p className={styles.eyebrow}>La promesa</p>
            <h3>Caminar sin convertirlo en una tarea</h3>
          </div>

          <fieldset className={styles.modeGroup}>
            <legend>Elige cómo hacer la ruta</legend>
            {m03RouteModes.map((mode) => (
              <button
                key={mode.id}
                className={styles.modeButton}
                type="button"
                aria-pressed={routeMode === mode.id}
                onClick={() => setRouteMode(mode.id)}
              >
                <span className={styles.modeLabel}>{mode.label}</span>
                <span className={styles.modeDescription}>{mode.description}</span>
              </button>
            ))}
          </fieldset>

          <p className={styles.locationNote}>
            <strong>Sin ubicación precisa:</strong> {activeMode.description} No se piden coordenadas, permisos de GPS ni una dirección exacta.
          </p>

          <ol className={styles.stops} aria-label="Hitos de la ruta">
            {m03RouteStops.map((stop, index) => (
              <li className={styles.stopItem} key={stop.id}>
                <button
                  className={styles.stopButton}
                  type="button"
                  aria-current={activeStopIndex === index ? "step" : undefined}
                  onClick={() => selectStop(index)}
                >
                  <span>
                    <span className={styles.stopLabel}>{stop.label}</span>
                    <span className={styles.stopDescription}>{stop.description}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <p className={styles.moduleNotice} role="note">
            Este es un prototipo de experiencia: no rastrea la caminata, no reserva lugares y aún no activa una redención real.
          </p>
        </div>

        <section className={styles.planner} aria-labelledby={`${headingId}-planner`}>
          <div className={styles.plannerIntro}>
            <div>
              <p className={styles.eyebrow}>Planner</p>
              <h3 id={`${headingId}-planner`}>Que salir sea fácil</h3>
            </div>
            <span className={styles.duration}>{m03Manifest.planner.duration}</span>
          </div>

          <div className={styles.plannerGrid}>
            <div className={styles.plannerSection}>
              <h4>Ingredientes</h4>
              <ul>{m03Manifest.planner.ingredients.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div className={styles.plannerSection}>
              <h4>Materiales</h4>
              <ul>{m03Manifest.planner.materials.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </div>

          <details className={styles.plannerDetails}>
            <summary>Ver preparación, alternativas, modalidades y cuidados</summary>
            <dl>
              <div><dt>Preparación</dt><dd>{m03Manifest.planner.preparation.join(" · ")}</dd></div>
              <div><dt>Alternativa gratis</dt><dd>{m03Manifest.planner.freeAlternative}</dd></div>
              <div><dt>Alternativa económica</dt><dd>{m03Manifest.planner.economicAlternative}</dd></div>
              <div><dt>En casa</dt><dd>{m03Manifest.planner.atHome}</dd></div>
              <div><dt>Al aire libre</dt><dd>{m03Manifest.planner.outdoors}</dd></div>
              <div><dt>A distancia</dt><dd>{m03Manifest.planner.remote}</dd></div>
              <div><dt>Seguridad</dt><dd>{m03Manifest.planner.safety}</dd></div>
              <div><dt>Consentimiento</dt><dd>{m03Manifest.planner.consent}</dd></div>
            </dl>
          </details>
        </section>
      </div>
    </section>
  );
}
