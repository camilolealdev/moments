"use client";

import { useId, useState } from "react";
import {
  canChooseIngredient,
  getM05SemanticState,
  getNextIngredient,
  M05_INGREDIENT_STEPS,
  M05_MODE_COPY,
  m05Manifest,
  type M05IngredientId,
  type M05PlannerMode,
} from "./manifest";
import styles from "./M05Experience.module.css";

type ProposalState = "idle" | "prepared";

function classNames(...names: Array<string | false | undefined>) {
  return names.filter(Boolean).join(" ");
}

export function M05Experience() {
  const [selectedIngredients, setSelectedIngredients] = useState<M05IngredientId[]>([]);
  const [mode, setMode] = useState<M05PlannerMode>("home");
  const [consent, setConsent] = useState(false);
  const [proposalState, setProposalState] = useState<ProposalState>("idle");
  const headingId = useId();
  const plannerId = useId();
  const modePanelId = useId();
  const nextIngredient = getNextIngredient(selectedIngredients);
  const semanticState = getM05SemanticState(selectedIngredients);
  const tableComplete = semanticState === "table-complete";

  const chooseIngredient = (ingredientId: M05IngredientId) => {
    if (!canChooseIngredient(selectedIngredients, ingredientId)) return;
    setSelectedIngredients((current) => [...current, ingredientId]);
    setProposalState("idle");
  };

  const resetTable = () => {
    setSelectedIngredients([]);
    setConsent(false);
    setProposalState("idle");
  };

  const prepareProposal = () => {
    if (!tableComplete || !consent) return;
    setProposalState("prepared");
  };

  return (
    <section
      className={styles.root}
      aria-labelledby={headingId}
      data-state={semanticState}
    >
      <div className={styles.intro}>
        <p className={styles.eyebrow}>M05 · Tiempo compartido</p>
        <h2 id={headingId}>{m05Manifest.title}</h2>
        <p className={styles.lede}>
          {m05Manifest.copy.promise} Arma una mesa pequeña en el orden que propone
          Momo y luego elige cómo compartirla.
        </p>
        <p className={styles.statusNote} role="note">
          Esta experiencia prepara una propuesta local. No reserva, compra ni confirma
          disponibilidad.
        </p>
      </div>

      <div className={styles.sceneAndSteps}>
        <div
          className={styles.scene}
          data-state={semanticState}
        >
          <div className={styles.sceneHeader}>
            <span className={styles.sceneKicker}>La mesa de la mañana</span>
            <span className={styles.sceneState}>
              {tableComplete ? "Mesa completa" : `${selectedIngredients.length}/4 elementos`}
            </span>
          </div>

          <div className={styles.tableIllustration}>
            <div className={styles.sun} aria-hidden="true" />
            <div className={styles.tableTop}>
              <div className={styles.placeSetting} aria-hidden="true">
                <span className={styles.plate} aria-hidden="true" />
                <span className={styles.cup} aria-hidden="true" />
              </div>
              <div className={styles.centerpiece} aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className={styles.placeSetting} aria-hidden="true">
                <span className={styles.plate} aria-hidden="true" />
                <span className={styles.cup} aria-hidden="true" />
              </div>
              <div className={styles.tableCloth} aria-hidden="true" />
              {M05_INGREDIENT_STEPS.map((step, index) => {
                const filled = selectedIngredients.includes(step.id);
                return (
                  <div
                    className={classNames(styles.tableElement, filled && styles.tableElementVisible)}
                    data-slot={step.id}
                    key={step.id}
                  >
                    <span aria-hidden="true">{filled ? step.shortLabel : "·"}</span>
                    <small>{filled ? step.item : `Paso ${index + 1}`}</small>
                  </div>
                );
              })}
            </div>
          </div>

          <p className={styles.liveStatus} role="status" aria-live="polite">
            {tableComplete
              ? "La mesa está lista: ahora elige una modalidad y acuerden el ritmo."
              : nextIngredient
                ? `Siguiente: ${M05_INGREDIENT_STEPS.find((step) => step.id === nextIngredient)?.label}.`
                : "La mesa está lista."}
          </p>
        </div>

        <div className={styles.stepsPanel}>
          <div className={styles.stepsHeading}>
            <div>
              <p className={styles.eyebrow}>Armen la mesa</p>
              <h3>Una cosa a la vez</h3>
            </div>
            <button className={styles.resetButton} type="button" onClick={resetTable}>
              Reiniciar mesa
            </button>
          </div>
          <p className={styles.helperText}>
            {m05Manifest.interaction} Los ingredientes son ejemplos flexibles: elige una opción
            disponible y segura para ustedes.
          </p>
          <ol className={styles.stepsList} aria-label="Pasos para armar la mesa">
            {M05_INGREDIENT_STEPS.map((step, index) => {
              const selected = selectedIngredients.includes(step.id);
              const unlocked = step.id === nextIngredient;
              return (
                <li className={styles.stepItem} key={step.id} data-state={selected ? "done" : unlocked ? "active" : "locked"}>
                  <button
                    className={classNames(
                      styles.stepButton,
                      selected && styles.stepButtonDone,
                      unlocked && styles.stepButtonActive,
                    )}
                    type="button"
                    onClick={() => chooseIngredient(step.id)}
                    disabled={selected || !unlocked}
                    aria-describedby={`${plannerId}-step-${index}`}
                    aria-pressed={selected}
                  >
                    <span className={styles.stepNumber}>{selected ? "✓" : index + 1}</span>
                    <span>
                      <strong>{step.label}</strong>
                      <small>{selected ? "En la mesa" : unlocked ? "Añadir ahora" : "Se desbloquea después"}</small>
                    </span>
                  </button>
                  <span className={styles.srOnly} id={`${plannerId}-step-${index}`}>
                    {step.instruction}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className={styles.planner} id={plannerId}>
        <div className={styles.plannerHeading}>
          <div>
            <p className={styles.eyebrow}>Tu desayuno</p>
            <h3>Que el plan sea fácil de cuidar</h3>
          </div>
          <span className={styles.duration}>{m05Manifest.planner.duration}</span>
        </div>

        <div className={styles.modePicker} role="group" aria-label="Modalidad del desayuno">
          {(Object.keys(M05_MODE_COPY) as M05PlannerMode[]).map((option) => {
            return (
              <button
                className={classNames(styles.modeButton, mode === option && styles.modeButtonActive)}
                key={option}
                type="button"
                aria-pressed={mode === option}
                aria-controls={modePanelId}
                onClick={() => {
                  if (mode === option) return;
                  setMode(option);
                  setConsent(false);
                  setProposalState("idle");
                }}
              >
                {M05_MODE_COPY[option].label}
              </button>
            );
          })}
        </div>
        <div
          className={styles.modePanel}
          id={modePanelId}
          role="status"
        >
          <strong>{M05_MODE_COPY[mode].label}</strong>
          <p>{M05_MODE_COPY[mode].description}</p>
        </div>

        <div className={styles.plannerGrid}>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-ingredients`}>
            <h4 id={`${plannerId}-ingredients`}>Ingredientes</h4>
            <ul>{m05Manifest.planner.ingredients.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-materials`}>
            <h4 id={`${plannerId}-materials`}>Materiales</h4>
            <ul>{m05Manifest.planner.materials.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-preparation`}>
            <h4 id={`${plannerId}-preparation`}>Preparación</h4>
            <ol>{m05Manifest.planner.preparation.map((item) => <li key={item}>{item}</li>)}</ol>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-alternatives`}>
            <h4 id={`${plannerId}-alternatives`}>Alternativas</h4>
            <p><strong>Gratis:</strong> {m05Manifest.planner.freeAlternative}</p>
            <p><strong>Económica:</strong> {m05Manifest.planner.economicAlternative}</p>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-contexts`}>
            <h4 id={`${plannerId}-contexts`}>Dónde compartirlo</h4>
            <p><strong>Casa:</strong> {m05Manifest.planner.atHome}</p>
            <p><strong>Exterior:</strong> {m05Manifest.planner.outdoors}</p>
            <p><strong>A distancia:</strong> {m05Manifest.planner.remote}</p>
          </section>
          <section className={classNames(styles.plannerCard, styles.plannerCardSafety)} aria-labelledby={`${plannerId}-care`}>
            <h4 id={`${plannerId}-care`}>Seguridad y consentimiento</h4>
            <p>{m05Manifest.planner.safety}</p>
            <p>{m05Manifest.planner.consent}</p>
          </section>
        </div>

        <label className={styles.consent}>
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => {
              setConsent(event.target.checked);
              setProposalState("idle");
            }}
          />
          <span>Quiero proponer este desayuno. Podemos cambiarlo o decir que no.</span>
        </label>
        <button
          className={styles.proposalButton}
          type="button"
          onClick={prepareProposal}
          disabled={!tableComplete || !consent || proposalState === "prepared"}
        >
          {proposalState === "prepared" ? "Propuesta preparada" : "Preparar propuesta"}
        </button>
        <p className={styles.proposalStatus} role="status" aria-live="polite">
          {proposalState === "prepared"
            ? `Desayuno ${M05_MODE_COPY[mode].label.toLowerCase()} listo para proponer. No se enviaron mensajes ni se hicieron reservas o compras.`
            : tableComplete
              ? consent ? "Ya puedes preparar la propuesta." : "Marca la casilla si quieres proponer este desayuno."
              : "Completa la mesa para continuar."}
        </p>
      </div>
    </section>
  );
}

export default M05Experience;
