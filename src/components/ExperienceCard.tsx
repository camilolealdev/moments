import type { ExperienceManifest } from "@/lib/experiences";

export function ExperienceCard({ experience }: { experience: ExperienceManifest }) {
  const isReady = experience.status === "ready";
  return (
    <article className={`experience-card ${isReady ? "experience-card--ready" : "experience-card--planned"}`} style={{ "--card-accent": experience.palette.accent } as React.CSSProperties}>
      <div className="experience-card__topline"><span>{experience.id}</span><span>{experience.category}</span></div>
      <div className="experience-card__orb" aria-hidden="true">
        <span>{["☕","☁","🌳","🫂","🥞","🍪","🍕","🍲","🎬","🌤","🎲","🎶","📞","💌","🎧","💛","🧺","🗺","✏️","🧩","📷","🌱","🎁","📅"][Number(experience.id.slice(1)) - 1]}</span>
      </div>
      <h3>{experience.title}</h3>
      <p>{experience.copy.promise}</p>
      <a className="text-link" aria-label={`Abrir experiencia → ${experience.title}`} href={`/modulos/?module=${encodeURIComponent(experience.id)}`}>{isReady ? "Abrir experiencia →" : "Ver avance →"}</a>
    </article>
  );
}
