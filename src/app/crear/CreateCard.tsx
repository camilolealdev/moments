"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Momo } from "@/components/characters/Momo";
import { tokenPattern } from "@/lib/cards";
import { giftPlan } from "@/lib/gift-plans";
import styles from "./page.module.css";

type Choice = { id: string; title: string; accent: string };
const limits = { sender: 60, recipient: 60, message: 500, plan: 1000 };
type Field = keyof typeof limits;
type Draft = Record<Field, string>;
const fields = Object.keys(limits) as Field[];

function readDraft(id: string): Draft {
  const draft = { sender: "", recipient: "", message: "", plan: giftPlan(id) };
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(`momentitos:draft:${id}`) ?? "null");
    if (saved && typeof saved === "object") {
      for (const key of fields) {
        const value: unknown = Reflect.get(saved, key);
        if (typeof value === "string" && value.trim() && value.length <= limits[key]) {
          draft[key] = key === "sender" || key === "recipient" ? value.replace(/[\r\n]+/g, " ") : value;
        }
      }
    }
  } catch {
    // El navegador puede bloquear el almacenamiento o contener un borrador dañado.
  }
  return draft;
}

function Preview({ card, draft }: { card: Choice; draft: Draft }) {
  return (
    <section className={styles.preview} id="vista-previa" aria-labelledby="preview-title" tabIndex={-1}>
      <h2 id="preview-title" className={styles.caption}>Vista previa</h2>
      <article className={styles.postcard} style={{ borderColor: card.accent }}>
        <div className={styles.stamp} aria-hidden="true">✦ &nbsp; Navidad · {card.id} &nbsp; ✦</div>
        <div className={styles.art}>
          {card.id === "M01" ? (
            <Image src="/images/momentitos-hero.png" width={1752} height={897} alt="" priority />
          ) : (
            <Momo pose="deliver" size={150} decorative />
          )}
        </div>
        <h3>{card.title}</h3>
        <p className={styles.to}>Para {draft.recipient.trim() || "alguien especial"}</p>
        <p className={styles.message}>{draft.message.trim() || "Aquí va tu dedicatoria."}</p>
        <p className={styles.signature}>Con cariño, {draft.sender.trim() || "tu nombre"}</p>
        <div className={styles.plan}>
          <strong className={styles.caption}>Nuestro plan</strong>
          <p>{draft.plan.trim() || "Un momento para compartir."}</p>
        </div>
      </article>
      <a className={styles.jump} href="#dedicatoria">Volver a editar ↑</a>
    </section>
  );
}

export function CreateCard({ cards }: { cards: Choice[] }) {
  const requested = useSearchParams().get("module");
  const card = cards.find(({ id }) => id === requested) ?? cards[0];
  const [drafts, setDrafts] = useState<Partial<Record<string, Draft>>>({});
  const draft = drafts[card.id];
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);

  useEffect(() => {
    setError("");
    if (!draft) {
      const initial = readDraft(card.id);
      setDrafts((current) => ({ ...current, [card.id]: initial }));
    }
  }, [card.id, draft]);

  if (!draft) return <p role="status">Preparando tu tarjeta…</p>;

  const field = (name: Field) => {
    return {
      name,
      required: true,
      maxLength: limits[name],
      value: draft[name],
      onChange(event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const input = event.currentTarget;
        input.setCustomValidity("");
        setDrafts({ ...drafts, [card.id]: { ...draft, [name]: input.value } });
      },
    };
  };

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || submitting.current) return;
    const payload = { module: card.id, ...draft };
    for (const name of fields) {
      payload[name] = draft[name].trim();
      if (!payload[name] || payload[name].length > limits[name]) {
        const input = event.currentTarget.elements.namedItem(name);
        if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) {
          input.setCustomValidity(`Escribe entre 1 y ${limits[name]} caracteres.`);
          input.reportValidity();
        }
        return;
      }
    }

    submitting.current = true;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/cards/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (response.status !== 201) throw new Error();
      const result: unknown = await response.json();
      if (!result || typeof result !== "object" || !("senderToken" in result) ||
          typeof result.senderToken !== "string" || !tokenPattern.test(result.senderToken)) {
        throw new Error();
      }
      window.location.assign("/tarjeta/#" + result.senderToken);
    } catch {
      submitting.current = false;
      setPending(false);
      setError("No pudimos confirmar la creación. Revisa tu conexión e inténtalo de nuevo.");
    }
  }

  return (
    <main className={styles.page}>
      <nav className={styles.nav} aria-label="Navegación principal">
        <Link className="wordmark" href="/">momenti<span>tos</span></Link>
        <Link href={`/modulos/?module=${card.id}`}>← Volver al plan</Link>
      </nav>
      <form className={styles.layout} onSubmit={create} aria-busy={pending}>
        <div className={styles.editor}>
          <h1>Crea tu <em>tarjeta.</em></h1>
          <p>Todos los campos son obligatorios. Al crear la tarjeta se guardan en el servidor. Quien tenga el enlace de regalo podrá leerlos. Evita incluir datos sensibles.</p>
          <fieldset disabled={pending} className={styles.fields}>
            <legend className={styles.caption}>Personaliza tu momentito</legend>
            <label>
              Elige una tarjeta
              <select name="module" value={card.id} onChange={(event) => {
                const id = event.currentTarget.value;
                if (!cards.some((choice) => choice.id === id)) return;
                // Mantén el selector montado y con foco al cambiar con el teclado.
                if (!drafts[id]) setDrafts({ ...drafts, [id]: readDraft(id) });
                window.history.replaceState(null, "", `/crear/?module=${encodeURIComponent(id)}`);
              }}>
                {cards.map(({ id, title }) => <option key={id} value={id}>{id} · {title}</option>)}
              </select>
            </label>
            <div className={styles.names} key={card.id}>
              <label>Tu nombre<input {...field("sender")} autoComplete="given-name" /></label>
              <label>Para<input {...field("recipient")} autoComplete="off" /></label>
            </div>
            <div className={styles.longField}>
              <label htmlFor="dedicatoria">Dedicatoria</label>
              <span id="message-count">{draft.message.length} / {limits.message}</span>
              <textarea key={card.id} {...field("message")} id="dedicatoria" rows={3}
                aria-describedby="message-count" placeholder="Me hace ilusión compartir este momento contigo porque…" />
            </div>
            <div className={styles.longField}>
              <label htmlFor="plan">Plan</label>
              <span id="plan-count">{draft.plan.length} / {limits.plan}</span>
              <textarea key={card.id} {...field("plan")} id="plan" rows={4} aria-describedby="plan-count" />
            </div>
          </fieldset>
          <a className={styles.jump} href="#vista-previa">Ver vista previa ↓</a>
        </div>
        <Preview card={card} draft={draft} />
        <div className={styles.actions}>
          <p>El canje es personal y de un solo uso. Quien recibe la tarjeta lo solicita, tú lo apruebas y lo marcas como cumplido.</p>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <button type="submit" disabled={pending}>
            {pending ? "Creando tarjeta…" : "Crear tarjeta privada"}
          </button>
        </div>
      </form>
    </main>
  );
}
