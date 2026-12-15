import { assertModuleManifest, type ModuleManifest } from "../types";

export type M10PlannerMode = "home" | "outdoors" | "remote";
export type M10ChecklistId = (typeof M10_CHECKLIST_STEPS)[number]["id"];
export type M10RestBoundaryId = (typeof M10_REST_BOUNDARIES)[number]["id"];

export const M10_CHECKLIST_STEPS = [
  {
    id: "clear-desk",
    label: "Despejar el escritorio",
    shortLabel: "Despejar",
    instruction: "Deja solo lo que necesitas para este momentito y guarda el resto fuera de alcance.",
  },
  {
    id: "set-picnic",
    label: "Extender la base de picnic",
    shortLabel: "Extender",
    instruction: "Cambia la superficie habitual por una manta, tela o espacio cómodo que ya tengan.",
  },
  {
    id: "choose-tools",
    label: "Elegir herramientas mínimas",
    shortLabel: "Elegir",
    instruction: "Lleva únicamente el equipo y los materiales que realmente usarán durante el bloque.",
  },
  {
    id: "set-boundary",
    label: "Acordar cuándo parar",
    shortLabel: "Parar",
    instruction: "Acuerden una señal para cerrar o hacer una pausa sin justificarte.",
  },
] as const;

export const M10_MODE_COPY: Record<
  M10PlannerMode,
  { label: string; description: string; cue: string }
> = {
  home: {
    label: "En casa",
    description: "Usen una mesa, balcón o rincón disponible y cambien solo lo necesario para que se sienta distinto.",
    cue: "La casa se convierte en un paisaje nuevo por un rato.",
  },
  outdoors: {
    label: "Al aire libre",
    description: "Elijan un espacio permitido y revisen directamente sus reglas, clima, sombra, conectividad y seguridad.",
    cue: "Si no hay conexión, elijan una tarea en papel. Si llueve, vuelvan a casa.",
  },
  remote: {
    label: "A distancia",
    description: "Cada persona arma su estación donde está y se conecta por el canal que ya usa, sin que la tarjeta comparta datos.",
    cue: "Dos escritorios distintos pueden compartir el mismo descanso.",
  },
};

export const M10_REST_BOUNDARIES = [
  {
    id: "short-pauses",
    label: "Pausas cortas acordadas",
    description: "Hacer una pausa breve cuando cualquiera la pida, sin esperar a terminar la tarea.",
  },
  {
    id: "clear-close",
    label: "Cierre claro",
    description: "Definir una hora o señal de cierre antes de empezar y respetarla aunque quede algo pendiente.",
  },
  {
    id: "no-timer",
    label: "Sin temporizador",
    description: "Trabajar sin reloj y usar una señal compartida para revisar cómo están y decidir si continúan.",
  },
] as const;

