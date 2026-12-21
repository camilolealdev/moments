"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Postcard } from "@/components/ExperienceCard";
import { tokenPattern } from "@/lib/cards";
import { openManagement } from "@/lib/recovery";
import { giftPlan } from "@/lib/gift-plans";
import styles from "./page.module.css";

type Choice = { id: string; title: string; accent: string };
const limits = { sender: 60, recipient: 60, message: 500, plan: 1000 };
type Field = keyof typeof limits;
type Draft = Record<Field, string>;
const fields = Object.keys(limits) as Field[];
const suggestions = [
  ["Porque sí", "Hoy me acordé de ti y me dieron ganas de compartir un rato contigo. ¿Te animas?"],
  ["Te extraño", "Extraño nuestras charlas. ¿Hacemos un huequito para ponernos al día?"],
  ["Gracias", "Gracias por estar ahí. Esta vez me toca a mí consentirte un poco."],
];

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
      <Postcard
        heading="h3"
        id={card.id}
        title={card.title}
        recipient={draft.recipient.trim() || "alguien especial"}
        message={draft.message.trim() || "Aquí va tu dedicatoria."}
        sender={draft.sender.trim() || "tu nombre"}
        plan={draft.plan.trim() || "Un momento para compartir."}
      />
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
  const messageInput = useRef<HTMLTextAreaElement>(null);
  const attempt = useRef<{ body: string; key: string } | null>(null);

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
      const body = JSON.stringify(payload);
      if (attempt.current?.body !== body) attempt.current = { body, key: crypto.randomUUID() };
      const response = await fetch("/api/cards/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, idempotencyKey: attempt.current.key }),
      });
      if (response.status === 429) {
        submitting.current = false;
        setPending(false);
        setError("Llegaste al límite de creación. Espera un minuto para volver a intentarlo.");
        return;
      }
      if (response.status !== 201) throw new Error();
      const result: unknown = await response.json();
      if (!result || typeof result !== "object" || !("senderToken" in result) ||
          typeof result.senderToken !== "string" || !tokenPattern.test(result.senderToken)) {
        throw new Error();
      }
      if (!("recoveryCode" in result) || typeof result.recoveryCode !== "string") throw new Error();
      openManagement(result.senderToken, result.recoveryCode);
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
          <p>Todos los campos son obligatorios. Tu tarjeta estará disponible durante 365 días. Quien tenga el enlace de regalo podrá leerla. Evita incluir datos sensibles. <Link href="/privacidad/" target="_blank">Cómo cuidamos tus datos ↗</Link></p>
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
              <textarea key={card.id} ref={messageInput} {...field("message")} id="dedicatoria" rows={3}
                aria-describedby="message-count" placeholder="Hoy me acordé de ti y pensé que…" />
              {(!draft.message.trim() || suggestions.some(([, text]) => text === draft.message)) && (
                <div className={styles.suggestions} role="group" aria-label="Ideas para tu dedicatoria">
                  {suggestions.map(([label, text]) => (
                    <button key={label} type="button" aria-pressed={draft.message === text}
                      onClick={() => {
                        messageInput.current?.setCustomValidity("");
                        setDrafts({ ...drafts, [card.id]: { ...draft, message: text } });
                        messageInput.current?.focus();
                      }}>
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className={styles.longField}>
              <label htmlFor="plan">Plan</label>
              <span id="plan-count">{draft.plan.length} / {limits.plan}</span>
              <small id="plan-hint">Adapta la propuesta a lo que quieras regalar.</small>
              <textarea key={card.id} {...field("plan")} id="plan" rows={5} aria-describedby="plan-hint plan-count" />
            </div>
          </fieldset>
          <a className={styles.jump} href="#vista-previa">Ver vista previa ↓</a>
        </div>
        <Preview card={card} draft={draft} />
        <div className={styles.actions}>
          <p>Recibirás dos enlaces. Guarda tu acceso personal y comparte solo el enlace de regalo. El canje es único, aunque el plan incluya varios encuentros.</p>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <button type="submit" disabled={pending}>
            {pending ? "Creando tarjeta…" : "Crear tarjeta privada"}
          </button>
        </div>
      </form>
    </main>
  );
}
