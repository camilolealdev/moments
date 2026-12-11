import type { ModuleManifest } from "../types";
import { assertModuleManifest } from "../types";

export const M09_MODES = [
  {
    id: "theater",
    label: "Sala de cine",
    description: "La entrada queda lista para acordar la función real entre ustedes.",
  },
  {
    id: "home",
    label: "Película en casa",
    description: "Una función casera usando lo que ya tengan disponible.",
  },
] as const;

export type M09ModeId = (typeof M09_MODES)[number]["id"];

export type M09TicketDraft = {
  from: string;
  to: string;
  title: string;
  city: string;
  mode: M09ModeId;
  note: string;
};

export type M09SemanticState =
  | "idle"
  | "personalized"
  | "curtains_open"
  | "home_alternative"
  | "consent_given"
  | "ready_to_watch";

export const M09_FIELD_LIMITS = {
  name: 60,
  title: 100,
  city: 80,
  note: 180,
} as const;

/** Normalize user-entered copy before it is displayed or used in a search URL. */
export function normalizeM09Text(value: string, maxLength: number = M09_FIELD_LIMITS.note): string {
  return value
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength)
    .trim();
}

export function isM09Personalized(draft: Pick<M09TicketDraft, "from" | "to" | "title">): boolean {
  return [draft.from, draft.to, draft.title].every((value) => normalizeM09Text(value, M09_FIELD_LIMITS.title).length >= 2);
}

export function getM09SemanticState(input: {
  personalized: boolean;
  curtainsOpen: boolean;
  mode: M09ModeId;
  consented: boolean;
  ready: boolean;
}): M09SemanticState {
  if (input.ready) return "ready_to_watch";
  if (input.consented) return "consent_given";
  if (input.curtainsOpen) return input.mode === "home" ? "home_alternative" : "curtains_open";
  if (input.personalized) return "personalized";
  return "idle";
}

/** Build an allowlisted, read-only search URL. It never asserts that a show exists. */
export function buildM09CinemaSearchUrl(city: string): string | null {
  const normalizedCity = normalizeM09Text(city, M09_FIELD_LIMITS.city);
  if (normalizedCity.length < 2) return null;
  return `https://www.google.com/search?q=${encodeURIComponent(`cartelera cine ${normalizedCity}`)}`;
}

export function getM09TicketCopy(draft: Pick<M09TicketDraft, "from" | "to" | "title" | "mode">): string {
  const title = normalizeM09Text(draft.title, M09_FIELD_LIMITS.title) || "una película por elegir";
  const recipient = normalizeM09Text(draft.to, M09_FIELD_LIMITS.name) || "tu persona favorita";
  const mode = draft.mode === "home" ? "en casa" : "en sala, si encuentran una función que les sirva";
  return `Entrada para ${recipient}: ${title}, ${mode}.`;
}

export const m09Manifest: ModuleManifest = assertModuleManifest({
  id: "M09",
  title: "Nos vemos en los créditos",
  status: "planned",
  category: "Tiempo compartido",
  scene: "custom",
  copy: {
    promise: "Una película, dos entradas y tiempo para quedarse hasta los créditos.",
    hint: "Personaliza la invitación y elige entre sala o función en casa.",
  },
  palette: {
    accent: "#5d76c7",
    surface: "#fff5e5",
    ink: "#253d33",
  },
  interaction: "Las cortinas se abren para revelar dos entradas personalizadas y una alternativa de película en casa.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: ["idle", "personalized", "curtains_open", "home_alternative", "consent_given", "ready_to_watch"],
    primaryInteraction: "Escribir una invitación, elegir sala o casa, abrir las cortinas y confirmar consentimiento antes de dejarla lista.",
    reducedMotionFallback: "Las cortinas cambian de estado sin desplazamiento y las entradas se describen en texto visible.",
  },
  planner: {
    ingredients: [
      "Un título que ambas personas quieran ver o elegir juntas",
      "Crispetas, snack o bebida opcional, según lo que ya tengan",
      "Una dedicatoria breve y personal, sin datos que deban viajar a terceros",
    ],
    materials: [
      "Dos entradas digitales simbólicas o una pantalla para la función en casa",
      "Celular o computador para mostrar la invitación",
      "Manta, sillas o cojines opcionales para estar cómodos",
    ],
    duration: "2–3 horas, según la película y el tiempo que quieran compartir",
    preparation: [
      "Elegir o proponer un título sin asumir que ya existe una función disponible",
      "Personalizar quién invita, quién recibe y la dedicatoria",
      "Si es en sala, confirmar directamente cartelera, horario, precio, accesibilidad y disponibilidad",
      "Si es en casa, revisar qué plataforma, archivo o medio ya tienen disponible",
      "Preguntar si la otra persona quiere el plan y acordar fecha y lugar",
    ],
    freeAlternative: "Ver una película que ya esté disponible en casa, en televisión abierta o en una biblioteca legal; también pueden leer una escena juntos.",
    economicAlternative: "Elegir una función o recurso que ya tengan y llevar agua o snacks de casa, sin prometer precios ni cupos.",
    atHome: "Apagar notificaciones, preparar el espacio y decidir juntos si quieren conversar durante la película o al final.",
    outdoors: "Si eligen una función al aire libre, confirmar directamente el lugar, clima, horario, accesibilidad y reglas del evento.",
    remote: "Ver la misma película desde cada casa si ambos tienen acceso legal y coordinar el inicio por llamada o chat privado.",
    safety: "Revisar clasificación, sensibilidad al ruido o a la luz, accesibilidad y restricciones alimentarias. La tarjeta no sustituye información oficial ni garantiza que una función sea adecuada.",
    consent: "La persona invitada puede aceptar, cambiar la película, elegir casa o decir que no; preparar la tarjeta no reserva, compra ni contacta a nadie.",
  },
  acceptance: [
    "El módulo permite personalizar remitente, destinatario, película y dedicatoria sin enviar esos datos a terceros.",
    "Las cortinas SVG se abren con una animación GSAP controlada por refs y revelan dos entradas simbólicas con el copy elegido.",
    "La persona puede elegir sala de cine o película en casa; la alternativa doméstica funciona sin cartelera ni disponibilidad externa.",
    "La entrada no afirma una función existente: la sala muestra una búsqueda opcional y exige confirmar los datos directamente.",
    "El botón de preparación exige personalización, cortinas abiertas y consentimiento explícito; la redención permanece simulada y local.",
    "El planner muestra ingredientes, materiales, duración, preparación, alternativas, casa, exterior, remoto, seguridad y consentimiento.",
    "La escena tiene fallback textual visible, estados semánticos anunciados y una ruta equivalente con prefers-reduced-motion.",
    "El módulo permanece planned hasta integrarse al catálogo y a una frontera de redención real.",
  ],
});

export default m09Manifest;
