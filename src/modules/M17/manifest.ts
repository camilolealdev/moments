import type { ModuleManifest } from "../types";
import { assertModuleManifest } from "../types";

export type M17Phase =
  | "idle"
  | "task-selected"
  | "steps-divided"
  | "help-offered"
  | "checklist-in-progress"
  | "completed";

export type M17HelpMode = "individual" | "voluntary-help";
export type M17ContextMode = "home" | "outdoors" | "remote";
export type M17Assignee = "me" | "volunteer-a" | "volunteer-b";

export type M17Task = {
  id: "laundry" | "dishes" | "tidy" | "paperwork" | "groceries";
  title: string;
  promise: string;
  steps: readonly string[];
  safety: string;
};

export const M17_TASKS: readonly M17Task[] = [
  {
    id: "laundry",
    title: "Poner al día la ropa",
    promise: "Convertir una montaña de ropa en pasos pequeños.",
    steps: ["Reunir y separar la ropa", "Poner una carga o tender lo que ya esté limpio", "Doblar o dejar listo un lugar para guardar"],
    safety: "No cargar canastas pesadas a solas ni mezclar productos de limpieza sin revisar sus etiquetas.",
  },
  {
    id: "dishes",
    title: "Dejar la cocina respirando",
    promise: "Compartir la limpieza sin que una persona se quede con todo.",
    steps: ["Retirar restos y dejar remojando lo necesario", "Lavar o cargar los platos con cuidado", "Secar, guardar y limpiar la superficie"],
    safety: "Manipular cuchillos, agua caliente y vidrios solo si la persona se siente segura; se puede pedir otra tarea.",
  },
  {
    id: "tidy",
    title: "Despejar un rincón",
    promise: "Hacer habitable un pequeño espacio, sin intentar resolver toda la casa.",
    steps: ["Elegir un área que quepa en una hora", "Separar guardar, donar o reciclar", "Dejar una superficie libre y sacar solo lo acordado"],
    safety: "No mover objetos peligrosos, documentos o pertenencias de otra persona sin preguntarle primero.",
  },
  {
    id: "paperwork",
    title: "Ordenar un pendiente de papeles",
    promise: "Dar un primer paso visible a ese trámite que pesa.",
    steps: ["Reunir únicamente los papeles del pendiente elegido", "Separar revisar, completar y archivar", "Anotar el siguiente paso sin enviar nada desde aquí"],
    safety: "No compartir contraseñas, documentos, números de identificación ni información financiera; pedir apoyo profesional si hace falta.",
  },
  {
    id: "groceries",
    title: "Armar una lista de compras",
    promise: "Quitarle ruido a una diligencia cotidiana.",
    steps: ["Revisar qué ya hay y qué falta", "Ordenar una lista breve por zonas o prioridad", "Dejar definido quién compra, cuándo y con qué límite"],
    safety: "No asumir dinero, transporte ni disponibilidad de otra persona; cada participante puede decir que no.",
  },
] as const;

export const M17_CONTEXT_COPY: Record<M17ContextMode, { label: string; description: string }> = {
  home: {
    label: "En casa",
    description: "Elijan una zona pequeña, retiren obstáculos y acuerden qué significa terminar antes de empezar.",
  },
  outdoors: {
    label: "Al aire libre",
    description: "Para una tarea exterior, elijan un lugar permitido, revisen el clima y no carguen ni manipulen objetos inseguros.",
  },
  remote: {
    label: "A distancia",
    description: "Cada persona puede hacer un paso desde su espacio y contar el avance por el canal que ya prefieran; esta tarjeta no sincroniza ni envía nada.",
  },
};

export const M17_ASSIGNEE_COPY: Record<M17Assignee, string> = {
  me: "Yo",
  "volunteer-a": "Voluntario A",
  "volunteer-b": "Voluntario B",
};

export function getM17Task(id: string): M17Task | undefined {
  return M17_TASKS.find((task) => task.id === id);
}

export function toggleM17Step(completed: readonly number[], stepIndex: number): number[] {
  return completed.includes(stepIndex)
    ? completed.filter((index) => index !== stepIndex)
    : [...completed, stepIndex].sort((a, b) => a - b);
}

export function assignM17Step(
  assignments: Readonly<Record<number, M17Assignee | undefined>>,
  stepIndex: number,
  assignee: M17Assignee,
): Record<number, M17Assignee> {
  const next: Record<number, M17Assignee> = {};
  Object.entries(assignments).forEach(([key, value]) => {
    if (value) next[Number(key)] = value;
  });
  next[stepIndex] = assignee;
  return next;
}

export function canCloseM17Checklist(input: {
  task: M17Task | undefined;
  completedSteps: readonly number[];
  consent: boolean;
}): boolean {
  return Boolean(input.task && input.consent && input.completedSteps.length === input.task.steps.length);
}

