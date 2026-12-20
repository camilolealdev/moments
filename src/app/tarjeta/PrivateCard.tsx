"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Momo } from "@/components/characters/Momo";
import { Postcard } from "@/components/ExperienceCard";
import { tokenPattern, type CardView, type Action } from "@/lib/cards";
import styles from "./private.module.css";
import Link from "next/link";
import { takeCode } from "@/lib/recovery";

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
  const [code, setCode] = useState("");
  const [deleted, setDeleted] = useState(false);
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
      if (!response.ok) {
        if (response.status === 404 || response.status === 410) { setData(undefined); setCode(""); }
        setError(result.error || "No pudimos abrir la tarjeta.");
      } else if (action === "delete") {
        setData(undefined);
        setCode("");
        setDeleted(true);
        window.history.replaceState(null, "", "/tarjeta/");
      } else if (action === "newRecoveryCode") {
        setCode(result.recoveryCode);
      } else {
        if (result.role === "sender" && action === "view") {
          const saved = takeCode(token);
          if (saved) setCode(saved);
        }
        setData(result);
      }
    } catch (e) {
      if (id === sequence.current) setError(!tokenPattern.test(token) && e instanceof Error ? e.message : "Revisa tu conexión y actualiza el estado.");
    } finally {
      if (id === sequence.current) setBusy(false);
    }
  }, []);
  useEffect(() => {
    const open = () => { setData(undefined); setDeleted(false); setCode(""); setProposal(""); void run("view"); };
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
  if (deleted) return <section className={styles.empty}><h1>Tarjeta eliminada</h1><Link href="/">Volver a la colección</Link></section>;
  if (!data) return <section className={styles.empty}><Momo pose="curious" decorative />
    <h1>{busy ? "Abriendo tu tarjeta…" : "No pudimos abrir tu tarjeta"}</h1>
    <p role="alert">{error}</p>{!busy && refresh}
    {!busy && <p><Link className="text-link" href="/recuperar/">Recuperar mi acceso personal</Link></p>}
  </section>;
  const { card, title, role, recipientToken } = data;
  const owner = role === "sender";
  const status = card.status;
  const action = (name: Action, label: string, secondary = false) =>
    <button className={"button " + (secondary ? "button--ghost" : "button--accent")} disabled={busy} onClick={() => {
      if ((name === "complete" || name === "decline" || name === "cancel") && !window.confirm(confirmations[name])) return;
      void run(name, name === "request" ? proposal : undefined);
    }}>{label}</button>;
  return <div className={styles.layout}>
    <Postcard
      heading="h1"
      id={card.module}
      title={title}
      recipient={card.recipient}
      message={card.message}
      sender={card.sender}
      plan={card.plan}
    >
      <a href={"/modulos/?module=" + encodeURIComponent(card.module)} target="_blank" rel="noreferrer">
        Explorar la escena y la guía <span aria-hidden="true">↗</span>
      </a>
      <small>Se abre en otra pestaña. El canje de la demo es una simulación.</small>
    </Postcard>
    <section className={styles.panel} aria-label="Gestión de la tarjeta">
      <div className="eyebrow">{owner ? "Tu acceso personal · No compartir" : "Tu regalo privado"}</div>
      <p role="status" className={styles.badge}>{status === "sent" ? owner ? recipientToken ? "Lista para compartir" : "Acceso suspendido" : "Disponible para canjear" : statusLabels[status]}</p>
      {owner && recipientToken && !closed && <Sharing key={recipientToken} token={recipientToken} />}
      {owner && !recipientToken && <p role="status">Enlace de regalo revocado. Puedes generar uno nuevo en Privacidad y acceso.</p>}
      {owner && code && <aside>
        <strong>Guarda tu código de recuperación</strong>
        <p>Permite recuperar tu tarjeta una vez. Guárdalo por separado y en privado. Al salir de esta página dejará de mostrarse.</p>
        <label>Código de recuperación<input type="password" readOnly autoComplete="off" value={code} onFocus={e => e.target.select()} /></label>
        <button className="button button--ink" onClick={async () => {
          try { await navigator.clipboard.writeText(code); setCode(""); window.alert("Código copiado. Guárdalo en un lugar seguro."); }
          catch { window.prompt("Copia el código y guárdalo en privado", code); }
        }}>Copiar código de recuperación</button>
      </aside>}
      {status === "sent" && !owner && <>
        <h2>¿Cuándo te gustaría?</h2>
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
        <p>¡Ya tienen plan! Cuando hayan cumplido todo lo acordado, {owner ? "confirma el canje aquí." : card.sender + " podrá marcarlo como cumplido."}</p>
        {owner && action("complete", "Confirmar canje realizado")}
      </>}
      {closed && <><h2>{status === "redeemed" ? "¡Un recuerdo más!" : "Esta invitación se cerró"}</h2>
        <p>{status === "redeemed" ? "El canje quedó registrado. Gracias por regalarse tiempo." : "Ya no se puede solicitar un canje con esta tarjeta."}</p></>}
      <ol>{[["Creación", card.created_at], ["Solicitud", card.requested_at], ["Aprobación", card.approved_at], [statusLabels[status], card.closed_at]]
        .map(([label, date]) => date && <li key={label}>{label} · {new Date(date).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" })}</li>)}</ol>
      {error && <p role="alert">{error}</p>}
      {owner && <details>
        <summary>Privacidad y acceso</summary>
        <p>Al cambiar o revocar el enlace, el anterior dejará de funcionar. El estado del canje se conserva.</p>
        <div className={styles.buttons}>
          {recipientToken && <button className="button button--ghost" disabled={busy} onClick={() => {
            if (window.confirm("¿Retirar el acceso de quien recibió el regalo?")) void run("revoke");
          }}>Revocar enlace de regalo</button>}
          {!closed && <button className="button button--ink" disabled={busy} onClick={() => {
            if (window.confirm("¿Generar un enlace nuevo e invalidar el anterior?")) void run("regenerate");
          }}>Generar nuevo enlace</button>}
          <button className="button button--ghost" disabled={busy} onClick={() => {
            if (window.confirm("¿Reemplazar tu código de recuperación?")) void run("newRecoveryCode");
          }}>Crear otro código de recuperación</button>
          <button className="button button--accent" disabled={busy} onClick={() => {
            if (window.confirm("¿Eliminar definitivamente la tarjeta, los datos y el historial para ambos?")) void run("delete");
          }}>Eliminar tarjeta</button>
        </div>
        <Link className="text-link" href="/recuperar/">Recuperar mi acceso personal</Link>
      </details>}
      <p>Disponible hasta el {new Date(card.expires_at).toLocaleDateString("es-CO")}. <Link href="/privacidad/">Privacidad</Link></p>
      {!closed && <div className={styles.buttons}>{refresh}{owner ? action("cancel", "Cancelar tarjeta", true) : action("decline", "Declinar invitación", true)}</div>}
      <small>El canje corresponde a una promesa personal entre ustedes. No incluye pagos ni reservas. {closed ? "" : "Esta página se actualiza cada 30 segundos."}</small>
    </section>
  </div>;
}
