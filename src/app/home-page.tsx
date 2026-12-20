"use client";

import { useState } from "react";
import { CharacterCast } from "@/components/characters/CharacterCast";
import type { ExperienceManifest } from "@/lib/experiences";
import { M01Experience } from "@/components/M01Experience";
import { ExperienceCard } from "@/components/ExperienceCard";
import { HeroAsset } from "@/components/HeroAsset";

export function HomePage({ experiences }: { experiences: ExperienceManifest[] }) {
  const [category, setCategory] = useState("Todos");
  const categories = ["Todos", ...new Set(experiences.map((item) => item.category))];
  const visible = experiences.filter((item) => category === "Todos" || item.category === category);

  return (
    <main className="site-shell">
      <style>{homeStyles}</style>
      <a className="skip-link" href="#catalogo">Saltar a la colección</a>
      <nav className="top-nav" aria-label="Navegación principal">
        <a className="wordmark" href="#inicio">momenti<span>tos</span></a>
        <div className="top-nav__links">
          <a href="#catalogo">Colección</a>
          <a href="#m01">Dos cafés</a>
          <a href="/modulos/">Tarjetas</a>
          <a href="#como-funciona">Cómo funciona</a>
        </div>
        <a className="top-nav__cta" href="/crear/">Regala tiempo <span aria-hidden="true">↗</span></a>
      </nav>
      <section className="hero" id="inicio">
        <div className="hero__copy">
          <div className="eyebrow">Tarjetas navideñas para 2027</div>
          <h1>Hay regalos que <span>no caben</span> en una caja.</h1>
          <p className="hero__lead">
            ¿Con quién tienes pendiente un “a ver cuándo nos vemos”? Elige uno de los {experiences.length} planes
            y regálale tiempo contigo, en persona o a distancia.
          </p>
          <div className="hero__actions momo-actions">
            <a className="button button--accent" href="/crear/">
              <svg aria-hidden="true" width="24" height="20" viewBox="0 0 24 20" fill="none" stroke="currentColor" strokeWidth="1.7">
                <rect x="1" y="2" width="22" height="16" rx="3" />
                <path d="m2 4 10 7 10-7" />
                <path fill="#f0b45b" stroke="none" d="M12 15 8.4 11.4C6 8.6 10 6 12 8.6 14 6 18 8.6 15.6 11.4Z" />
              </svg>
              Crear tarjeta
            </a>
            <a className="text-link" href="#catalogo">Explorar momentitos</a>
            <a className="text-link" href="#como-funciona">¿Cómo funciona? ↓</a>
          </div>
        </div>
        <div className="hero__art">
          <div className="hero__burst">pequeño pero importante</div>
          <HeroAsset />
          <div className="hero__note">MOMO<br /><span>mensajero oficial</span></div>
        </div>
      </section>
      <section className="manifesto" id="como-funciona" aria-labelledby="momo-guide">
        <div className="manifesto__mark" aria-hidden="true">✳</div>
        <div>
          <h2 className="eyebrow" id="momo-guide">Cómo funciona</h2>
          <p>Una tarjeta, una promesa. El canje es personal y se hace una sola vez.</p>
        </div>
        <ol className="momo-steps">
          <li><strong>Crea tu tarjeta.</strong> Elige un momentito, escribe los dos nombres, tu dedicatoria y el plan.</li>
          <li><strong>Comparte el enlace de regalo.</strong> Guarda tu acceso personal en privado. Tú decides cuándo enviar la tarjeta.</li>
          <li><strong>Pónganse de acuerdo.</strong> Quien recibe la tarjeta solicita el canje. Hablen de los detalles y apruébalo desde tu acceso personal.</li>
          <li><strong>Cierren el plan.</strong> Cuando hayan disfrutado todo lo acordado, marca el canje como realizado.</li>
        </ol>
      </section>
      <CharacterCast />
      <section className="catalog-section" id="catalogo" aria-labelledby="catalog-title" tabIndex={-1}>
        <div className="section-heading">
          <div>
            <div className="eyebrow">La colección · {experiences.length} ideas</div>
            <h2 id="catalog-title">Pequeñas promesas,<br /><em>grandes ganas.</em></h2>
          </div>
          <p>Elige <strong>Crear tarjeta</strong> para dedicar un plan en privado. En <strong>Abrir experiencia</strong> puedes probar la escena y consultar la guía. Allí el canje es simulado.</p>
        </div>
        <div className="category-row" role="group" aria-label="Filtrar por categoría">
          {categories.map((name) => (
            <button type="button" key={name} aria-pressed={name === category}
              className={`category-pill ${name === category ? "category-pill--active" : ""}`}
              onClick={() => setCategory(name)}>{name}</button>
          ))}
        </div>
        <p aria-live="polite" className="result-count">{visible.length} {visible.length === 1 ? "tarjeta" : "tarjetas"} · {category}</p>
        <div className="experience-grid">
          {visible.map((experience) => <ExperienceCard key={experience.id} experience={experience} />)}
        </div>
      </section>
      <section className="feature-section" id="m01">
        <div className="feature-heading">
          <div>
            <div className="eyebrow">Un plan para dos</div>
            <h2>M01 — Dos cafés,<br /><em>cero afán.</em></h2>
          </div>
          <div>
            <p>Acerca las tazas y escribe tu invitación. Elige «Enviar por enlace privado» para conservar tu dedicatoria y crear la tarjeta.</p>
            <a className="button button--ink momo-coffee" href="#envio-privado">Crear tarjeta de café</a>
          </div>
        </div>
        <M01Experience inLaboratory />
      </section>
      <footer className="site-footer"><div className="wordmark">momenti<span>tos</span></div><a href="/recuperar/">Recuperar tarjeta</a><a href="/privacidad/">Privacidad</a><span className="footer-status">Colección 2027</span></footer>
    </main>
  );
}

const homeStyles = `
  .momo-actions {
    flex-flow: row wrap;
    align-items: center;
    gap: 6px 20px;
  }
  .momo-actions .button, .momo-actions .text-link, .momo-coffee {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
  }
  .momo-actions .button {
    gap: 10px;
    padding: 15px 24px;
    font-size: 1rem;
    width: 100%;
  }
  .momo-actions svg { transform: rotate(-8deg); }
  .momo-steps {
    margin: 0;
    padding-left: 2rem;
    list-style: decimal-leading-zero;
    line-height: 1.5;
    font-size: .95rem;
  }
  .momo-steps li { padding: 12px 0 12px 8px; border-top: 1px dashed #fff3df55; }
  .momo-steps li::marker, #momo-guide { color: #f0b45b; font-weight: 900; }
  @media (min-width: 541px) {
    .momo-actions .button { width: auto; }
  }
  @media (min-width: 541px) and (max-width: 900px) {
    .momo-steps { grid-column: 2; }
  }
`;
