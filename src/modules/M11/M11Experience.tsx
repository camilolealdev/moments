"use client";

import { gsap } from "gsap";
import React, { useEffect, useId, useRef, useState } from "react";
import {
  drawM11Token,
  getM11SemanticState,
  getM11Token,
  M11_MODE_COPY,
  M11_PLAYER_OPTIONS,
  M11_ROUND_OPTIONS,
  m11Manifest,
  rollM11Dice,
  type M11DiceValue,
  type M11MaterialMode,
  type M11PlannerMode,
  type M11PlayerCount,
  type M11RoundCount,
  type M11TokenId,
} from "./manifest";
import styles from "./M11Experience.module.css";

function classNames(...names: Array<string | false | null | undefined>) {
  return names.filter(Boolean).join(" ");
}

const DIE_PIPS: Record<M11DiceValue, readonly [number, number][]> = {
  1: [[50, 50]],
  2: [[30, 30], [70, 70]],
  3: [[30, 30], [50, 50], [70, 70]],
  4: [[30, 30], [70, 30], [30, 70], [70, 70]],
  5: [[30, 30], [70, 30], [50, 50], [30, 70], [70, 70]],
  6: [[30, 25], [70, 25], [30, 50], [70, 50], [30, 75], [70, 75]],
};

function DiceGlyph({ value }: { value: M11DiceValue | null }) {
  const pips = value ? DIE_PIPS[value] : [];

  return (
    <div className={styles.die} aria-label={value ? `Dado: ${value}` : "Dado listo para lanzar"} role="img">
      <span className={styles.dieFace}>
        {pips.length ? pips.map(([x, y], index) => <i key={`${x}-${y}-${index}`} style={{ left: `${x}%`, top: `${y}%` }} />) : <span className={styles.dieQuestion}>?</span>}
      </span>
    </div>
  );
}

function MomoBoard({
  diceValue,
  tokenId,
  round,
  roundLimit,
  materialMode,
  dieRef,
  tokenRef,
}: {
  diceValue: M11DiceValue | null;
  tokenId: M11TokenId | null;
  round: number;
  roundLimit: M11RoundCount;
  materialMode: M11MaterialMode;
  dieRef: React.RefObject<HTMLDivElement | null>;
  tokenRef: React.RefObject<HTMLDivElement | null>;
}) {
  const token = tokenId ? getM11Token(tokenId) : null;

  return (
    <div className={styles.board} role="group" aria-label="Tablero ilustrado de Amistad en juego">
      <div className={styles.boardHeader}>
        <span>Ronda {round} de {roundLimit}</span>
        <span>{materialMode === "free" ? "modo gratuito" : "modo fichas"}</span>
      </div>
      <div className={styles.boardArt}>
        <div className={styles.momoWrap} aria-hidden="true">
          <svg className={styles.momo} viewBox="0 0 200 190">
            <ellipse className={styles.momoShadow} cx="100" cy="177" rx="46" ry="8" />
            <path className={styles.momoBody} d="M62 101c2-27 17-44 38-44s36 17 38 44v57H62Z" />
            <path className={styles.momoScarf} d="M65 104c20 12 50 12 70 0l-4 17c-19 9-43 9-62 0Z" />
            <path className={styles.momoHead} d="M59 66c0-28 16-48 41-48s41 20 41 48c0 26-16 44-41 44S59 92 59 66Z" />
            <ellipse className={styles.momoEye} cx="86" cy="65" rx="4" ry="7" />
            <ellipse className={styles.momoEye} cx="114" cy="65" rx="4" ry="7" />
            <path className={styles.momoSmile} d="M90 80c6 6 14 6 20 0" />
            <circle className={styles.momoCheek} cx="70" cy="80" r="5" />
            <circle className={styles.momoCheek} cx="130" cy="80" r="5" />
            <path className={styles.momoArm} d="M66 118c-18 7-22 19-31 30m99-30c18 7 22 19 31 30" />
            <circle className={styles.momoHand} cx="34" cy="151" r="4" />
            <circle className={styles.momoHand} cx="166" cy="151" r="4" />
          </svg>
          <span className={styles.momoCaption}>Momo juega a su ritmo</span>
        </div>
        <div className={styles.gamePieces}>
          <div className={styles.pieceSlot} ref={dieRef}>
            <DiceGlyph value={diceValue} />
            <span className={styles.pieceLabel}>{diceValue ? `${diceValue} ${diceValue === 1 ? "casilla" : "casillas"}` : "dado"}</span>
          </div>
          <div className={styles.pathLine} aria-hidden="true">{Array.from({ length: 6 }, (_, index) => <span key={index} data-filled={index < (diceValue ?? 0)} />)}</div>
          <div className={styles.pieceSlot} ref={tokenRef}>
            <div className={classNames(styles.token, token && styles[`token_${token.id}`])} aria-label={token ? `Ficha: ${token.label}` : "Ficha pendiente"} role="img">
              {token ? token.shortLabel : "ficha"}
            </div>
            <span className={styles.pieceLabel}>{token ? token.shortLabel : "saca una"}</span>
          </div>
        </div>
      </div>
      <div className={styles.boardRule}>Avanza las casillas que diga el dado. La ficha abre la conversación.</div>
    </div>
  );
}

