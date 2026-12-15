"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Momo } from "@/components/characters/Momo";
import { Nubi } from "@/components/characters/Nubi";
import { Miga } from "@/components/characters/Miga";
import { Pipo } from "@/components/characters/Pipo";
import { tokenPattern, type CardView, type Action } from "@/lib/cards";
import styles from "./private.module.css";

const statusLabels = {
  sent: "Lista para compartir", requested: "Canje solicitado", approved: "Canje aprobado",
  redeemed: "Tarjeta canjeada", declined: "Invitación declinada", cancelled: "Tarjeta cancelada",
};
const confirmations = {
  complete: "¿Ya disfrutaron el plan? Al confirmar, el canje quedará registrado y la tarjeta se cerrará.",
  decline: "¿Prefieres dejar pasar esta invitación? La tarjeta se cerrará para ambos.",
  cancel: "¿Quieres cancelar la invitación? Ya no podrá canjearse.",
};

function Sharing({ token }: { token: string }) {
  const [notice, setNotice] = useState("");
  const [native, setNative] = useState(false);
  const [manual, setManual] = useState("");
  useEffect(() => setNative(typeof navigator.share === "function"), []);
  const link = window.location.origin + "/tarjeta/#" + token;
  async function copy(owner: boolean) {
    const value = owner ? window.location.href : link;
    setManual("");
    try {
      await navigator.clipboard.writeText(value);
      setNotice(owner ? "Copiaste tu acceso personal. Guárdalo en privado." : "Enlace de regalo copiado. Pégalo en el chat de quien recibe.");
    } catch {
      setManual(value);
      setNotice(owner ? "Selecciona y guarda tu acceso personal. No lo envíes." : "Selecciona y copia el enlace para enviarlo.");
    }
  }
  async function share() {
    try {
      await navigator.share({ title: "Un momentito para ti", text: "Te regalo tiempo juntos. Abre tu tarjeta aquí", url: link });
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) setNotice("Usa Copiar enlace de regalo para compartirlo.");
    }
  }
  return <>
    <h2>Hazle llegar tu regalo</h2>
    <p>Envía este enlace por un chat privado. Quien lo tenga podrá ver la dedicatoria y solicitar el canje.</p>
    <div className={styles.buttons}>
      <button className="button button--accent" onClick={() => copy(false)}>Copiar enlace de regalo</button>
      {native && <button className="button button--ink" onClick={share}>Compartir regalo</button>}
    </div>
    <details>
      <summary>Ver enlace de regalo</summary>
      <input aria-label="Enlace de regalo" value={link} readOnly onFocus={e => e.target.select()} />
    </details>
    <aside><strong>Guarda tu acceso personal</strong>
      <p>Esta página es tuya. Vuelve aquí para aprobar el canje. Guarda la página en favoritos o copia tu acceso. No lo compartas.</p>
      <button className="button button--ghost" onClick={() => copy(true)}>Copiar mi acceso personal</button>
    </aside>
    <p role="status">{notice}</p>
    {manual && <input aria-label="Copiar manualmente" value={manual} readOnly onFocus={e => e.target.select()} />}
  </>;
}

