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
      <a className="skip-link" href="#catalogo">Saltar a la colección</a>
      <nav className="top-nav" aria-label="Navegación principal"><a className="wordmark" href="#inicio">momenti<span>tos</span></a><div className="top-nav__links"><a href="#catalogo">Colección</a><a href="#m01">Dos cafés</a><a href="./modulos/">Tarjetas</a><a href="#como-funciona">Cómo funciona</a></div><a className="top-nav__cta" href="#catalogo">Regala tiempo <span>↗</span></a></nav>
      <section className="hero" id="inicio"><div className="hero__copy"><div className="eyebrow">Tarjetas navideñas para 2027</div><h1>Hay regalos que <span>no caben</span> en una caja.</h1><p className="hero__lead">24 pequeños planes para decir “pensé en ti” y convertirlo en un momento que sí sucede.</p><div className="hero__actions"><a className="button button--ink" href="#catalogo">Explorar momentitos</a><a className="text-link" href="#como-funciona">¿Cómo funciona? ↓</a></div></div><div className="hero__art"><div className="hero__burst">pequeño pero importante</div><HeroAsset /><div className="hero__note">MOMO<br /><span>mensajero oficial</span></div></div></section>
      <section className="manifesto" id="como-funciona"><div className="manifesto__mark">✳</div><p>Cada tarjeta guarda una promesa personal: tiempo, cuidado, compañía o un plan sencillo. Se personaliza hoy y se coordina entre dos cuando llegue el momento.</p><div className="manifesto__steps"><span><b>01</b> Elige un momentito</span><span><b>02</b> Escribe a quién</span><span><b>03</b> Acuerden una fecha</span></div></section>
      <CharacterCast />
      <section className="catalog-section" id="catalogo" tabIndex={-1}>
        <div className="section-heading">
          <div>
            <div className="eyebrow">La colección · {experiences.length} ideas</div>
            <h2>Pequeñas promesas,<br /><em>grandes ganas.</em></h2>
          </div>
          <p>Elige una idea para compartir en 2027. Cada tarjeta tiene una escena, una guía para preparar el plan y espacio para tu dedicatoria.</p>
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
      <section className="feature-section" id="m01"><div className="feature-heading"><div className="eyebrow">Un plan para dos</div><h2>M01 — Dos cafés,<br /><em>cero afán.</em></h2><p>Piensa en esa persona con quien siempre queda un café pendiente. Aquí puedes escribirle la invitación.</p></div><M01Experience /></section>
      <footer className="site-footer"><div className="wordmark">momenti<span>tos</span></div><p>Pequeños momentos que sí se cumplen.</p><span className="footer-status">Colección 2027</span></footer>
    </main>
  );
}
