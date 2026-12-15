"use client";

import * as React from "react";
import { giftPlan } from "../lib/gift-plans";
import styles from "./PrivateCardLink.module.css";

export const privateMessageLimit = 500;

type PrivateDraft = {
  sender: string;
  recipient: string;
  message: string;
  plan?: string;
};

export function PrivateCardLink({ moduleId, draft }: { moduleId: string; draft: PrivateDraft }) {
  const [warning, setWarning] = React.useState("");
  const description = React.useId();
  const defaultPlan = giftPlan(moduleId);
  if (!defaultPlan) return null;
  const href = `/crear/?module=${encodeURIComponent(moduleId)}`;

  function transfer(event: React.MouseEvent<HTMLAnchorElement>) {
    // El borrador puede estar incompleto. /crear/ exige los cuatro campos antes de emitir enlaces.
    const { sender, recipient, message, plan = defaultPlan } = draft;
    if ([sender, recipient, message, plan].some((field) => typeof field !== "string") ||
        sender.length > 60 || recipient.length > 60 || message.length > privateMessageLimit || plan.length > 1000) {
      event.preventDefault();
      setWarning("Revisa los datos. Cada nombre admite 60 caracteres, la dedicatoria 500 y el plan 1000.");
      return;
    }
    try {
      window.sessionStorage.setItem(`momentitos:draft:${moduleId}`, JSON.stringify({
        sender: sender.trim(), recipient: recipient.trim(), message: message.trim(), plan: plan.trim(),
      }));
    } catch {
      event.preventDefault();
      setWarning("El navegador no pudo pasar el borrador. Si continúas, revisa y completa los datos de nuevo.");
    }
  }

  return (
    <div className={styles.panel}>
      <a id="envio-privado" className={styles.link} href={href} onClick={transfer} aria-describedby={description}>
        Enviar por enlace privado <span aria-hidden="true">→</span>
      </a>
      <p id={description}>
        En el siguiente paso, revisa la tarjeta y crea los enlaces. Comparte solo el de regalo. El canje es personal y único.
        Quien recibe la tarjeta lo solicita y tú lo apruebas y lo marcas como cumplido.
      </p>
      {warning && <p role="alert">{warning} <a href={href}>Continuar sin transferir</a></p>}
    </div>
  );
}