export function PrivateCard() {
  const [data, setData] = useState<CardView>();
  const [error, setError] = useState("");
  const [proposal, setProposal] = useState("");
  const [busy, setBusy] = useState(true);
  const sequence = useRef(0);
  const run = useCallback(async (action: Action, when?: string) => {
    const token = window.location.hash.slice(1);
    const id = ++sequence.current;
    setBusy(true);
    setError("");
    try {
      if (!tokenPattern.test(token)) throw new Error("Este enlace está incompleto. Pide el enlace privado original.");
      const response = await fetch("/api/cards/access/", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, action, proposal: when?.trim() || undefined }),
        cache: "no-store", signal: AbortSignal.timeout(20000),
      });
      const result = await response.json();
      if (id !== sequence.current) return;
      if (response.ok) setData(result);
      else setError(result.error || "No pudimos abrir la tarjeta.");
    } catch (e) {
      if (id === sequence.current) setError(!tokenPattern.test(token) && e instanceof Error ? e.message : "Revisa tu conexión y actualiza el estado.");
    } finally {
      if (id === sequence.current) setBusy(false);
    }
  }, []);
  useEffect(() => {
    const open = () => { setData(undefined); setProposal(""); void run("view"); };
    open();
    window.addEventListener("hashchange", open);
    return () => { window.removeEventListener("hashchange", open); };
  }, [run]);
  const closed = !!data?.card.closed_at;
  useEffect(() => {
    if (!data || closed || busy || error) return;
    const refresh = () => { if (!document.hidden) void run("view"); };
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => { clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, [run, data, busy, closed, error]);

  const refresh = <button disabled={busy} className="button button--ghost" onClick={() => run("view")}>Actualizar estado</button>;
  if (!data) return <section className={styles.empty}><Momo pose="curious" decorative />
    <h1>{busy ? "Abriendo tu tarjeta…" : "No pudimos abrir tu tarjeta"}</h1>
    <p role="alert">{error}</p>{!busy && refresh}
  </section>;
  const { card, title, role, recipientToken } = data;
  const owner = role === "sender";
  const status = card.status;
  const action = (name: Action, label: string, secondary = false) =>
    <button className={"button " + (secondary ? "button--ghost" : "button--accent")} disabled={busy} onClick={() => {
      if ((name === "complete" || name === "decline" || name === "cancel") && !window.confirm(confirmations[name])) return;
      void run(name, name === "request" ? proposal : undefined);
    }}>{label}</button>;
  const Character = [Momo, Miga, Nubi, Pipo][(Number(card.module.slice(1)) - 1) % 4];
  return <div className={styles.layout}>
    <article className={styles.paper}>
      <div className="eyebrow">Navidad · {card.module} / 24</div>
      <Character decorative pose={status === "redeemed" ? "happy" : "deliver"} size={145} />
      <p>Para <strong>{card.recipient}</strong></p>
      <h1>{title}</h1>
      <blockquote>{card.message}</blockquote>
      <p>Con cariño, <strong>{card.sender}</strong></p>
      <div className={styles.plan}><strong>Nuestro plan</strong><p>{card.plan}</p>
        <a href={"/modulos/?module=" + card.module} target="_blank" rel="noreferrer">Explorar la escena y la guía ↗</a>
      </div>
    </article>
    <section className={styles.panel} aria-label="Gestión de la tarjeta">
      <div className="eyebrow">{owner ? "Tu acceso personal · No compartir" : "Tu regalo privado"}</div>
      <p role="status" className={styles.badge}>{status === "sent" && !owner ? "Disponible para canjear" : statusLabels[status]}</p>
      {status === "sent" && owner && recipientToken && <Sharing token={recipientToken} />}
      {status === "sent" && !owner && <>
        <h2>¿Cuándo nos vemos?</h2>
        <p>Pide el canje a {card.sender}. Guarda este enlace para consultar la respuesta o cambiar de idea.</p>
        <label>Propón una fecha o lugar (opcional)<input value={proposal} onChange={e => setProposal(e.target.value)} maxLength={160} placeholder="El sábado a las cuatro" /></label>
        {action("request", "Solicitar canje")}
      </>}
      {card.proposal && <aside><strong>Propuesta de {card.recipient}</strong><p>{card.proposal}</p></aside>}
      {status === "requested" && (owner ? <>
        <p>{card.recipient} quiere disfrutar su regalo. Acuerden los detalles antes de aprobarlo.</p>
        {action("approve", "Aprobar canje")}
      </> : <p>Tu solicitud llegó a la tarjeta. Cuando {card.sender} la apruebe, verás la confirmación aquí.</p>)}
      {status === "approved" && <>
        <p>¡Ya tienen plan! Cuando lo hayan disfrutado, {owner ? "confirma el canje aquí." : card.sender + " podrá marcarlo como cumplido."}</p>
        {owner && action("complete", "Confirmar canje realizado")}
      </>}
      {closed && <><h2>{status === "redeemed" ? "¡Un recuerdo más!" : "Esta invitación se cerró"}</h2>
        <p>{status === "redeemed" ? "El canje quedó registrado. Gracias por regalarse tiempo." : "Ya no se puede solicitar un canje con esta tarjeta."}</p></>}
      <ol>{[["Creación", card.created_at], ["Solicitud", card.requested_at], ["Aprobación", card.approved_at], [statusLabels[status], card.closed_at]]
        .map(([label, date]) => date && <li key={label}>{label} · {new Date(date).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" })}</li>)}</ol>
      {error && <p role="alert">{error}</p>}
      {!closed && <div className={styles.buttons}>{refresh}{owner ? action("cancel", "Cancelar tarjeta", true) : action("decline", "Declinar invitación", true)}</div>}
      <small>El canje corresponde a una promesa personal entre ustedes. No incluye pagos ni reservas. {closed ? "" : "Esta página se actualiza cada 30 segundos."}</small>
    </section>
  </div>;
}
