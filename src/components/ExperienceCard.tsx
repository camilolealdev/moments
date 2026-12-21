import Image from "next/image";
import { Mascot } from "@/components/characters/Mascot";
import type { ExperienceManifest } from "@/lib/experiences";
import { characterForModule } from "@/registries/characters";

function Illustration({ id }: { id: string }) {
  return (
    <Image
      className="momentito-illustration"
      src={`/images/experiences/${encodeURIComponent(id)}.webp`}
      width={800}
      height={500}
      alt=""
      unoptimized
    />
  );
}

type PostcardProps = {
  id: string;
  title: string;
  recipient: string;
  message: string;
  sender: string;
  plan: string;
  heading: "h1" | "h3";
  children?: React.ReactNode;
};

export function Postcard({ id, title, recipient, message, sender, plan, heading: Heading, children }: PostcardProps) {
  return (
    <article className="momentito-postcard">
      <Illustration id={id} />
      <div className="momentito-postcard__stamp">
        <span>Para ti</span>
        <Mascot id={characterForModule(id)} size={64} decorative />
        <span>{id} / 24</span>
      </div>
      <Heading>{title}</Heading>
      <p>Para <strong>{recipient}</strong></p>
      <blockquote>{message}</blockquote>
      <p>Con cariño, <strong>{sender}</strong></p>
      <div className="momentito-postcard__plan">
        <strong>Nuestro plan</strong>
        <p>{plan}</p>
        {children}
      </div>
    </article>
  );
}

export function ExperienceCard({ experience }: { experience: ExperienceManifest }) {
  const isReady = experience.status === "ready";
  const moduleId = encodeURIComponent(experience.id);
  const previewLabel = isReady ? "Abrir experiencia →" : "Ver avance →";

  return (
    <article
      className={`experience-card ${isReady ? "experience-card--ready" : "experience-card--planned"}`}
      style={{ "--card-accent": experience.palette.accent } as React.CSSProperties}
    >
      <Illustration id={experience.id} />
      <div className="experience-card__topline">
        <span>{experience.id}</span>
        <span>{experience.category}</span>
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
