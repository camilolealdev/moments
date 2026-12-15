import { assertModuleManifest, type ModuleManifest } from "../types";

export type M13PlannerMode = "home" | "outdoors" | "remote";
export type M13ConversationPromptId = "arrival" | "small-win" | "soft-close";

export type M13Draft = {
  from: string;
  to: string;
  note: string;
};

export type M13ConversationPrompt = {
  id: M13ConversationPromptId;
  label: string;
  invitation: string;
  bubble: string;
};

export const M13_FIELD_LIMITS = {
  name: 40,
  note: 180,
} as const;

export const M13_SESSION_SECONDS = 20 * 60;

export const M13_CONVERSATION_PROMPTS: readonly M13ConversationPrompt[] = [
  {
    id: "arrival",
    label: "Llegar",
    invitation: "Tómense un respiro y cuenten cómo llegan, sin tener que arreglar nada todavía.",
    bubble: "¿Qué te gustaría soltar por un rato?",
  },
  {
    id: "small-win",
    label: "Pequeña victoria",
    invitation: "Compartan algo pequeño que haya salido mejor de lo esperado, aunque parezca mínimo.",
    bubble: "¿Qué salió un poquito mejor de lo esperado?",
  },
  {
    id: "soft-close",
    label: "Cierre suave",
    invitation: "Cierren con una intención liviana, sin convertirla en una tarea ni en una promesa.",
    bubble: "¿Qué te gustaría llevarte de esta conversación?",
  },
] as const;

export const M13_MODE_COPY: Record<M13PlannerMode, { label: string; description: string }> = {
  home: {
    label: "En casa",
    description: "Busquen un rincón cómodo, silencien lo que no necesiten y dejen una salida fácil si alguien quiere pausar.",
  },
  outdoors: {
    label: "Al aire libre",
    description: "Elijan un lugar permitido y seguro; revisen directamente clima, ruido, sombra y condiciones antes de quedarse.",
  },
  remote: {
    label: "A distancia",
    description: "Cada persona usa el canal que ya conoce por su cuenta; esta tarjeta no abre llamadas, no pide permisos y no comparte datos.",
  },
};

