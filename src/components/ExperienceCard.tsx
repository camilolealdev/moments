import type { ExperienceManifest } from "@/lib/experiences";

const symbols = [
  "☕", "☁", "🌳", "🫂", "🥞", "🍪", "🍕", "🍲", "🎬", "🌤", "🎲", "🎶",
  "📞", "💌", "🎧", "💛", "🧺", "🗺", "✏️", "🧩", "📷", "🌱", "🎁", "📅",
];

export function ExperienceCard({ experience }: { experience: ExperienceManifest }) {
  const isReady = experience.status === "ready";
  const moduleId = encodeURIComponent(experience.id);
  const previewLabel = isReady ? "Abrir experiencia →" : "Ver avance →";

  return (
    <article
      className={`experience-card ${isReady ? "experience-card--ready" : "experience-card--planned"}`}
      style={{ "--card-accent": experience.palette.accent } as React.CSSProperties}
    >
      <div className="experience-card__topline">
        <span>{experience.id}</span>
        <span>{experience.category}</span>
      </div>
      <div className="experience-card__orb" aria-hidden="true">
        <span>{symbols[Number(experience.id.slice(1)) - 1]}</span>
      </div>
      <h3>{experience.title}</h3>
      <p>{experience.copy.promise}</p>
      <div className="experience-card__actions">
        <a
          className="button button--ink"
          href={`/crear/?module=${moduleId}`}
          aria-label={`Crear tarjeta · ${experience.title}`}
        >
          Crear tarjeta
        </a>
        <a
          className="text-link"
          href={`/modulos/?module=${moduleId}`}
          aria-label={`${previewLabel} ${experience.title}`}
        >
          {previewLabel}
        </a>
      </div>
    </article>
  );
}
