"use client";

import { useEffect, useId, useState } from "react";
import {
  M08_MODE_COPY,
  M08_RECIPE_OPTIONS,
  canAssembleM08Ingredient,
  getM08Recipe,
  getM08SemanticState,
  m08Manifest,
  type M08IngredientId,
  type M08PlannerMode,
  type M08RecipeId,
} from "./manifest";
import styles from "./M08Experience.module.css";

function classNames(...names: Array<string | false | undefined>) {
  return names.filter(Boolean).join(" ");
}

function MomoCooks({ assembled }: { assembled: boolean }) {
  return (
    <svg
      className={styles.momo}
      viewBox="0 0 240 210"
      role="img"
      aria-label={assembled ? "Momo celebra el plato ensamblado" : "Momo prepara un plato"}
    >
      <ellipse className={styles.momoShadow} cx="120" cy="190" rx="62" ry="10" />
      <path className={styles.momoBody} d="M77 107c2-31 22-50 43-50s41 19 43 50v56H77Z" />
      <path className={styles.momoApron} d="M91 119h58l9 43H82Z" />
      <path className={styles.momoHead} d="M75 75c0-31 18-52 45-52s45 21 45 52c0 29-18 48-45 48S75 104 75 75Z" />
      <path className={styles.momoScarf} d="M79 109c18 12 63 12 82 0l-4 19c-23 10-52 10-74 0Z" />
      <ellipse className={styles.momoEye} cx="103" cy="73" rx="5" ry="8" />
      <ellipse className={styles.momoEye} cx="137" cy="73" rx="5" ry="8" />
      <path className={styles.momoSmile} d="M108 91c7 7 17 7 24 0" />
      <circle className={styles.momoCheek} cx="88" cy="88" r="6" />
      <circle className={styles.momoCheek} cx="152" cy="88" r="6" />
      <path className={styles.momoArm} d="M80 126c-22 7-28 24-37 37" />
      <path className={styles.momoArm} d="M160 126c21 7 27 23 37 37" />
      <path className={styles.momoHand} d="m43 161-9 8m13-4-5 11m156-15 9 8m-13-4 5 11" />
      <path className={styles.spoon} d="M190 153c13-18 21-33 27-46" />
      <circle className={styles.spoonBowl} cx="219" cy="102" r="7" />
      {assembled && <path className={styles.celebration} d="m29 47 4 9 9 3-9 3-4 9-3-9-9-3 9-3Zm178 11 3 7 7 3-7 2-3 8-3-8-7-2 7-3Z" />}
    </svg>
  );
}

