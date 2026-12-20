"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { tokenPattern } from "@/lib/cards";
import { openManagement } from "@/lib/recovery";
import { Momo } from "@/components/characters/Momo";
import styles from "../tarjeta/private.module.css";

export default function Recover() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const recoveryCode = String(new FormData(event.currentTarget).get("code")).trim();
    if (!tokenPattern.test(recoveryCode)) return setError("Introduce los 64 caracteres del código de recuperación.");
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/cards/recover/", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recoveryCode }), cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "No se pudo recuperar esta tarjeta.");
        setBusy(false);
        return;
      }
      openManagement(data.senderToken, data.recoveryCode);
    } catch {
      setError("No pudimos confirmar la recuperación. Revisa tu conexión.");
      setBusy(false);
    }
  }
  return <main className={styles.empty} style={{ maxWidth: 520 }}>
    <Link className="wordmark" href="/">momenti<span>tos</span></Link>
    <div><Momo decorative size={120} pose="curious" /></div>
    <h1>Recupera tu tarjeta</h1>
    <p>Usa el código que guardaste al crearla. Cambiaremos tu acceso y el enlace de regalo. Si ya compartiste el anterior, envía el nuevo a quien recibe.</p>
    <form className={styles.panel} onSubmit={submit} method="post">
      <label>Código de recuperación<input required type="password" autoComplete="off" name="code" spellCheck={false} /></label>
      {error && <p role="alert">{error}</p>}
      <button className="button button--ink" disabled={busy}>{busy ? "Recuperando…" : "Recuperar y cambiar enlaces"}</button>
    </form>
    <p>Si conservas tu acceso de administración, puedes generar otro código desde allí. Si perdiste ambos, no podemos recuperar tu tarjeta.</p>
  </main>;
}