export function getM17SemanticState(input: {
  phase: M17Phase;
  taskSelected: boolean;
  helpMode: M17HelpMode;
  completedCount: number;
  totalSteps: number;
  consent: boolean;
  reducedMotion: boolean;
  closed: boolean;
}): string {
  if (input.closed) return "completed";
  if (!input.taskSelected) return "idle";
  if (!input.consent) return "consent-pending";
  if (input.reducedMotion) return "reduced-motion";
  if (input.completedCount === input.totalSteps && input.totalSteps > 0) return "checklist-ready-to-close";
  if (input.helpMode === "voluntary-help") return "help-offered";
  if (input.completedCount > 0) return "checklist-in-progress";
  if (input.phase === "steps-divided") return "steps-divided";
  return "task-selected";
}

export const m17Manifest: ModuleManifest = assertModuleManifest({
  id: "M17",
  title: "Esa tarea que nadie quiere hacer",
  status: "planned",
  category: "Ayuda",
  scene: "help",
  copy: {
    promise: "Una hora de ayuda concreta, repartida sin cargar a nadie.",
    hint: "Elige una tarea, divide los pasos y acuerden quién quiere ayudar.",
  },
  palette: {
    accent: "#e19b61",
    surface: "#fff5e5",
    ink: "#253d33",
  },
  interaction: "La persona elige una tarea doméstica o pendiente, reparte sus pasos de forma local y cierra una checklist con consentimiento explícito.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "task-selected",
      "steps-divided",
      "consent-pending",
      "help-offered",
      "checklist-in-progress",
      "checklist-ready-to-close",
      "completed",
      "reduced-motion",
    ],
    primaryInteraction: "Elegir una tarea, asignar cada paso a la persona que voluntariamente lo toma, marcar el checklist y cerrar solo después de confirmar el consentimiento.",
    reducedMotionFallback: "La escena queda estática y todos los pasos, asignaciones y estados se comunican con controles de teclado, texto visible y aria-live.",
  },
  planner: {
    ingredients: [
      "Una tarea concreta que pueda caber en un bloque pequeño",
      "Tres pasos observables para empezar sin resolverlo todo",
      "Una definición amable de qué significa terminar",
    ],
    materials: [
      "Lo que la tarea ya requiera, sin comprar herramientas nuevas",
      "Papel o una nota local para la checklist, opcional",
      "Guantes, paño u otro elemento de protección solo si ya lo tienen y saben usarlo",
    ],
    duration: "20–60 minutos; detenerse al llegar al límite acordado también cuenta como cierre",
    preparation: [
      "Elegir una sola tarea y hacerla lo bastante pequeña para poder terminarla.",
      "Dividirla en pasos que se puedan ver y asignar, sin repartir obligaciones por sorpresa.",
      "Preguntar quién quiere tomar cada paso; también es válido elegir la opción individual.",
      "Acordar una pausa, un límite de tiempo y cómo se reconocerá el trabajo terminado.",
    ],
    freeAlternative: "Usar papel, objetos que ya estén en casa y una conversación breve para dividir la tarea; no hace falta comprar nada ni usar una app.",
    economicAlternative: "Reducir la tarea a una zona o carga y reutilizar materiales disponibles, sin contratar servicios ni asumir gastos de otra persona.",
    atHome: "Trabajar en una habitación o superficie pequeña, dejando libre el paso y manteniendo a la vista qué parte ya está hecha.",
    outdoors: "Convertirlo en una tarea exterior permitida, como recoger un espacio propio; revisar clima, superficie y peso antes de comenzar.",
    remote: "Cada persona puede completar un paso desde su espacio y compartir el avance por un canal que ya use; este módulo no sincroniza ni envía mensajes.",
    safety: "No mover cargas, químicos, herramientas, documentos o pertenencias ajenas sin acuerdo. Parar ante dolor, riesgo, angustia o desacuerdo; pedir ayuda profesional cuando la tarea lo requiera.",
    consent: "La ayuda es voluntaria, específica y revocable. Nadie tiene que explicar por qué dice que no, y cerrar la checklist no envía mensajes, contrata servicios ni obliga a continuar.",
  },
  acceptance: [
    "El módulo permite elegir entre varias tareas concretas y dividir la elegida en tres pasos observables.",
    "Cada paso puede asignarse localmente a Yo, Voluntario A o Voluntario B, sin contactar, sincronizar ni crear cuentas.",
    "Existe una opción individual que no presupone ayuda de otra persona y una opción de ayuda voluntaria con consentimiento explícito.",
    "El checklist solo puede cerrarse cuando todos los pasos están marcados y el consentimiento sigue vigente; el consentimiento puede revocarse.",
    "La escena usa personajes SVG del universo Momentitos, animación decorativa sobre refs GSAP, estados semánticos, teclado, aria-live y fallback textual equivalente.",
    "La ruta prefers-reduced-motion conserva todas las acciones y hace innecesario cualquier movimiento para entender o completar la tarea.",
    "El planner incluye materiales, duración, preparación, alternativas gratis y económicas, casa, exterior, remoto, seguridad y consentimiento.",
  ],
});

export default m17Manifest;