export function M08Experience() {
  const [recipeId, setRecipeId] = useState<M08RecipeId | null>(null);
  const [assembled, setAssembled] = useState<M08IngredientId[]>([]);
  const [mode, setMode] = useState<M08PlannerMode>("home");
  const [consent, setConsent] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [announcement, setAnnouncement] = useState("Escoge una receta para comenzar.");
  const plannerId = useId();
  const recipe = recipeId ? getM08Recipe(recipeId) : null;
  const isComplete = Boolean(recipe && assembled.length === recipe.ingredients.length);
  const semanticState = getM08SemanticState({
    recipeSelected: Boolean(recipe),
    assembledCount: assembled.length,
    ingredientCount: recipe?.ingredients.length ?? 0,
    consent,
    prepared,
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReducedMotion(mediaQuery.matches);
    updateMotionPreference();
    mediaQuery.addEventListener?.("change", updateMotionPreference);
    return () => mediaQuery.removeEventListener?.("change", updateMotionPreference);
  }, []);

  function chooseRecipe(nextRecipeId: M08RecipeId) {
    const nextRecipe = getM08Recipe(nextRecipeId);
    setRecipeId(nextRecipeId);
    setAssembled([]);
    setConsent(false);
    setPrepared(false);
    setAnnouncement(`${nextRecipe.label} seleccionada. Empieza por ${nextRecipe.ingredients[0].label.toLowerCase()}.`);
  }

  function assembleIngredient(ingredientId: M08IngredientId) {
    if (!recipe || !canAssembleM08Ingredient(recipe, assembled, ingredientId)) return;
    const nextAssembled = [...assembled, ingredientId];
    setAssembled(nextAssembled);
    const nextIngredient = recipe.ingredients[nextAssembled.length];
    setAnnouncement(
      nextIngredient
        ? `${recipe.ingredients[nextAssembled.length - 1].label} ensamblado. Ahora sigue ${nextIngredient.label.toLowerCase()}.`
        : "El plato está ensamblado. Revisa el planner y confirma si quieres preparar la propuesta.",
    );
  }

  function resetRecipe() {
    setRecipeId(null);
    setAssembled([]);
    setConsent(false);
    setPrepared(false);
    setAnnouncement("Escoge una receta para comenzar.");
  }

  function prepareProposal() {
    if (!recipe || !isComplete || !consent) return;
    setPrepared(true);
    setAnnouncement("Propuesta preparada solo en esta tarjeta; aún no se contactó ni reservó nada.");
  }

  return (
    <section className={styles.root} data-reduced-motion={reducedMotion} aria-labelledby={`${plannerId}-title`}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>M08 · Cuidado · módulo planificado</p>
        <h2 className={styles.title} id={`${plannerId}-title`}>Mi cocina, <em>tu plato favorito.</em></h2>
        <p className={styles.lede}>{m08Manifest.copy.promise} Escoge una receta sencilla y ármala con lo que de verdad tengan, sin promesas de inventario.</p>
        <p className={styles.statusNote} role="note">M08 está en estado <strong>planned</strong>: prepara una invitación local, no una compra ni una reserva.</p>
      </div>

      <div className={styles.workspace}>
        <div className={styles.scene} aria-label="Recetario visual de Momo">
          <div className={styles.sceneTopline}>
            <span>Recetario de Momo</span>
            <span className={styles.stateBadge} data-state={semanticState}>{semanticState}</span>
          </div>
          <div className={styles.illustration} aria-live="polite">
            <MomoCooks assembled={isComplete} />
            <div className={styles.plate} aria-label={recipe ? `Plato de ${recipe.label}` : "Plato vacío"}>
              {recipe ? (
                <>
                  <span className={styles.plateName}>{recipe.label}</span>
                  <span className={styles.assembledList}>
                    {assembled.length ? assembled.map((ingredientId) => recipe.ingredients.find((ingredient) => ingredient.id === ingredientId)?.label).join(" · ") : "Elige ingredientes"}
                  </span>
                </>
              ) : (
                <span className={styles.plateName}>Tu plato aparece aquí</span>
              )}
            </div>
          </div>
          <p className={styles.liveStatus} role="status" aria-live="polite">{announcement}</p>
          <p className={styles.fallback}><strong>Ruta accesible:</strong> selecciona una receta, activa cada ingrediente con los botones y lee el estado del plato. {reducedMotion ? "Las animaciones están reducidas." : "La animación es decorativa."}</p>
        </div>

        <div className={styles.controls}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>Interacción principal</p>
              <h3>Escoge y ensambla</h3>
            </div>
            <button className={styles.resetButton} type="button" onClick={resetRecipe}>Empezar de nuevo</button>
          </div>
          <p className={styles.helper}>La tarjeta muestra posibilidades, no disponibilidad: confirma en tu cocina qué ingrediente existe y qué sustitución les funciona.</p>

          <fieldset className={styles.recipeFieldset}>
            <legend>Recetas sencillas</legend>
            <div className={styles.recipeGrid}>
              {M08_RECIPE_OPTIONS.map((option) => (
                <button
                  className={classNames(styles.recipeButton, recipeId === option.id && styles.recipeButtonActive)}
                  key={option.id}
                  type="button"
                  aria-pressed={recipeId === option.id}
                  onClick={() => chooseRecipe(option.id)}
                >
                  <span className={styles.recipeLabel}>{option.label}</span>
                  <span className={styles.recipeDescription}>{option.description}</span>
                </button>
              ))}
            </div>
          </fieldset>

          {recipe && (
            <div className={styles.assembly} aria-labelledby={`${plannerId}-assembly-title`}>
              <div className={styles.assemblyHeading}>
                <h4 id={`${plannerId}-assembly-title`}>Arma {recipe.label.toLowerCase()}</h4>
                <span>{assembled.length}/{recipe.ingredients.length} pasos</span>
              </div>
              <ol className={styles.ingredientList} aria-label={`Ingredientes de ${recipe.label}`}>
                {recipe.ingredients.map((ingredient, index) => {
                  const selected = assembled.includes(ingredient.id);
                  const unlocked = index === assembled.length;
                  return (
                    <li className={styles.ingredientItem} data-state={selected ? "done" : unlocked ? "active" : "locked"} key={ingredient.id}>
                      <button
                        className={styles.ingredientButton}
                        type="button"
                        disabled={!unlocked}
                        aria-pressed={selected}
                        aria-label={`${ingredient.label}: ${selected ? "ensamblado" : unlocked ? "ensamblar ahora" : "bloqueado hasta completar el paso anterior"}`}
                        onClick={() => assembleIngredient(ingredient.id)}
                      >
                        <span className={styles.stepNumber}>{selected ? "✓" : index + 1}</span>
                        <span><strong>{ingredient.label}</strong><small>{ingredient.detail}</small></span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>
      </div>

      <div className={styles.planner} id={plannerId}>
        <div className={styles.plannerHeading}>
          <div>
            <p className={styles.eyebrow}>Planner completo</p>
            <h3>Que cocinar juntos sea fácil de proponer.</h3>
          </div>
          <span className={styles.duration}>{m08Manifest.planner.duration}</span>
        </div>

        <div className={styles.modePicker} role="group" aria-label="Modalidad del momentito">
          {(Object.keys(M08_MODE_COPY) as M08PlannerMode[]).map((option) => (
            <button
              className={classNames(styles.modeButton, mode === option && styles.modeButtonActive)}
              key={option}
              type="button"
              aria-pressed={mode === option}
              onClick={() => setMode(option)}
            >
              {M08_MODE_COPY[option].label}
            </button>
          ))}
        </div>
        <p className={styles.modePanel} role="status">{M08_MODE_COPY[mode].description}</p>

        <div className={styles.plannerGrid}>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-ingredients`}>
            <h4 id={`${plannerId}-ingredients`}>Ingredientes</h4>
            <ul>{m08Manifest.planner.ingredients.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-materials`}>
            <h4 id={`${plannerId}-materials`}>Materiales</h4>
            <ul>{m08Manifest.planner.materials.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-preparation`}>
            <h4 id={`${plannerId}-preparation`}>Preparación</h4>
            <ol>{(recipe?.preparation ?? m08Manifest.planner.preparation).map((item) => <li key={item}>{item}</li>)}</ol>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-alternatives`}>
            <h4 id={`${plannerId}-alternatives`}>Alternativas</h4>
            <p><strong>Gratis:</strong> {m08Manifest.planner.freeAlternative}</p>
            <p><strong>Económica:</strong> {m08Manifest.planner.economicAlternative}</p>
          </section>
          <section className={styles.plannerCard} aria-labelledby={`${plannerId}-contexts`}>
            <h4 id={`${plannerId}-contexts`}>Modalidades</h4>
            <p><strong>Casa:</strong> {m08Manifest.planner.atHome}</p>
            <p><strong>Exterior:</strong> {m08Manifest.planner.outdoors}</p>
            <p><strong>Remoto:</strong> {m08Manifest.planner.remote}</p>
          </section>
          <section className={classNames(styles.plannerCard, styles.plannerCardSafety)} aria-labelledby={`${plannerId}-care`}>
            <h4 id={`${plannerId}-care`}>Seguridad y consentimiento</h4>
            <p>{m08Manifest.planner.safety}</p>
            <p>{m08Manifest.planner.consent}</p>
          </section>
        </div>

        <label className={styles.consent}>
          <input type="checkbox" checked={consent} onChange={(event) => { setConsent(event.target.checked); setPrepared(false); }} />
          <span>Confirmo que esta es una invitación flexible y que ambas personas pueden cambiarla o decir que no.</span>
        </label>
        <button className={styles.proposalButton} type="button" onClick={prepareProposal} disabled={!recipe || !isComplete || !consent || prepared}>
          {prepared ? "Propuesta preparada en esta tarjeta" : "Preparar propuesta local"}
        </button>
        <p className={styles.proposalStatus} role="status" aria-live="polite">
          {prepared ? "Listo para conversar: no se enviaron datos, no se hizo una reserva y nadie fue contactado." : "Para preparar la propuesta elige una receta, ensambla sus pasos y confirma el consentimiento."}
        </p>
      </div>
    </section>
  );
}

export default M08Experience;
