import type { ExperienceManifest } from "@/lib/experiences";

export function ExperienceCard({ experience }: { experience: ExperienceManifest }) {
  const isReady = experience.status === "ready";
  return (
    <article className={`experience-card ${isReady ? "experience-card--ready" : "experience-card--planned"}`} style={{ "--card-accent": experience.palette.accent } as React.CSSProperties}>
      <div className="experience-card__topline"><span>{experience.id}</span><span>{isReady ? "Listo" : "En construcción"}</span></div>
      <div className="experience-card__orb" aria-hidden="true"><span>{experience.scene === "coffee" ? "☕" : "✦"}</span></div>
      <h3>{experience.title}</h3>
      <p>{experience.copy.promise}</p>
      <a className="text-link" href={`./modulos/?module=${encodeURIComponent(experience.id)}`}>{isReady ? "Abrir experiencia →" : "Abrir laboratorio →"}</a>
    </article>
  );
}
