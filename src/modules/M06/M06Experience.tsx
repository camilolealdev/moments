"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import styles from "./M06Experience.module.css";
import {
  getM06InteractionState,
  getM06ShareMessage,
  getM06Snack,
  m06Manifest,
  m06Options,
  type M06Selection,
} from "./manifest";

const initialSelection: M06Selection = {
  base: "tostada",
  combination: "banano-canela",
  finish: "avena",
};

type MigaProps = { shared: boolean };

function Miga({ shared }: MigaProps) {
  const bodyRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !bodyRef.current) return;

    const context = gsap.context(() => {
      gsap.to(bodyRef.current, {
        y: -4,
        duration: 2.8,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    }, bodyRef);

    return () => context.revert();
  }, []);

  return (
    <svg className={styles.miga} viewBox="0 0 240 190" role="img" aria-label={shared ? "Miga celebra una porción compartida" : "Miga propone una merienda"}>
      <title>{shared ? "Miga celebra una porción compartida" : "Miga propone una merienda"}</title>
      <path d="M18 162c42-17 167-17 204 0" fill="none" stroke="#3c2b2420" strokeLinecap="round" strokeWidth="8" />
      <g ref={bodyRef} className={styles.migaBody}>
        <path d="M69 136c-12-25-7-69 23-91 27-20 72-17 93 8 22 27 18 69-9 88-24 17-87 19-107-5Z" fill="#d99a4d" stroke="#3c2b24" strokeWidth="4" />
        <path d="M89 63c17-20 51-26 76-12-5 12-18 23-31 29-16 7-33 5-45-3Z" fill="#f0b45b" opacity=".8" />
        <ellipse cx="99" cy="96" rx="6" ry="9" className={styles.migaEye} />
        <ellipse cx="153" cy="96" rx="6" ry="9" className={styles.migaEye} />
        <path d="M113 118c8 8 18 8 26 0" className={styles.migaSmile} />
        <circle cx="83" cy="112" r="8" fill="#e9838c" opacity=".7" />
        <circle cx="169" cy="112" r="8" fill="#e9838c" opacity=".7" />
        <path d="M74 73 55 55M169 59l16-22" stroke="#3c2b24" strokeLinecap="round" strokeWidth="5" />
        <circle cx="51" cy="51" r="5" className={styles.spark} />
        <path d="m187 29 4 8 9 2-9 3-4 9-3-9-9-3 9-2Z" className={styles.spark} />
        <path d="M76 135c-9 10-19 12-29 5M165 137c10 9 20 10 29 2" fill="none" stroke="#3c2b24" strokeLinecap="round" strokeWidth="5" />
      </g>
    </svg>
  );
}

function SelectOption({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: readonly { id: string; label: string; detail: string }[];
  onChange: (value: string) => void;
}) {
  const selected = options.find((option) => option.id === value) ?? options[0];

  return (
    <label className={styles.label} htmlFor={id}>
      {label}
      <select className={styles.select} id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <span className={styles.optionHint}>{selected.detail}</span>
    </label>
  );
}

