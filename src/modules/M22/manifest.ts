import type { ModuleManifest } from "../types";
import { assertModuleManifest } from "../types";

export type M22SeedId = "sunflower" | "known-herb" | "paper-wish";
export type M22StageId = "seed" | "sprout" | "young-plant" | "shared-care";
export type M22ContextMode = "home" | "outdoors" | "remote";
export type M22Phase =
  | "idle"
  | "seed-selected"
  | "care-plan"
  | "consent-pending"
  | "ready"
  | "reminder-set"
  | "revoked";

export type M22Seed = {
  id: M22SeedId;
  label: string;
  description: string;
  note: string;
};

export const M22_SEEDS: readonly M22Seed[] = [
  {
    id: "sunflower",
    label: "Girasol conocido",
    description: "Una semilla sin tratar, elegida solo si ya conocen que es adecuada para ustedes.",
    note: "El crecimiento depende de la especie, el clima y el cuidado; aquí no se promete un resultado.",
  },
  {
    id: "known-herb",
    label: "Hierba que ya conozcan",
    description: "Una semilla o planta de cocina cuya identidad y cuidados puedan confirmar localmente.",
    note: "No uses una planta desconocida para comerla ni para dársela a una mascota.",
  },
  {
    id: "paper-wish",
    label: "Semilla de papel",
    description: "Una semilla simbólica dibujada o doblada para cuidar una intención sin plantar nada.",
    note: "Esta opción permite imaginar el crecimiento sin tierra, agua ni promesas botánicas.",
  },
] as const;

export const M22_STAGES: readonly { id: M22StageId; label: string; description: string; cue: string }[] = [
  {
    id: "seed",
    label: "Semilla",
    description: "Una posibilidad pequeña, todavía sin exigirle una forma.",
    cue: "Elegir con curiosidad y sin convertir el cuidado en una prueba.",
  },
  {
    id: "sprout",
    label: "Brote",
    description: "Una señal posible de cambio; observar también cuenta aunque no aparezca.",
    cue: "Mirar, esperar y ajustar el cuidado sin forzar el ritmo.",
  },
  {
    id: "young-plant",
    label: "Planta joven",
    description: "Un crecimiento que puede variar y necesita atención amable, no control total.",
    cue: "Celebrar lo que sí se ve y aceptar que cada proceso tiene su tiempo.",
  },
  {
    id: "shared-care",
    label: "Cuidado compartido",
    description: "La etapa simbólica: dos personas acuerdan cómo acompañar lo que venga.",
    cue: "Volver al acuerdo, no a la obligación de que algo florezca.",
  },
] as const;

export const M22_CARE_STEPS = [
  "Elegir una semilla conocida o la alternativa simbólica de papel.",
  "Encontrar un recipiente, lugar o superficie segura que ya tengan.",
  "Acordar una observación breve para mañana, sin prometer resultados.",
  "Decidir cómo pausar o cambiar el cuidado si alguien lo necesita.",
] as const;

export const M22_CONTEXT_COPY: Record<M22ContextMode, { label: string; description: string }> = {
  home: {
    label: "En casa",
    description: "Usen una ventana, mesa o rincón estable; mantengan agua y materiales lejos de bordes y mascotas.",
  },
  outdoors: {
    label: "Al aire libre",
    description: "Elijan un lugar permitido y revisen directamente luz, clima, acceso y seguridad antes de dejar algo allí.",
  },
  remote: {
    label: "A distancia",
    description: "Cada persona puede cuidar su propio símbolo y contar lo que observó por un canal que ya use; esta tarjeta no envía nada.",
  },
};

export function getM22Seed(id: M22SeedId | string): M22Seed | undefined {
  return M22_SEEDS.find((seed) => seed.id === id);
}

export function getM22Stage(id: M22StageId | string): (typeof M22_STAGES)[number] | undefined {
  return M22_STAGES.find((stage) => stage.id === id);
}

export function toggleM22CareStep(completed: readonly number[], stepIndex: number): number[] {
  if (!Number.isInteger(stepIndex) || stepIndex < 0 || stepIndex >= M22_CARE_STEPS.length) return [...completed];
  return completed.includes(stepIndex)
    ? completed.filter((index) => index !== stepIndex)
    : [...completed, stepIndex].sort((a, b) => a - b);
}

export function canPrepareM22(input: {
  seed: M22Seed | undefined;
  completedSteps: readonly number[];
  consent: boolean;
}): boolean {
  return Boolean(input.seed && input.consent && input.completedSteps.length === M22_CARE_STEPS.length &&
    M22_CARE_STEPS.every((_, index) => input.completedSteps.includes(index)));
}

export function canSetM22Reminder(input: {
  seed: M22Seed | undefined;
  completedSteps: readonly number[];
  consent: boolean;
}): boolean {
  return canPrepareM22(input);
}

