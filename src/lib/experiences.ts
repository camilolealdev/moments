import { qualifiedManifests } from "../modules/qualified-manifests";
import { z } from "zod";

export const ExperienceManifestSchema = z.object({
  id: z.string().regex(/^M\d{2}$/),
  title: z.string().min(1),
  status: z.enum(["ready", "planned"]),
  category: z.string().min(1),
  scene: z.enum(["coffee", "rest", "walk", "hug", "food", "game", "call", "letter", "music", "help", "custom"]),
  copy: z.object({ promise: z.string().min(1), hint: z.string().min(1) }),
  palette: z.object({ accent: z.string(), surface: z.string(), ink: z.string() }),
  interaction: z.string().min(1),
  redemptionUnits: z.number().int().positive(),
});

export type ExperienceManifest = z.infer<typeof ExperienceManifestSchema>;

const sharedPalette = { surface: "#fff5e5", ink: "#253d33" };

// Parse on the server so only catalog fields reach the browser, without the full planners.
export const experienceRegistry = ExperienceManifestSchema.array().parse([
  { id: "M01", title: "Dos cafés, cero afán", status: "ready", category: "Tiempo compartido", scene: "coffee", copy: { promise: "Dos cafés para conversar sin mirar el reloj.", hint: "Acerca las tazas para descubrir el momentito." }, palette: { ...sharedPalette, accent: "#e74749" }, interaction: "Dos tazas se acercan y su vapor dibuja un corazón.", redemptionUnits: 2 },
  ...qualifiedManifests,
]);

export function getExperience(id: string): ExperienceManifest | undefined {
  return experienceRegistry.find((experience) => experience.id === id);
}