export function M11Experience() {
  const titleId = useId();
  const sceneRef = useRef<HTMLDivElement>(null);
  const dieRef = useRef<HTMLDivElement>(null);
  const tokenRef = useRef<HTMLDivElement>(null);
  const [playerCount, setPlayerCount] = useState<M11PlayerCount>(2);
  const [roundLimit, setRoundLimit] = useState<M11RoundCount>(3);
  const [materialMode, setMaterialMode] = useState<M11MaterialMode>("physical");
  const [plannerMode, setPlannerMode] = useState<M11PlannerMode>("home");
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(1);
  const [diceValue, setDiceValue] = useState<M11DiceValue | null>(null);
  const [tokenId, setTokenId] = useState<M11TokenId | null>(null);
  const [consent, setConsent] = useState(false);
  const [lastRoundPassed, setLastRoundPassed] = useState(false);
  const [roundConfirmed, setRoundConfirmed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [announcement, setAnnouncement] = useState("Configura la partida para empezar.");
  const currentToken = tokenId ? getM11Token(tokenId) : null;
  const completed = started && (roundConfirmed || lastRoundPassed) && round >= roundLimit;
  const semanticState = getM11SemanticState({
    started,
    diceValue,
    tokenSelected: Boolean(tokenId),
    consent,
    roundConfirmed,
    completed,
    paused,
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReducedMotion(mediaQuery.matches);
    updateMotionPreference();
    mediaQuery.addEventListener?.("change", updateMotionPreference);
    return () => mediaQuery.removeEventListener?.("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    if (reducedMotion || !diceValue || !dieRef.current) return;
    const context = gsap.context(() => {
      gsap.fromTo(dieRef.current, { rotate: -8, scale: 0.84 }, { rotate: 8, scale: 1, duration: 0.38, ease: "back.out(1.8)", yoyo: true, repeat: 1 });
    }, sceneRef);
    return () => context.revert();
  }, [diceValue, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || !tokenId || !tokenRef.current) return;
    const context = gsap.context(() => {
      gsap.fromTo(tokenRef.current, { rotate: -10, y: 10, scale: 0.8 }, { rotate: 0, y: 0, scale: 1, duration: 0.42, ease: "back.out(1.7)" });
    }, sceneRef);
    return () => context.revert();
  }, [tokenId, reducedMotion]);

  function startGame() {
    setStarted(true);
    setRound(1);
    setDiceValue(null);
    setTokenId(null);
    setConsent(false);
    setRoundConfirmed(false);
    setPaused(false);
    setAnnouncement(`Partida configurada para ${playerCount} personas y ${roundLimit} rondas. Lanza el dado cuando estén listas.`);
  }

  function resetGame() {
    setStarted(false);
    setLastRoundPassed(false);
    setRound(1);
    setDiceValue(null);
    setTokenId(null);
    setConsent(false);
    setRoundConfirmed(false);
    setPaused(false);
    setAnnouncement("Configura la partida para empezar.");
  }

  function rollDice() {
    if (!started || paused || diceValue !== null || roundConfirmed || completed) return;
    const nextValue = rollM11Dice();
    setDiceValue(nextValue);
    setAnnouncement(`El dado muestra ${nextValue}. Saquen una ficha o pasen la ronda.`);
  }

  function drawToken() {
    if (!started || paused || diceValue === null || roundConfirmed || completed) return;
    const nextTokenId = drawM11Token(Math.random, tokenId ?? undefined);
    const nextToken = getM11Token(nextTokenId);
    setTokenId(nextTokenId);
    setConsent(false);
    setAnnouncement(`${nextToken.label}. ${nextToken.prompt} Cualquiera puede pasar o cambiar la ficha.`);
  }

  function confirmRound() {
    if (!currentToken || !consent || paused || roundConfirmed) return;
    setRoundConfirmed(true);
    setAnnouncement(round >= roundLimit ? "Partida completa. Gracias por jugar al ritmo del grupo." : `Ronda ${round} lista. Cuando quieran, avancen a la siguiente.`);
  }

  function nextRound() {
    if (paused || completed) return;
    if (round === roundLimit) {
      setLastRoundPassed(true);
      setConsent(false);
      setTokenId(null);
      setAnnouncement("Pasaron la última ronda. Gracias por jugar.");
      return;
    }
    setRound((currentRound) => currentRound + 1);
    setDiceValue(null);
    setTokenId(null);
    setConsent(false);
    setRoundConfirmed(false);
    setAnnouncement(`Ronda ${round + 1}. Lanza el dado cuando el grupo esté listo.`);
  }

  function togglePause() {
    if (!paused && !roundConfirmed) setConsent(false);
    setPaused(!paused);
    setAnnouncement(paused ? "Partida reanudada. Avancen cuando estén de acuerdo." : "Partida en pausa. Nadie tiene que responder.");
  }

  return (
    <section className={styles.root} data-reduced-motion={reducedMotion} aria-labelledby={`${titleId}-title`}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>M11 · Juego · Demo local</p>
        <h2 className={styles.title} id={`${titleId}-title`}>Amistad <em>en juego</em></h2>
        <p className={styles.lede}>{m11Manifest.copy.promise} Configuren una partida corta, dejen que el dado marque el paso y usen las fichas solo como invitaciones.</p>
        <p className={styles.statusNote} role="note">La partida se queda en esta pantalla. La tarjeta no reserva, compra, graba ni contacta a nadie.</p>
      </div>

      <div className={styles.workspace}>
        <div className={styles.scene} ref={sceneRef}>
          <div className={styles.sceneTopline}>
            <span>Tablero de Momo</span>
            <span className={styles.stateBadge} data-state={semanticState}>{completed ? "Fin de la partida" : paused ? "En pausa" : started ? "En juego" : "Por empezar"}</span>
          </div>
          <MomoBoard diceValue={diceValue} tokenId={tokenId} round={round} roundLimit={roundLimit} materialMode={materialMode} dieRef={dieRef} tokenRef={tokenRef} />
          <p className={styles.liveStatus} role="status" aria-live="polite">{announcement}</p>
          <p className={styles.fallback}>{paused ? "Elijan Reanudar cuando quieran seguir." : "Lean la ficha en voz alta o en silencio. Pueden pasar sin dar explicaciones."}</p>
        </div>

        <div className={styles.controls}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>Personas y rondas</p>
              <h3>Armen su partida</h3>
            </div>
            {started && <button className={styles.textButton} type="button" onClick={resetGame}>Nueva partida</button>}
          </div>
          <p className={styles.helper}>Acuerden el orden de los turnos. Pueden cambiar de ficha, pasar o terminar en cualquier momento.</p>

          <div className={styles.configGrid}>
            <label className={styles.selectLabel}>
              <span>Personas</span>
              <select value={playerCount} onChange={(event) => setPlayerCount(M11_PLAYER_OPTIONS.find(({ value }) => value === Number(event.target.value))?.value ?? playerCount)} disabled={started}>
                {M11_PLAYER_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            <label className={styles.selectLabel}>
              <span>Rondas</span>
              <select value={roundLimit} onChange={(event) => setRoundLimit(M11_ROUND_OPTIONS.find(({ value }) => value === Number(event.target.value))?.value ?? roundLimit)} disabled={started}>
                {M11_ROUND_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
          </div>

          <fieldset className={styles.modeFieldset}>
            <legend>Materiales</legend>
            <div className={styles.modePicker} role="group" aria-label="Modo de materiales">
              <button className={classNames(styles.modeButton, materialMode === "physical" && styles.modeButtonActive)} type="button" aria-pressed={materialMode === "physical"} onClick={() => setMaterialMode("physical")} disabled={started}>Fichas a mano</button>
              <button className={classNames(styles.modeButton, materialMode === "free" && styles.modeButtonActive)} type="button" aria-pressed={materialMode === "free"} onClick={() => setMaterialMode("free")} disabled={started}>Versión gratuita</button>
            </div>
          </fieldset>

          {!started ? (
            <button className={styles.primaryButton} type="button" onClick={startGame}>Configurar partida</button>
          ) : !completed && (
            <div className={styles.roundControls} role="group" aria-label="Controles de la ronda">
              <div className={styles.actionRow}>
                <button className={styles.primaryButton} type="button" onClick={rollDice} disabled={paused || diceValue !== null || roundConfirmed}>Lanzar dado</button>
                <button className={styles.secondaryButton} type="button" onClick={drawToken} disabled={paused || diceValue === null || tokenId !== null || roundConfirmed}>Sacar ficha</button>
              </div>
              <div className={styles.actionRow}>
                <button className={styles.secondaryButton} type="button" onClick={togglePause}>{paused ? "Reanudar" : "Pausar"}</button>
                <button className={styles.textButton} type="button" onClick={drawToken} disabled={!tokenId || roundConfirmed || paused}>Cambiar ficha</button>
              </div>
              {!roundConfirmed && <button className={styles.textButton} type="button" onClick={nextRound} disabled={paused}>Pasar ronda</button>}
            </div>
          )}

          {currentToken && (
            <div className={styles.promptCard}>
              <div className={styles.promptTopline}><span className={styles.promptTag}>{currentToken.shortLabel}</span><span>Ficha sacada</span></div>
              <p className={styles.prompt}>{currentToken.prompt}</p>
              <p className={styles.passOption}><strong>Alternativa:</strong> {currentToken.passOption}</p>
              <label className={styles.consent}>
                <input type="checkbox" checked={consent} onChange={(event) => { setConsent(event.target.checked); setRoundConfirmed(false); }} disabled={paused || roundConfirmed} />
                <span>Queremos jugar esta ronda. Podemos cambiar la ficha, pasar o detenernos sin presión.</span>
              </label>
              <button className={styles.primaryButton} type="button" onClick={confirmRound} disabled={!consent || paused || roundConfirmed}>{roundConfirmed ? "Ronda confirmada" : "Confirmar ronda con consentimiento"}</button>
            </div>
          )}

          {roundConfirmed && round < roundLimit && <button className={styles.nextButton} type="button" onClick={nextRound} disabled={paused}>Siguiente ronda · {round + 1}</button>}
          {completed && <p className={styles.completeNote} role="status">La partida terminó en esta tarjeta. Pueden celebrar el rato compartido sin marcador ni obligación de repetirlo.</p>}
        </div>
      </div>

      <div className={styles.planner}>
        <div className={styles.plannerHeading}>
          <div>
            <p className={styles.eyebrow}>Antes de jugar</p>
            <h3>Que jugar juntos sea fácil de proponer.</h3>
          </div>
          <span className={styles.duration}>{m11Manifest.planner.duration}</span>
        </div>

        <div className={styles.plannerModePicker} role="group" aria-label="Modalidad del momentito">
          {(Object.keys(M11_MODE_COPY) as M11PlannerMode[]).map((option) => <button className={classNames(styles.modeButton, plannerMode === option && styles.modeButtonActive)} key={option} type="button" aria-pressed={plannerMode === option} onClick={() => setPlannerMode(option)}>{M11_MODE_COPY[option].label}</button>)}
        </div>
        <p className={styles.modePanel} role="status">{M11_MODE_COPY[plannerMode].description}</p>

        <div className={styles.plannerGrid}>
          <section className={styles.plannerCard} aria-labelledby={`${titleId}-ingredients`}><h4 id={`${titleId}-ingredients`}>Ingredientes</h4><ul>{m11Manifest.planner.ingredients.map((item) => <li key={item}>{item}</li>)}</ul></section>
          <section className={styles.plannerCard} aria-labelledby={`${titleId}-materials`}><h4 id={`${titleId}-materials`}>Materiales</h4><ul>{m11Manifest.planner.materials.map((item) => <li key={item}>{item}</li>)}</ul></section>
          <section className={styles.plannerCard} aria-labelledby={`${titleId}-preparation`}><h4 id={`${titleId}-preparation`}>Preparación</h4><ol>{m11Manifest.planner.preparation.map((item) => <li key={item}>{item}</li>)}</ol></section>
          <section className={styles.plannerCard} aria-labelledby={`${titleId}-alternatives`}><h4 id={`${titleId}-alternatives`}>Alternativas</h4><p><strong>Gratis:</strong> {m11Manifest.planner.freeAlternative}</p><p><strong>Económica:</strong> {m11Manifest.planner.economicAlternative}</p></section>
          <section className={styles.plannerCard} aria-labelledby={`${titleId}-contexts`}><h4 id={`${titleId}-contexts`}>Modalidades</h4><p><strong>Casa:</strong> {m11Manifest.planner.atHome}</p><p><strong>Exterior:</strong> {m11Manifest.planner.outdoors}</p><p><strong>Remoto:</strong> {m11Manifest.planner.remote}</p></section>
          <section className={classNames(styles.plannerCard, styles.plannerCardSafety)} aria-labelledby={`${titleId}-care`}><h4 id={`${titleId}-care`}>Seguridad y consentimiento</h4><p>{m11Manifest.planner.safety}</p><p>{m11Manifest.planner.consent}</p></section>
        </div>
        <p className={styles.localOnly}>Esta tarjeta no confirma disponibilidad, no procesa pagos, no reserva espacios y no envía respuestas, nombres, ubicación ni dedicatorias a terceros.</p>
      </div>
    </section>
  );
}

export default M11Experience;
