"use client";

import { buildGoogleMapsSearchUrl, buildYouTubeSearchUrl } from "../lib/links";
import { m01Planner } from "../lib/coffee-planner";
import { useGiftDraft } from "../store/useGiftDraft";
import { CoffeeScene } from "./CoffeeScene";
import { PrivateCardLink, privateMessageLimit } from "./PrivateCardLink";

export function M01Experience({ inLaboratory = false }: { inLaboratory?: boolean }) {
  const draft = useGiftDraft();
  const mapLink = draft.location.trim() ? buildGoogleMapsSearchUrl(`cafeterías en ${draft.location}`) : null;
  const tutorialLink = buildYouTubeSearchUrl("cómo preparar café filtrado en casa");

  return (
    <section className="m01-grid" aria-label="Configurador de Dos cafés, cero afán">
      <div className="m01-grid__scene"><CoffeeScene /></div>
      <div className="m01-grid__details">
        <div className="eyebrow">M01 · Tiempo compartido · 2 unidades</div>
        <h3>Un café también puede decir: <em>estoy aquí.</em></h3>
        <p className="lede">Escribe tu invitación y acuerden cuándo verse. La solicitud es una simulación en este dispositivo. El café corre por cuenta de ustedes.</p>
        <div className="form-grid">
          <label>De parte de<input maxLength={inLaboratory ? 60 : undefined} value={draft.sender} onChange={(event) => draft.setField("sender", event.target.value)} placeholder="Tu nombre" /></label>
          <label>Para<input maxLength={inLaboratory ? 60 : undefined} value={draft.recipient} onChange={(event) => draft.setField("recipient", event.target.value)} placeholder="Nombre de quien recibe" /></label>
        </div>
        <label>Dedicatoria<textarea value={draft.dedication} onChange={(event) => draft.setField("dedication", event.target.value)} rows={3} maxLength={inLaboratory ? privateMessageLimit : 180} /></label>
        <label>Ciudad para buscar cafeterías<input value={draft.location} onChange={(event) => draft.setField("location", event.target.value)} placeholder="Bogotá, Medellín…" /></label>
        <div className="link-row">
          {mapLink ? <a className="button button--ghost" href={mapLink} target="_blank" rel="noreferrer">Buscar cafeterías</a> : <span className="helper">Escribe una ciudad para activar la búsqueda.</span>}
          <a className="text-link" href={tutorialLink} target="_blank" rel="noreferrer">Ver preparación casera ↗</a>
        </div>
        <blockquote>“{draft.dedication || "Hay conversaciones que merecen otro café."}”<cite>{draft.sender || "Alguien que te quiere"} → {draft.recipient || "tú"}</cite></blockquote>
        <div className="planner-box">
          <div className="planner-box__header"><div><span className="eyebrow">Planner</span><h4>Que el plan sea fácil</h4></div><span className="planner-box__duration">{m01Planner.duration}</span></div>
          <div className="planner-columns"><div><strong>Llevar</strong><ul>{m01Planner.ingredients.map((item) => <li key={item}>{item}</li>)}</ul></div><div><strong>Alternativa</strong><p>{m01Planner.freeAlternative}</p></div></div>
          <details><summary>Ver preparación, modalidades y cuidados</summary><p><strong>Preparación:</strong> {m01Planner.preparation.join(" · ")}</p><p><strong>Casa:</strong> {m01Planner.home}</p><p><strong>Exterior:</strong> {m01Planner.exterior}</p><p><strong>Remoto:</strong> {m01Planner.remote}</p><p><strong>Seguridad:</strong> {m01Planner.safety}</p></details>
        </div>
        <label className="consent"><input type="checkbox" checked={draft.consent} onChange={(event) => draft.setConsent(event.target.checked)} /> Entiendo que esto solicita una experiencia y requiere coordinación y consentimiento de ambas personas.</label>
        <button className="button button--ink" onClick={draft.requestRedemption} disabled={!draft.consent || draft.redemptionRequested}>{draft.redemptionRequested ? "Solicitud simulada ✓" : inLaboratory ? "Solicitar redención simulada" : "Solicitar redención"}</button>
        {draft.redemptionRequested && <p className="notice" role="status"><strong>Simulación local.</strong> La solicitud queda en esta sesión. Acuerden la fecha por su cuenta.</p>}
        {inLaboratory && <PrivateCardLink moduleId="M01" draft={{
          sender: draft.sender, recipient: draft.recipient, message: draft.dedication,
        }} />}
      </div>
    </section>
  );
}
