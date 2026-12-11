import { assertModuleManifest, type ModuleManifest } from "../types";

export type M18Mode = "home" | "outdoors" | "remote";
export type M18ErrandId = (typeof M18_ERRANDS)[number]["id"];
export type M18ChecklistId = (typeof M18_CHECKLIST_STEPS)[number]["id"];

export const M18_ERRANDS = [
  {
    id: "essential" as const,
    label: "Resolver algo necesario",
    description: "Una diligencia cotidiana que ya saben que necesitan hacer.",
    cue: "La compañía ayuda a que lo necesario pese un poco menos.",
  },
  {
    id: "pickup-dropoff" as const,
    label: "Recoger o entregar algo",
    description: "Un encargo concreto, sin asumir quién lo recibe ni dónde.",
    cue: "Una salida breve también puede tener un cómplice.",
  },
  {
    id: "paperwork" as const,
    label: "Hacer un trámite sencillo",
    description: "Ordenar papeles o completar un paso que ustedes ya conocen.",
    cue: "Se prepara lo mínimo y se deja espacio para pedir una pausa.",
  },
  {
    id: "care-run" as const,
    label: "Hacer una salida de cuidado",
    description: "Salir por algo que ayude a cuidar el día, sin convertirlo en una obligación.",
    cue: "El plan puede cambiar si el cuerpo o el contexto lo piden.",
  },
] as const;

export const M18_CHECKLIST_STEPS = [
  {
    id: "name-errand" as const,
    label: "Nombrar la diligencia",
    shortLabel: "Nombrar",
    instruction: "Elijan una diligencia concreta y suficientemente pequeña para este momentito.",
  },
  {
    id: "gather-essentials" as const,
    label: "Reunir lo mínimo",
    shortLabel: "Preparar",
    instruction: "Pongan a mano solo los documentos, objetos o apoyos que ya saben que necesitan.",
  },
  {
    id: "sketch-route" as const,
    label: "Dibujar una ruta simple",
    shortLabel: "Trazar",
    instruction: "Piensen en salida, paso, destino genérico y regreso; no hace falta compartir una ubicación.",
  },
  {
    id: "agree-check-in" as const,
    label: "Acordar una señal",
    shortLabel: "Acompañar",
    instruction: "Definan cómo pedir una pausa, cambiar el plan o cerrar la diligencia sin presión.",
  },
] as const;

export const M18_MODE_COPY: Record<
  M18Mode,
  { label: string; description: string; cue: string }
> = {
  home: {
    label: "Desde casa",
    description: "Ordenen papeles, preparen una lista o acompañen el primer paso desde un espacio seguro y conocido.",
    cue: "La compañía también cuenta antes de salir.",
  },
  outdoors: {
    label: "En exterior",
    description: "Usen el recorrido que ustedes ya conocen y verifiquen directamente permisos, clima, horarios y seguridad.",
    cue: "El mapa solo sugiere una secuencia; no representa un lugar real.",
  },
  remote: {
    label: "A distancia",
    description: "Cada persona acompaña desde donde está usando el canal que ya tiene, sin compartir ubicación precisa.",
    cue: "Pueden estar presentes sin convertir la tarjeta en un sistema de seguimiento.",
  },
};

export type M18SemanticState =
  | "idle"
  | "errand-selected"
  | "checklist-active"
  | "route-sketched"
  | "mode-selected"
  | "consent-given"
  | "ready-local-only"
  | "reduced-motion";