export const m10Manifest: ModuleManifest = assertModuleManifest({
  id: "M10",
  title: "Oficina temporal al aire libre",
  status: "ready",
  category: "Afuera",
  scene: "walk",
  copy: {
    promise: "Trabajar o crear desde otro paisaje, sin dejar el descanso para después.",
    hint: "Transforma un escritorio en un picnic de trabajo con un límite amable.",
  },
  palette: {
    accent: "#6aa98a",
    surface: "#eef5e9",
    ink: "#263b34",
  },
  interaction: "Un escritorio se transforma en picnic de trabajo al completar una lista de cuatro pasos y elegir un límite de descanso.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "checklist-active",
      "transforming",
      "picnic-ready",
      "rest-boundary-selected",
      "consent-pending",
      "proposal-prepared-local-only",
      "reduced-motion",
    ],
    primaryInteraction: "Completar en orden la transformación del escritorio y escoger el límite de descanso que cuidará el bloque.",
    reducedMotionFallback: "La transformación se comunica con estados, texto y controles explícitos; la escena queda disponible sin animación ni WebGL.",
  },
  planner: {
    ingredients: [
      "Una tarea creativa o de trabajo que quepa en un bloque acotado",
      "Agua, café o bebida que ya tengan disponible",
      "Una merienda opcional que puedan consumir con seguridad",
      "Una señal compartida para pedir pausa o cerrar",
    ],
    materials: [
      "Computador, cuaderno o herramienta principal",
      "Manta, tela o superficie estable",
      "Audífonos, cargador o protector solar solo si ya los necesitan",
      "Bolsa para residuos y protección básica para el equipo",
    ],
    duration: "45–90 minutos, según el límite que acuerden",
    preparation: [
      "Elegir una tarea concreta y pequeña; no convertir el momentito en una jornada completa.",
      "Revisar qué superficie, conexión, sombra y materiales están realmente disponibles.",
      "Seguir los cuatro pasos y elegir un límite de descanso antes de comenzar.",
      "Acordar cómo pedir una pausa, cambiar el plan o terminar sin presión.",
    ],
    freeAlternative: "Usar una hoja, lápiz y una bebida de casa; el picnic puede ser una pausa creativa sin pantalla.",
    economicAlternative: "Llevar lo que ya tengan y evitar compras específicas; una manta o toalla puede ser la base.",
    atHome: "Cambiar de habitación, balcón o rincón disponible; mantener libre el paso y cuidar cables, calor y postura.",
    outdoors: "Elegir un espacio permitido y verificado directamente; comprobar clima, sombra, ruido, conectividad y seguridad antes de instalarse.",
    remote: "Cada persona trabaja desde su lugar y abre el canal que ya usa; compartir solo lo que quiera y no enviar ubicación precisa.",
    safety: "Cuidar postura, exposición al sol, temperatura, hidratación, cables, equipo y alimentos; no instalarse en un lugar inseguro ni asumir que una conexión o permiso existe.",
    consent: "Ambas personas acuerdan la tarea, el modo y el límite. Cualquiera puede pausar, cambiar de modalidad o decir que no sin explicar más.",
  },
  acceptance: [
    "M10 está listo para la demo local y no afirma que exista un lugar, permiso, precio, conexión o disponibilidad.",
    "La lista incluye cuatro pasos distintos y solo permite avanzar en el orden definido.",
    "La escena muestra el escritorio y su transformación en picnic mediante SVG y animación GSAP sobre refs, sin actualizar transformaciones con setState por frame.",
    "Casa, exterior y remoto cambian el contexto visible y explican sus límites sin compartir datos con terceros.",
    "Cambiar de modalidad o de límite requiere volver a confirmar el acuerdo. El usuario puede escoger un límite de descanso explícito; no se crea un temporizador ni se promete una notificación automática.",
    "El planner contiene ingredientes, materiales, duración, preparación, alternativas, casa, exterior, remoto, seguridad y consentimiento.",
    "La experiencia tiene fallback textual, estados semánticos, controles de teclado y una ruta equivalente con prefers-reduced-motion.",
    "La propuesta final solo se muestra en la tarjeta y no compra, reserva, contacta ni confirma una redención real.",
  ],
});

export function getNextM10Step(
  completed: readonly M10ChecklistId[],
): M10ChecklistId | null {
  return M10_CHECKLIST_STEPS[completed.length]?.id ?? null;
}

export function canCompleteM10Step(
  completed: readonly M10ChecklistId[],
  candidate: M10ChecklistId,
): boolean {
  return getNextM10Step(completed) === candidate;
}

export type M10SemanticState =
  | "idle"
  | "checklist-active"
  | "transforming"
  | "picnic-ready"
  | "rest-boundary-selected"
  | "consent-pending"
  | "proposal-prepared-local-only";

export function getM10SemanticState(input: {
  completedCount: number;
  checklistCount: number;
  restBoundarySelected: boolean;
  consent: boolean;
  prepared: boolean;
}): M10SemanticState {
  if (input.prepared) return "proposal-prepared-local-only";
  if (input.completedCount === 0) return "idle";
  if (input.completedCount < input.checklistCount) return "checklist-active";
  if (!input.restBoundarySelected) return "picnic-ready";
  if (!input.consent) return "consent-pending";
  return "rest-boundary-selected";
}