export const m13Manifest: ModuleManifest = assertModuleManifest({
  id: "M13",
  title: "Una llamada sin mirar la hora",
  status: "ready",
  category: "Conectar",
  scene: "call",
  copy: {
    promise: "Un rato para escucharse sin convertir la conversación en otra cosa que cumplir.",
    hint: "Deja que las burbujas marquen el ritmo y que el reloj cuide el cierre.",
  },
  palette: {
    accent: "#8b78c9",
    surface: "#f4efff",
    ink: "#30294a",
  },
  interaction: "Personalizar una invitación local, iniciar un temporizador amable y revelar tres burbujas de conversación en orden.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "personalized",
      "ritual-ready",
      "timer-running",
      "conversation-unfolding",
      "timer-paused",
      "consent-pending",
      "ready-local-only",
      "reduced-motion",
    ],
    primaryInteraction: "Comenzar un espacio de conversación local y avanzar por preguntas suaves mientras el temporizador acompaña sin exigir una hora exacta.",
    reducedMotionFallback: "Las burbujas aparecen mediante botones y texto visible; el temporizador y todos sus controles funcionan sin animación ni WebGL.",
  },
  planner: {
    ingredients: [
      "Dos personas con disponibilidad emocional para escucharse un rato",
      "Tres preguntas suaves, usadas solo si les sirven",
      "Un límite de tiempo acordado, con permiso para terminar antes",
      "Agua o una bebida que ya tengan disponible",
    ],
    materials: [
      "Dos dispositivos o un canal de llamada que ya conozcan, si están a distancia",
      "Audífonos opcionales y cargador solo si ya los necesitan",
      "Un lugar cómodo con una salida fácil para pausar",
      "Papel o notas locales únicamente si quieren recordar una idea",
    ],
    duration: "20 minutos como guía. Pueden terminar antes.",
    preparation: [
      "Preguntar si este es un buen momento y acordar que cualquiera puede pausar o terminar.",
      "Elegir casa, exterior o remoto sin compartir ubicación precisa con la tarjeta.",
      "Iniciar el temporizador solo cuando ambas personas estén listas y revelar una burbuja a la vez.",
      "Cerrar cuando el cuerpo o la conversación lo pidan; no hace falta completar las tres preguntas.",
    ],
    freeAlternative: "Conversar sin dispositivos ni temporizador: una pregunta, una escucha y un cierre acordado.",
    economicAlternative: "Usar el teléfono y el lugar que ya tienen; no comprar equipo, suscripciones ni bebidas especiales.",
    atHome: "Preparar una esquina tranquila y mantener libre el paso; el silencio o una pausa también cuentan como compañía.",
    outdoors: "Elegir un sitio permitido, visible y seguro; cuidar ruido, clima, privacidad, batería y la posibilidad de retirarse.",
    remote: "Usen el canal que ya conocen. Si se corta la conexión, acuerden otro momento o retomen por escrito. La tarjeta no inicia llamadas.",
    safety: "No grabar, no compartir datos sensibles, proteger la privacidad del lugar y pausar si aparece cansancio, incomodidad o riesgo.",
    consent: "Ambas personas aceptan la conversación de forma explícita; cualquiera puede no responder, cambiar la pregunta o decir que no sin justificarlo.",
  },
  acceptance: [
    "M13 está listo para la demo local y describe una experiencia local sin prometer una llamada, disponibilidad, canal o conexión real.",
    "La escena muestra dos personajes vectoriales, burbujas de conversación y un temporizador amable usando SVG/CSS como ruta base.",
    "Las tres burbujas se revelan en orden mediante controles explícitos; la tarjeta no graba, no envía mensajes y no solicita permisos de micrófono o cámara.",
    "El temporizador regresivo puede iniciar, pausar y reiniciar sin forzar una hora exacta; terminar antes siempre es una opción válida.",
    "La experiencia incluye estados semánticos para personalización, inicio, conversación, pausa, consentimiento y propuesta local.",
    "El planner contiene ingredientes, materiales, duración, preparación, alternativas, casa, exterior, remoto, seguridad y consentimiento.",
    "La ruta de reduced-motion conserva toda la información y las acciones como texto y controles accesibles sin depender de animaciones.",
    "La propuesta se puede preparar sin agotar el reloj ni abrir las tres preguntas. Se queda en la tarjeta y comunica que no se contactó a nadie ni se inició una llamada desde la tarjeta.",
  ],
});

export function normalizeM13Text(value: string, maxLength: number): string {
  return value
    .normalize("NFKC")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function isM13Personalized(draft: M13Draft): boolean {
  return normalizeM13Text(draft.from, M13_FIELD_LIMITS.name).length >= 2
    && normalizeM13Text(draft.to, M13_FIELD_LIMITS.name).length >= 2;
}

export function getNextM13Prompt(
  revealed: readonly M13ConversationPromptId[],
): M13ConversationPromptId | null {
  return M13_CONVERSATION_PROMPTS[revealed.length]?.id ?? null;
}

export function canRevealM13Prompt(
  revealed: readonly M13ConversationPromptId[],
  candidate: M13ConversationPromptId,
): boolean {
  return getNextM13Prompt(revealed) === candidate;
}

export function formatM13Timer(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds % 60;
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

export type M13SemanticState =
  | "idle"
  | "personalized"
  | "ritual-ready"
  | "timer-running"
  | "conversation-unfolding"
  | "timer-paused"
  | "consent-pending"
  | "ready-local-only";

export function getM13SemanticState(input: {
  personalized: boolean;
  active: boolean;
  paused: boolean;
  revealedCount: number;
  promptCount: number;
  consent: boolean;
  prepared: boolean;
}): M13SemanticState {
  if (input.prepared) return "ready-local-only";
  if (!input.personalized) return "idle";
  if (!input.active && input.paused) return "timer-paused";
  if (!input.active && input.revealedCount === 0) return "personalized";
  if (!input.active && input.revealedCount >= input.promptCount && !input.consent) return "consent-pending";
  if (input.active && input.revealedCount > 0) return "conversation-unfolding";
  if (input.active) return "timer-running";
  return "ritual-ready";
}