export const m18Manifest: ModuleManifest = assertModuleManifest({
  id: "M18",
  title: "Cómplice de diligencias",
  status: "planned",
  category: "Acompañamiento",
  scene: "help",
  copy: {
    promise: "Convertir una salida o trámite en compañía amable.",
    hint: "Elige una diligencia, prepara lo mínimo y acuerden cómo acompañarse.",
  },
  palette: {
    accent: "#5d91aa",
    surface: "#edf5f4",
    ink: "#253d45",
  },
  interaction: "Elegir una diligencia genérica, completar un checklist de cuatro pasos, seleccionar una modalidad y preparar una propuesta local con consentimiento revocable.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "errand-selected",
      "checklist-active",
      "route-sketched",
      "mode-selected",
      "consent-given",
      "ready-local-only",
      "reduced-motion",
    ],
    primaryInteraction: "Elegir la diligencia y avanzar en orden hasta acordar una forma de acompañamiento.",
    reducedMotionFallback: "La ruta esquemática, el progreso y los controles se expresan con texto, estados y botones equivalentes; no se necesita animación ni WebGL.",
  },
  planner: {
    ingredients: [
      "La diligencia concreta que ya hayan identificado",
      "Una lista breve de pasos o documentos que ustedes conozcan",
      "Agua, una pausa y cualquier apoyo personal que ya usen",
      "Una señal acordada para pausar, cambiar o terminar",
    ],
    materials: [
      "Papel y lápiz o una nota local para el checklist",
      "Documento, referencia u objeto que ya sepan que necesitan",
      "Bolsa, llaves o medio de transporte disponible para ustedes",
      "Teléfono solo si ustedes ya lo usan para acompañarse",
    ],
    duration: "30–90 minutos, según la diligencia y el límite que acuerden",
    preparation: [
      "Elegir una sola diligencia y dividirla en el siguiente paso posible.",
      "Confirmar entre ustedes qué hace falta y qué puede quedarse fuera.",
      "Dibujar una secuencia genérica de salida, paso, destino y regreso.",
      "Acordar una señal de pausa y qué harán si el plan deja de sentirse bien.",
    ],
    freeAlternative: "Usar papel, objetos que ya tengan y acompañamiento por el canal habitual; no hace falta comprar nada para cuidar el trámite.",
    economicAlternative: "Llevar solo lo indispensable, reutilizar una bolsa o carpeta y escoger el trayecto que ustedes ya conocen, sin asumir costos ni disponibilidad.",
    atHome: "Ordenar documentos, preparar la bolsa o hacer el primer paso desde casa; mantener libre el paso y respetar los límites de energía.",
    outdoors: "Seguir un recorrido conocido y verificado directamente; revisar clima, accesibilidad, tránsito, horarios y permisos antes de salir.",
    remote: "Acompañarse desde lugares distintos por el canal que ya usan; compartir solo lo que quieran y nunca una ubicación precisa por defecto.",
    safety: "No compartir documentos, direcciones ni datos sensibles con terceros; verificar directamente seguridad, accesibilidad, clima, transporte y requisitos. Cualquiera puede detenerse o volver.",
    consent: "Ambas personas acuerdan la diligencia, el modo y la señal de acompañamiento. El consentimiento puede retirarse en cualquier momento sin justificarlo.",
  },
  acceptance: [
    "El manifiesto mantiene M18 como planned y no inventa comercios, rutas, precios, horarios, permisos ni disponibilidad.",
    "La persona puede escoger una diligencia genérica y completar cuatro pasos en orden.",
    "La escena muestra un mapa esquemático sin geolocalización precisa y conserva una explicación textual equivalente.",
    "Casa, exterior y remoto explican qué cambia sin contactar servicios, compartir datos ni asumir conectividad.",
    "La experiencia expone estados semánticos, feedback aria-live, controles de teclado y una ruta equivalente con reduced motion.",
    "El planner incluye ingredientes, materiales, duración, preparación, alternativas gratis y económicas, casa, exterior, remoto, seguridad y consentimiento.",
    "El consentimiento es explícito y revocable; retirar el consentimiento deshace la propuesta local preparada.",
    "La acción final solo prepara una propuesta local y no reserva, compra, contacta comercios ni envía mensajes.",
  ],
});

export function getNextM18Step(completed: readonly M18ChecklistId[]): M18ChecklistId | null {
  return M18_CHECKLIST_STEPS[completed.length]?.id ?? null;
}

export function canCompleteM18Step(
  completed: readonly M18ChecklistId[],
  candidate: M18ChecklistId,
): boolean {
  return getNextM18Step(completed) === candidate;
}

export function getM18SemanticState(input: {
  selectedErrand: boolean;
  completedCount: number;
  checklistCount: number;
  modeSelected: boolean;
  consent: boolean;
  prepared: boolean;
  reducedMotion?: boolean;
}): M18SemanticState {
  if (input.prepared) return "ready-local-only";
  if (input.reducedMotion) return "reduced-motion";
  if (!input.selectedErrand) return "idle";
  if (input.completedCount === 1) return "errand-selected";
  if (input.completedCount < input.checklistCount) return "checklist-active";
  if (!input.modeSelected) return "route-sketched";
  if (!input.consent) return "mode-selected";
  return "consent-given";
}
