import { assertModuleManifest, type ModuleManifest } from "../types";

export type M20TaskId = (typeof M20_TASKS)[number]["id"];
export type M20Mode = "individual" | "accompanied";
export type M20ContextMode = "home" | "outdoors" | "remote";
export type M20TimeLimit = (typeof M20_TIME_LIMITS)[number];

export type M20Task = {
  id: "tidy" | "meal" | "laundry" | "paperwork";
  label: string;
  description: string;
  steps: readonly string[];
  safety: string;
};

export const M20_TASKS = [
  {
    id: "tidy" as const,
    label: "Despejar un rincón",
    description: "Convertir una esquina difícil en un espacio respirable.",
    steps: [
      "Elegir una superficie pequeña y retirar solo lo que estorba",
      "Separar guardar, reciclar o dejar para después",
      "Dejar la superficie libre y cerrar la tarea sin perseguir la perfección",
    ],
    safety: "No mover objetos ajenos, pesados o peligrosos sin preguntar y sin ayuda segura.",
  },
  {
    id: "meal" as const,
    label: "Preparar algo sencillo",
    description: "Poner una comida o bebida fácil al alcance de quien la necesita.",
    steps: [
      "Elegir una receta conocida y reunir lo que ya tienen",
      "Preparar una parte segura de la comida o bebida",
      "Servir, guardar lo sobrante y dejar la cocina en un cierre razonable",
    ],
    safety: "Agua caliente, cuchillos, fuego y alergias requieren atención; cambia de tarea si algo no se siente seguro.",
  },
  {
    id: "laundry" as const,
    label: "Poner al día una carga",
    description: "Hacer pequeña una montaña de ropa sin cargarla en solitario.",
    steps: [
      "Reunir y separar solo la ropa que cabe en una carga",
      "Ponerla a lavar o dejarla lista para el siguiente paso",
      "Tender, doblar o reservar un lugar claro para guardarla",
    ],
    safety: "No levantar canastas pesadas ni mezclar productos sin revisar sus etiquetas.",
  },
  {
    id: "paperwork" as const,
    label: "Ordenar un pendiente",
    description: "Dar un primer paso visible a un trámite o pila de papeles.",
    steps: [
      "Reunir únicamente los documentos del pendiente elegido",
      "Separar revisar, completar y archivar sin enviar nada todavía",
      "Anotar el siguiente paso y guardar la información con cuidado",
    ],
    safety: "No compartir contraseñas, identificaciones, datos bancarios ni documentos con esta tarjeta.",
  },
] as const satisfies readonly M20Task[];

export const M20_TIME_LIMITS = [15, 30, 60] as const;

export const M20_MODE_COPY: Record<M20Mode, { label: string; description: string }> = {
  individual: {
    label: "Lo hago yo",
    description: "La tarea se queda en manos de una persona; nadie tiene que estar disponible para que el plan funcione.",
  },
  accompanied: {
    label: "Con manos extra",
    description: "Otra persona puede tomar un paso solo si lo acepta en persona; esta tarjeta no contacta ni asigna obligaciones.",
  },
};

export const M20_CONTEXT_COPY: Record<M20ContextMode, { label: string; description: string }> = {
  home: {
    label: "En casa",
    description: "Elijan una superficie pequeña, despejen el paso y dejen a mano solo lo necesario.",
  },
  outdoors: {
    label: "En exterior",
    description: "Usen un lugar permitido y conocido; revisen clima, tránsito, peso y accesibilidad antes de empezar.",
  },
  remote: {
    label: "A distancia",
    description: "Cada persona puede completar un paso desde su espacio por el canal que ya use; este módulo no sincroniza ni envía mensajes.",
  },
};

export type M20Phase =
  | "idle"
  | "task-selected"
  | "mode-selected"
  | "checklist-in-progress"
  | "ready-to-close"
  | "completed"
  | "reduced-motion";