export function M06Experience() {
  const [selection, setSelection] = useState<M06Selection>(initialSelection);
  const [hasChangedSelection, setHasChangedSelection] = useState(false);
  const [consent, setConsent] = useState(false);
  const [shared, setShared] = useState(false);
  const snack = getM06Snack(selection);
  const interactionState = getM06InteractionState({ isCustomized: hasChangedSelection, consent, shared });

  function updateSelection<K extends keyof M06Selection>(key: K, value: M06Selection[K]) {
    setSelection((current) => ({ ...current, [key]: value }));
    setHasChangedSelection(true);
    setShared(false);
  }

  const sharePortion = () => {
    if (!consent) return;
    setShared(true);
  };

  return (
    <section className={styles.module} aria-label="M06 Un antojito sin motivo">
      <div className={styles.scene}>
        <div className={styles.sceneContent}>
          <Miga shared={shared} />
          <div className={styles.plateRow} aria-label={shared ? "Dos porciones separadas" : "Una porción de merienda"}>
            <div className={styles.plate}>{snack.sentence}</div>
            {shared && <div className={styles.plate}>Tu porción</div>}
          </div>
          <p className={styles.sceneLabel} aria-live="polite">
            {shared ? "Una parte queda para ti y otra para compartir." : "Miga deja la primera porción lista para que la ajustes."}
          </p>
          <p className={styles.fallback}>
            <strong>Descripción accesible:</strong> {snack.sentence} {shared ? "La porción está separada en dos." : "La porción todavía no se ha compartido."}
          </p>
        </div>
      </div>

      <div className={styles.content}>
        <div>
          <p className={styles.eyebrow}>M06 · Disfrute · 1 unidad</p>
          <h2 className={styles.title}>Un antojito <em>sin motivo.</em></h2>
        </div>
        <p className={styles.lede}>{m06Manifest.copy.promise} Miga propone algo pequeño, tú decides qué sí y qué no entra en la merienda.</p>
        <p className={styles.state} role="status">
          <strong>Estado: {interactionState}</strong> · {shared ? "La porción quedó compartida." : consent ? "Puedes compartir cuando estés listo." : "Revisa el consentimiento antes de compartir."}
        </p>

        <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
          <fieldset className={styles.fieldGroup}>
            <legend className={styles.legend}>Configura la propuesta</legend>
            <SelectOption id="m06-base" label="Base" value={selection.base} options={m06Options.bases} onChange={(value) => updateSelection("base", value as M06Selection["base"])} />
            <SelectOption id="m06-combination" label="Combinación" value={selection.combination} options={m06Options.combinations} onChange={(value) => updateSelection("combination", value as M06Selection["combination"])} />
            <SelectOption id="m06-finish" label="Toque opcional" value={selection.finish} options={m06Options.finishes} onChange={(value) => updateSelection("finish", value as M06Selection["finish"])} />
          </fieldset>

          <label className={styles.consent}>
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
            <span>Confirmo que puedo ofrecer esta merienda y que primero preguntaré si la otra persona quiere compartirla.</span>
          </label>

          <button className={styles.button} type="button" onClick={sharePortion} disabled={!consent || shared}>
            {shared ? "Porción compartida ✓" : "Compartir una porción"}
          </button>
          {shared && <p className={styles.shareMessage} role="status">{getM06ShareMessage(snack.sentence)}</p>}
        </form>
      </div>

      <div className={styles.planner} aria-labelledby="m06-planner-title">
        <div className={styles.plannerHeader}>
          <div>
            <p className={styles.eyebrow}>Planner completo</p>
            <h3 className={styles.plannerTitle} id="m06-planner-title">Que sea fácil decir: “¿te provoca?”</h3>
          </div>
          <span className={styles.duration}>{m06Manifest.planner.duration}</span>
        </div>

        <div className={styles.plannerGrid}>
          <div className={styles.plannerBlock}><h4>Ingredientes</h4><ul>{m06Manifest.planner.ingredients.map((item) => <li key={item}>{item}</li>)}</ul></div>
          <div className={styles.plannerBlock}><h4>Materiales</h4><ul>{m06Manifest.planner.materials.map((item) => <li key={item}>{item}</li>)}</ul></div>
          <div className={styles.plannerBlock}><h4>Preparación</h4><ol>{m06Manifest.planner.preparation.map((item) => <li key={item}>{item}</li>)}</ol></div>
          <div className={styles.plannerBlock}><h4>Alternativas</h4><p><strong>Gratis:</strong> {m06Manifest.planner.freeAlternative}</p><p><strong>Económica:</strong> {m06Manifest.planner.economicAlternative}</p></div>
          <div className={styles.plannerBlock}><h4>Modalidades</h4><p><strong>Casa:</strong> {m06Manifest.planner.atHome}</p><p><strong>Exterior:</strong> {m06Manifest.planner.outdoors}</p><p><strong>Remoto:</strong> {m06Manifest.planner.remote}</p></div>
          <div className={styles.plannerBlock}><h4>Seguridad y consentimiento</h4><p><strong>Seguridad:</strong> {m06Manifest.planner.safety}</p><p><strong>Consentimiento:</strong> {m06Manifest.planner.consent}</p></div>
        </div>
        <p className={styles.disclaimer}>M06 está en estado planned: este módulo solo prepara una invitación local y no compra, reserva, contacta ni confirma disponibilidad.</p>
      </div>
    </section>
  );
}

