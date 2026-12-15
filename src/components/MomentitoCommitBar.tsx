"use client";

import { isMomentitoDraftReady, useMomentitoSession } from "../store/useMomentitoSession";
import { PrivateCardLink, privateMessageLimit } from "./PrivateCardLink";
import styles from "./MomentitoCommitBar.module.css";

export function MomentitoCommitBar({ moduleId, title }: { moduleId: string; title: string }) {
  const draft = useMomentitoSession();
  const saved = draft.saved[moduleId];
  const ready = isMomentitoDraftReady(draft);

  return (
    <section className={styles.bar} aria-label={`Dedicatoria y redención de ${title}`}>
      <div className={styles.heading}>
        <div>
          <span className={styles.kicker}>Tu tarjeta · {moduleId}</span>
          <h3>¿Para quién es este momentito?</h3>
          <p>Guardar la solicitud solo simula el canje en este navegador. Puedes pasar al envío privado sin guardarla.</p>
        </div>
        <span className={styles.localBadge}>local</span>
      </div>
      <div className={styles.fields}>
        <label>De parte de<input maxLength={60} value={draft.sender} onChange={(event) => draft.setField("sender", event.target.value)} placeholder="Tu nombre" /></label>
        <label>Para<input maxLength={60} value={draft.recipient} onChange={(event) => draft.setField("recipient", event.target.value)} placeholder="Nombre de quien recibe" /></label>
        <label className={styles.note}>Dedicatoria<textarea value={draft.dedication} onChange={(event) => draft.setField("dedication", event.target.value)} maxLength={privateMessageLimit} rows={2} /></label>
      </div>
      <label className={styles.consent}>
        <input type="checkbox" checked={draft.consent} onChange={(event) => draft.setConsent(event.target.checked)} />
        <span>Entiendo que es una invitación: ambas personas pueden aceptar, pausar o retirar el plan.</span>
      </label>
      <div className={styles.actions}>
        <button className="button button--ink" type="button" disabled={!ready} onClick={() => draft.requestMomentito(moduleId)}>
          {saved?.status === "requested" ? "Solicitud local guardada ✓" : "Guardar solicitud local"}
        </button>
        {!ready && <span className={styles.helper}>Completa ambos nombres y confirma el consentimiento.</span>}
      </div>
      {saved?.status === "requested" && <p className={styles.notice} role="status"><strong>Simulación local.</strong> {saved.sender} preparó “{saved.dedication}” para {saved.recipient}. Acuerden juntos la fecha de «{title}».</p>}
      <PrivateCardLink moduleId={moduleId} draft={{
        sender: draft.sender, recipient: draft.recipient, message: draft.dedication,
      }} />
    </section>
  );
}
