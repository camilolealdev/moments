"use client";

import { experienceRegistry } from "@/lib/experiences";
import { M01Experience } from "@/components/M01Experience";
import { ExperienceCard } from "@/components/ExperienceCard";
import { MomoSvg } from "@/components/MomoSvg";

export function HomePage() {
  return (
    <main className="site-shell">
      <nav className="top-nav" aria-label="Navegación principal"><a className="wordmark" href="#inicio">momenti<span>tos</span></a><div className="top-nav__links"><a href="#catalogo">Colección</a><a href="#m01">M01</a><a href="./modulos/">Laboratorio</a><a href="#como-funciona">Cómo funciona</a></div><a className="top-nav__cta" href="#m01">Regala tiempo <span>↗</span></a></nav>
      <section className="hero" id="inicio"><div className="hero__copy"><div className="eyebrow">Tarjetas navideñas para 2027</div><h1>Hay regalos que <span>no caben</span> en una caja.</h1><p className="hero__lead">24 pequeños planes para decir “pensé en ti” y convertirlo en un momento que sí sucede.</p><div className="hero__actions"><a className="button button--ink" href="#catalogo">Explorar momentitos</a><a className="text-link" href="#como-funciona">¿Cómo funciona? ↓</a></div></div><div className="hero__art"><div className="hero__burst">pequeño pero importante</div><MomoSvg pose="happy" /><div className="hero__note">MOMO<br /><span>mensajero oficial</span></div></div></section>
      <section className="manifesto" id="como-funciona"><div className="manifesto__mark">✳</div><p>Cada tarjeta guarda una promesa personal: tiempo, cuidado, compañía o un plan sencillo. Se personaliza hoy y se coordina entre dos cuando llegue el momento.</p><div className="manifesto__steps"><span><b>01</b> Elige un momentito</span><span><b>02</b> Escribe a quién</span><span><b>03</b> Redímelo juntos</span></div></section>
      <section className="catalog-section" id="catalogo"><div className="section-heading"><div><div className="eyebrow">La colección · 24 ideas</div><h2>Pequeñas promesas,<br /><em>grandes ganas.</em></h2></div><p>Una primera colección para regalar durante todo 2027. M01 está listo para probar y los otros 23 ya tienen su escena, planner y criterios de aceptación en el laboratorio.</p></div><div className="category-row"><span className="category-pill category-pill--active">Todos</span><span className="category-pill">Tiempo compartido</span><span className="category-pill">Cuidado</span><span className="category-pill">Ayuda</span><span className="category-pill">Afuera</span></div><div className="experience-grid">{experienceRegistry.map((experience) => <ExperienceCard key={experience.id} experience={experience} />)}</div><div className="link-row" style={{ marginTop: 28 }}><a className="button button--ink" href="./modulos/">Abrir laboratorio de experiencias ↗</a><span className="helper">Escoge cualquier módulo y pruébalo localmente.</span></div></section>
      <section className="feature-section" id="m01"><div className="feature-heading"><div className="eyebrow">Primera vertical funcional</div><h2>M01 — Dos cafés,<br /><em>cero afán.</em></h2><p>El primer momentito ya tiene escena, dedicatoria, planner, búsqueda por ciudad y redención simulada.</p></div><M01Experience /></section>
      <footer className="site-footer"><div className="wordmark">momenti<span>tos</span></div><p>Pequeños momentos que sí se cumplen.</p><span className="footer-status">MVP local · 2026</span></footer>
    </main>
  );
}