export function getM22SemanticState(input: {
  phase: M22Phase;
  seedSelected: boolean;
  completedSteps: number;
  totalSteps: number;
  consent: boolean;
  reminderPrepared: boolean;
  reducedMotion: boolean;
}): M22Phase | "reduced-motion" {
  if (!input.seedSelected) return "idle";
  if (input.phase === "revoked") return "revoked";
  if (input.reminderPrepared) return "reminder-set";
  if (input.completedSteps < input.totalSteps) return input.completedSteps > 0 ? "care-plan" : "seed-selected";
  if (!input.consent) return "consent-pending";
  if (input.reducedMotion) return "reduced-motion";
  return "ready";
}

export const m22Manifest: ModuleManifest = assertModuleManifest({
  id: "M22",
  title: "Planta algo para mañana",
  status: "ready",
  category: "Cuidado",
  scene: "custom",
  copy: {
    promise: "Cuidar una posibilidad sin exigirle que florezca.",
    hint: "Elige una semilla o símbolo, prepara cuatro pasos y deja un recordatorio solo en esta vista.",
  },
  palette: {
    accent: "#729c72",
    surface: "#f3f5e8",
    ink: "#263d32",
  },
  interaction: "Elegir una semilla o símbolo, visualizar cuatro etapas de crecimiento, preparar un cuidado local y redactar un recordatorio textual no persistente.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "seed-selected",
      "care-plan",
      "consent-pending",
      "ready",
      "reminder-set",
      "revoked",
      "reduced-motion",
    ],
    primaryInteraction: "Construir un plan de cuidado en cuatro pasos y confirmarlo con consentimiento explícito y revocable.",
    reducedMotionFallback: "Las etapas, el checklist, el texto del recordatorio y todas las decisiones permanecen disponibles como contenido estático y controles de teclado.",
  },
  planner: {
    ingredients: [
      "Una semilla sin tratar que ya conozcan, una planta identificada o una semilla simbólica de papel",
      "Agua disponible solo si la opción elegida la necesita",
      "Curiosidad para observar sin exigir un resultado",
    ],
    materials: [
      "Recipiente estable o una hoja para la versión simbólica",
      "Tierra y luz solo si ya cuentan con ellas y conocen el cuidado básico",
      "Lápiz o nota de papel para el recordatorio local",
    ],
    duration: "10–20 minutos para preparar el gesto; la observación de mañana queda a elección",
    preparation: [
      "Elegir una opción identificada y adecuada para el espacio, o escoger el símbolo de papel.",
      "Definir un lugar estable y revisar que no sea un riesgo para niños, mascotas o personas con alergias.",
      "Acordar un gesto de cuidado pequeño: mirar, humedecer si corresponde o simplemente recordar.",
      "Escribir el recordatorio en esta vista o en papel; no se programan notificaciones reales ni se guarda información.",
    ],
    freeAlternative: "Dibujar una semilla, inventar cuatro etapas y dejar una frase en una hoja; no hacen falta tierra, compra ni aplicación.",
    economicAlternative: "Reutilizar un recipiente limpio y un material que ya tengan; elegir la opción simbólica si comprar una planta no cabe en el momento.",
    atHome: "Usar una superficie estable con luz razonable y mantener agua, tierra y cualquier semilla identificada lejos de bordes, alimentos y mascotas.",
    outdoors: "Elegir un sitio permitido y revisar directamente clima, suelo, acceso y seguridad; no dejar semillas ni plantas en espacios ajenos sin permiso.",
    remote: "Cada persona puede elegir su propio símbolo y compartir mañana lo que observó por el canal habitual; esta tarjeta no graba, notifica ni envía.",
    safety: "No ingerir semillas o plantas sin identificación y procedencia confiables; evitar especies desconocidas o potencialmente tóxicas, revisar alergias y mantener materiales fuera del alcance de niños y mascotas. Detenerse si hay irritación, malestar o presión.",
    consent: "Cada persona decide si participa, qué cuida y cuándo pausa. El consentimiento es explícito, informado y revocable; preparar el recordatorio no obliga a plantar, responder ni mantener el plan.",
  },
  acceptance: [
    "El recordatorio funciona en la demo local sin redención real.",
    "La guía de siembra es local y no recomienda especies peligrosas ni promete resultados de crecimiento.",
    "La persona puede elegir una semilla conocida o una alternativa simbólica de papel y recorrer cuatro etapas de observación.",
    "El checklist de cuatro pasos solo permite preparar el gesto tras consentimiento explícito y puede revocarse localmente.",
    "El recordatorio es texto temporal dentro de la vista; no usa notificaciones reales, persistencia, cámara, ubicación ni APIs externas.",
    "Momo y Nubi aparecen como personajes SVG y la animación decorativa usa GSAP sobre refs, sin WebGL ni transformaciones por frame con setState.",
    "keyboard, aria-live, estados semánticos, fallback textual y prefers-reduced-motion conservan una ruta funcional equivalente.",
    "El planner incluye ingredientes, materiales, duración, preparación, alternativas gratis y económicas, casa, exterior, remoto, seguridad y consentimiento.",
  ],
});

export default m22Manifest;
