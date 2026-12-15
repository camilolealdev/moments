import { experienceRegistry } from "@/lib/experiences";
import { pageMetadata } from "@/lib/metadata";
import { Laboratory } from "./Laboratory";

export const metadata = pageMetadata(
  "/modulos/",
  "Explora las 24 tarjetas interactivas · Momentitos",
  "Elige un plan, descubre su escena y prepara una dedicatoria con ideas para compartir en casa, al aire libre o a distancia.",
);

export default function ModulesPage() {
  return <Laboratory experiences={experienceRegistry} />;
}