export const m20Manifest: ModuleManifest = assertModuleManifest({
  id: "M20",
  title: "Un par de manos extra",
  status: "planned",
  category: "Ayuda",
  scene: "help",
  copy: {
    promise: "Pedir u ofrecer ayuda concreta para una tarea breve, sin cargar a nadie.",
    hint: "Elige una necesidad, acuerda un límite y cierra con un gracias.",
  },
  palette: {
    accent: "#e08d67",
    surface: "#fff4e9",
    ink: "#303536",
  },
  interaction: "Elegir una tarea, marcar un checklist local con un límite de tiempo, seleccionar si se hace a solas o acompañado y cerrarla con consentimiento revocable y agradecimiento.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "task-selected",
      "mode-selected",
      "consent-pending",
      "checklist-in-progress",
      "ready-to-close",
      "completed",
      "reduced-motion",
    ],
    primaryInteraction: "Elegir una necesidad concreta, escoger un límite y modo, confirmar consentimiento, completar los pasos y cerrar con un agradecimiento local.",
    reducedMotionFallback: "La escena queda estática y las manos, pasos, límites, consentimiento y cierre se comunican con controles de teclado, texto visible y aria-live.",
  },
  planner: {
    ingredients: [
      "Una tarea concreta que quepa en el tiempo elegido",
      "Tres pasos observables, no una promesa de resolverlo todo",
      "Una frase para pedir ayuda o agradecerla sin presión",
    ],
    materials: [
      "Los objetos que la tarea ya requiera",
      "Papel y lápiz o una nota local, opcional",
      "Guantes, paño u otro apoyo de protección solo si ya saben usarlo",
    ],
    duration: "15, 30 o 60 minutos; detenerse al llegar al límite acordado también cuenta",
    preparation: [
      "Nombrar una sola necesidad y hacerla lo bastante pequeña para empezar.",
      "Elegir el límite de tiempo antes de repartir pasos o expectativas.",
      "Preguntar si la otra persona quiere acompañar; decir que no siempre es válido.",
      "Definir qué significa cerrar y dejar un minuto final para agradecer.",
    ],
    freeAlternative: "Usar papel, objetos disponibles y una conversación breve; no hace falta comprar nada ni usar una app.",
    economicAlternative: "Reducir la tarea a una superficie o carga y reutilizar materiales disponibles, sin asumir gastos de otra persona.",
    atHome: "Trabajar en una zona pequeña, mantener libre el paso y dejar la herramienta o el objeto pesado para quien pueda hacerlo con seguridad.",
    outdoors: "Escoger un lugar permitido y conocido, revisar el clima y no transportar ni manipular objetos que excedan la capacidad de quien ayuda.",
    remote: "Cada persona completa un paso desde su espacio y comparte solo lo que quiera por un canal existente; no se comparte ubicación ni se crea sincronización.",
    safety: "Parar ante dolor, riesgo, químicos, fuego, objetos pesados, información sensible o desacuerdo. No mover pertenencias ajenas ni hacer tareas peligrosas por demostrar ayuda.",
    consent: "La ayuda es específica, voluntaria y revocable. Cada persona puede pausar, cambiar de tarea o retirarse sin explicar por qué; cerrar aquí no envía nada.",
  },
  acceptance: [
    "La persona puede elegir entre cuatro necesidades concretas, cada una con tres pasos observables y un límite de seguridad.",
    "El módulo permite seleccionar 15, 30 o 60 minutos y los modos individual o acompañado sin asumir disponibilidad de otra persona.",
    "El checklist se puede completar con controles de teclado y solo permite cerrarse con todos los pasos marcados y consentimiento vigente.",
    "El consentimiento es explícito y revocable; retirarlo desmarca el checklist y reabre la propuesta sin enviar mensajes ni sincronizar datos.",
    "La escena usa Momo y Pipo como SVG vectorial, animación decorativa sobre refs GSAP, estados semánticos, aria-live y fallback textual equivalente.",
    "La ruta prefers-reduced-motion conserva todas las acciones y hace innecesario cualquier movimiento para comprender o finalizar la experiencia.",
    "El cierre muestra un agradecimiento local y no crea cuentas, contactos, reservas, compras, pagos ni redención backend.",
    "El planner incluye materiales, duración, preparación, alternativas gratis y económicas, casa, exterior, remoto, seguridad y consentimiento.",
  ],
});

export function getM20Task(id: string): M20Task | undefined {
  return M20_TASKS.find((task) => task.id === id);
}

export function toggleM20Step(
  completed: readonly number[],
  stepIndex: number,
  totalSteps: number,
): number[] {
  if (stepIndex < 0 || stepIndex >= totalSteps) return [...completed];
  return completed.includes(stepIndex)
    ? completed.filter((index) => index !== stepIndex)
    : [...completed, stepIndex].sort((a, b) => a - b);
}

export function canCompleteM20Step(
  completed: readonly number[],
  candidate: number,
  totalSteps: number,
  consent: boolean,
): boolean {
  return consent && candidate >= 0 && candidate < totalSteps && !completed.includes(candidate);
}

export function canCloseM20(input: {
  task: M20Task | undefined;
  completedCount: number;
  mode: M20Mode | undefined;
  timeLimit: M20TimeLimit | undefined;
  consent: boolean;
}): boolean {
  return Boolean(
    input.task &&
      input.completedCount === input.task.steps.length &&
      input.mode &&
      input.timeLimit &&
      input.consent,
  );
}

export function getM20SemanticState(input: {
  taskSelected: boolean;
  modeSelected: boolean;
  completedCount: number;
  totalSteps: number;
  consent: boolean;
  closed: boolean;
  reducedMotion: boolean;
}): M20Phase | "consent-pending" {
  if (input.closed) return "completed";
  if (input.reducedMotion) return "reduced-motion";
  if (!input.taskSelected) return "idle";
  if (!input.modeSelected) return "task-selected";
  if (!input.consent) return "consent-pending";
  if (input.completedCount === input.totalSteps && input.totalSteps > 0) return "ready-to-close";
  if (input.completedCount > 0) return "checklist-in-progress";
  return "mode-selected";
}

export default m20Manifest;
