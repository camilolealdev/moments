import { assertModuleManifest, type ModuleManifest } from "../types";

export const M24_MONTHS = [
  { id: 1, name: "Enero", season: "Empezar despacio" },
  { id: 2, name: "Febrero", season: "Cuidar lo cercano" },
  { id: 3, name: "Marzo", season: "Salir a mirar" },
  { id: 4, name: "Abril", season: "Hacer espacio" },
  { id: 5, name: "Mayo", season: "Celebrar lo pequeño" },
  { id: 6, name: "Junio", season: "Cambiar de aire" },
  { id: 7, name: "Julio", season: "Compartir algo rico" },
  { id: 8, name: "Agosto", season: "Aprender juntos" },
  { id: 9, name: "Septiembre", season: "Volver a lo simple" },
  { id: 10, name: "Octubre", season: "Jugar sin motivo" },
  { id: 11, name: "Noviembre", season: "Agradecer el camino" },
  { id: 12, name: "Diciembre", season: "Cerrar con cariño" },
] as const;

export type M24MonthId = (typeof M24_MONTHS)[number]["id"];
export type M24Mode = "home" | "outdoors" | "remote";

export type M24Moment = {
  id: M24MonthId;
  name: string;
  season: string;
  promise: string;
  detail: string;
  steps: readonly [string, string, string];
  safety: string;
};

export const M24_MOMENTS = [
  {
    id: 1,
    name: "Enero",
    season: "Empezar despacio",
    promise: "Una mañana tranquila para empezar el año sin correr.",
    detail: "Preparar algo caliente, abrir una ventana y conversar sobre lo que quieren cuidar.",
    steps: ["Elegir una bebida o desayuno sencillo", "Dejar veinte minutos sin agenda", "Nombrar una cosa que quieren cuidar"] as const,
    safety: "Mantener las bebidas calientes fuera del alcance de quien pueda quemarse.",
  },
  {
    id: 2,
    name: "Febrero",
    season: "Cuidar lo cercano",
    promise: "Un detalle pequeño para decir: me acordé de ti.",
    detail: "Intercambiar una nota, una fruta o un gesto que ya esté al alcance.",
    steps: ["Elegir un detalle sin obligación de comprar", "Dejarlo en un lugar acordado", "Recibirlo o agradecerlo a su propio ritmo"] as const,
    safety: "No incluir alimentos, aromas o contacto físico sin conocer preferencias y límites.",
  },
  {
    id: 3,
    name: "Marzo",
    season: "Salir a mirar",
    promise: "Una vuelta corta para descubrir algo que siempre estuvo ahí.",
    detail: "Caminar cerca, mirar una fachada, un árbol o una calle conocida sin convertirlo en misión.",
    steps: ["Elegir una ruta conocida y cómoda", "Caminar al ritmo de quien vaya más despacio", "Volver cuando todavía se sienta bien"] as const,
    safety: "Revisar clima, tránsito, accesibilidad y energía antes de salir; volver o cambiar de plan está bien.",
  },
  {
    id: 4,
    name: "Abril",
    season: "Hacer espacio",
    promise: "Ordenar un rincón para que el día respire un poco mejor.",
    detail: "Escoger una superficie pequeña y terminar antes de que se convierta en una obligación.",
    steps: ["Elegir un solo rincón", "Separar guardar, reciclar y dejar para después", "Cerrar la tarea sin perseguir perfección"] as const,
    safety: "No mover objetos pesados, ajenos o peligrosos sin ayuda y permiso.",
  },
  {
    id: 5,
    name: "Mayo",
    season: "Celebrar lo pequeño",
    promise: "Una merienda sencilla para celebrar que llegaron hasta aquí.",
    detail: "Poner algo que ya tengan en una mesa y hacerlo especial con tiempo y presencia.",
    steps: ["Elegir una bebida o algo para compartir", "Preparar una mesa sencilla", "Brindar por una cosa concreta"] as const,
    safety: "Confirmar alergias, preferencias y temperatura segura de alimentos y bebidas.",
  },
  {
    id: 6,
    name: "Junio",
    season: "Cambiar de aire",
    promise: "Mover la conversación a otro rincón por un rato.",
    detail: "Llevar una silla, una manta o solo la atención a un lugar distinto y cercano.",
    steps: ["Elegir un lugar permitido y accesible", "Llevar solo lo necesario", "Dejar el lugar como lo encontraron"] as const,
    safety: "Comprobar clima, sombra, tránsito y accesibilidad; no usar lugares inseguros por cambiar de paisaje.",
  },
  {
    id: 7,
    name: "Julio",
    season: "Compartir algo rico",
    promise: "Preparar o descubrir un sabor que se vuelva una historia.",
    detail: "Cocinar, pedir o armar algo sencillo sin convertir la comida en examen.",
    steps: ["Elegir algo compatible con sus necesidades", "Repartir una tarea segura", "Comer sin apurarse ni desperdiciar"] as const,
    safety: "Revisar alergias, ingredientes, fuego y utensilios; cambiar la receta si algo no es seguro.",
  },
  {
    id: 8,
    name: "Agosto",
    season: "Aprender juntos",
    promise: "Enseñarnos algo pequeño sin tener que hacerlo perfecto.",
    detail: "Una habilidad, un truco o una pregunta compartida caben en una tarde amable.",
    steps: ["Elegir qué quiere mostrar cada persona", "Probarlo durante un tiempo breve", "Celebrar la curiosidad, no el resultado"] as const,
    safety: "Evitar herramientas, alturas o instrucciones que requieran supervisión especializada.",
  },
  {
    id: 9,
    name: "Septiembre",
    season: "Volver a lo simple",
    promise: "Repetir una cosa sencilla que alguna vez les hizo bien.",
    detail: "Volver a una canción, una receta, un juego o una conversación sin exigir que sea igual.",
    steps: ["Nombrar un recuerdo compartido", "Elegir una versión posible hoy", "Dejar que sea diferente si hace falta"] as const,
    safety: "Cuidar los límites emocionales; cualquier recuerdo puede pausarse o cambiarse sin explicaciones.",
  },
  {
    id: 10,
    name: "Octubre",
    season: "Jugar sin motivo",
    promise: "Un juego corto para volver a reírse de cualquier cosa.",
    detail: "Usar cartas, papel, objetos o imaginación; no hay ganador que tenga que demostrar nada.",
    steps: ["Elegir un juego que ambas personas acepten", "Jugar una ronda breve", "Parar mientras siga siendo divertido"] as const,
    safety: "No convertir el juego en presión, apuesta, burla o contacto no deseado.",
  },
  {
    id: 11,
    name: "Noviembre",
    season: "Agradecer el camino",
    promise: "Decir gracias por una escena específica del año.",
    detail: "Recordar un gesto concreto y devolverlo con una frase que no pida nada a cambio.",
    steps: ["Elegir un momento que sí quieran recordar", "Decir qué significó", "Escuchar sin corregir la experiencia del otro"] as const,
    safety: "No exigir respuestas, reciprocidad ni conversaciones sobre temas que alguien no quiera abrir.",
  },
  {
    id: 12,
    name: "Diciembre",
    season: "Cerrar con cariño",
    promise: "Un cierre pequeño para reconocer que el año pasó y ustedes también.",
    detail: "Mirar los momentos elegidos, agradecer el presente y dejar el siguiente paso abierto.",
    steps: ["Revisar los momentos que sí ocurrieron", "Elegir uno para agradecer", "Cerrar sin prometer una agenda imposible"] as const,
    safety: "El balance no debe convertirse en reclamo; cada persona puede omitir meses o recuerdos.",
  },
] as const satisfies readonly M24Moment[];

export const M24_MODE_COPY: Record<M24Mode, { label: string; description: string }> = {
  home: {
    label: "En casa",
    description: "Usar un rincón conocido, objetos disponibles y el ritmo que permita el espacio.",
  },
  outdoors: {
    label: "En exterior",
    description: "Elegir un lugar permitido y conocido; revisar clima, tránsito, accesibilidad y horarios directamente.",
  },
  remote: {
    label: "A distancia",
    description: "Cada persona puede hacer su versión desde donde está usando un canal que ya exista; esta tarjeta no envía nada.",
  },
};

export type M24SemanticState =
  | "idle"
  | "months-selected"
  | "plan-review"
  | "consent-pending"
  | "ready-to-prepare"
  | "prepared-local"
  | "consent-revoked"
  | "reduced-motion";

export const m24Manifest: ModuleManifest = assertModuleManifest({
  id: "M24",
  title: "No dejemos pasar otro año",
  status: "ready",
  category: "Recuerdos",
  scene: "custom",
  copy: {
    promise: "Doce encuentros pequeños para cuidar el año sin convertirlo en una lista imposible.",
    hint: "Elige uno o varios meses, adapta la promesa y revisen el plan juntos.",
  },
  palette: {
    accent: "#c86d48",
    surface: "#fff3e4",
    ink: "#3c3330",
  },
  interaction: "Elegir meses, adaptar cada promesa, revisar un calendario local y preparar un plan con consentimiento explícito y revocable.",
  redemptionUnits: 12,
  sceneContract: {
    semanticStates: [
      "idle",
      "months-selected",
      "plan-review",
      "consent-pending",
      "ready-to-prepare",
      "prepared-local",
      "consent-revoked",
      "reduced-motion",
    ],
    primaryInteraction: "Seleccionar uno o varios meses, adaptar sus promesas, revisar el resumen, confirmar consentimiento y preparar el cierre local.",
    reducedMotionFallback: "El calendario, las promesas, los botones, el consentimiento y el resumen quedan disponibles como texto y controles; ninguna animación es necesaria.",
  },
  planner: {
    ingredients: [
      "Una o varias promesas pequeñas que sí quepan en el año",
      "Tiempo compartido, curiosidad y permiso para cambiar de plan",
      "Una frase adaptable por cada mes elegido",
    ],
    materials: [
      "Calendario de papel o una nota local opcional",
      "Objetos que ya tengan en casa",
      "Bebida, alimento o herramienta solo cuando el mes lo necesite",
      "Un canal existente si el plan es remoto; esta tarjeta no crea uno",
    ],
    duration: "10–20 minutos para armar el plan; cada momentito dura lo que acuerden, sin obligación mensual.",
    preparation: [
      "Elegir uno o varios meses y una promesa que sea posible para las personas involucradas.",
      "Adaptar las frases sin prometer disponibilidad, dinero ni una fecha todavía.",
      "Revisar lugar, duración, accesibilidad y límites de cada momento antes de confirmarlo.",
      "Decidir qué hacer si un mes cambia: moverlo, reemplazarlo u omitirlo también es válido.",
    ],
    freeAlternative: "Usar papel, una caminata, una conversación, objetos disponibles o una llamada por un canal que ya exista; no hace falta comprar nada.",
    economicAlternative: "Elegir propuestas de casa, reutilizar materiales y reducir el plan a un momento breve antes de asumir cualquier gasto.",
    atHome: "Escoger un rincón conocido, despejar solo lo necesario y adaptar la promesa a la energía y privacidad de quienes participan.",
    outdoors: "Usar un lugar conocido y permitido; revisar directamente clima, tránsito, accesibilidad, horarios y cualquier permiso.",
    remote: "Cada persona puede completar una versión desde su espacio y compartir solo lo que quiera por un canal existente; no se crean eventos ni invitaciones.",
    safety: "Parar ante dolor, riesgo, presión, alergias, fuego, tránsito, datos sensibles o desacuerdo. No convertir el calendario en deuda, obligación o prueba de cariño.",
    consent: "Cada mes se acuerda por separado y el consentimiento es específico, informado y revocable. Retirarlo quita la preparación local sin enviar mensajes ni cancelar eventos reales.",
  },
  acceptance: [
    "Las promesas de cada mes se revisan en la demo local sin redención real.",
    "La tarjeta anual es local y representa doce unidades sin inventar fechas, lugares, disponibilidad ni negocios.",
    "La persona puede elegir uno o varios de los doce meses y quitar cualquier mes sin perder el resto.",
    "Cada mes elegido muestra una promesa editable limitada y sanitizada, además de tres pasos concretos y un límite de seguridad.",
    "La interfaz ofrece una revisión explícita del plan antes del consentimiento y permite volver a editarlo.",
    "El cierre exige consentimiento explícito, puede revocarse y deja claro que la preparación solo vive en esta vista.",
    "La escena usa calendario SVG, Momo y Pipo, estados semánticos, aria-live, controles de teclado y fallback textual equivalente.",
    "prefers-reduced-motion conserva la selección, edición, revisión, consentimiento y cierre sin depender de movimiento.",
    "El planner incluye ingredientes/materiales, duración, preparación, alternativas gratis y económicas, casa, exterior, remoto, seguridad y consentimiento.",
    "La experiencia no envía invitaciones, no crea eventos, no abre contactos, no crea cuentas y no conecta proveedores externos.",
  ],
});

export function getM24Moment(id: M24MonthId): M24Moment {
  return M24_MOMENTS.find((moment) => moment.id === id) ?? M24_MOMENTS[0];
}

export function toggleM24Month(selected: readonly M24MonthId[], monthId: M24MonthId): M24MonthId[] {
  return selected.includes(monthId)
    ? selected.filter((id) => id !== monthId)
    : [...selected, monthId].sort((a, b) => a - b);
}

export function sanitizeM24Promise(input: string): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180)
    .replace(/[\uD800-\uDBFF]$/, "");
}

export function getM24Promise(monthId: M24MonthId, customPromises: Readonly<Record<number, string>>): string {
  return sanitizeM24Promise(customPromises[monthId] ?? getM24Moment(monthId).promise);
}

export function canPrepareM24(input: {
  selectedMonthIds: readonly M24MonthId[];
  customPromises: Readonly<Record<number, string>>;
  reviewed: boolean;
  consent: boolean;
}): boolean {
  return Boolean(
    input.selectedMonthIds.length > 0 &&
      input.selectedMonthIds.every((monthId) => Boolean(getM24Promise(monthId, input.customPromises))) &&
      input.reviewed &&
      input.consent,
  );
}

export function getM24SemanticState(input: {
  selectedCount: number;
  reviewed: boolean;
  consent: boolean;
  prepared: boolean;
  consentRevoked?: boolean;
  reducedMotion?: boolean;
}): M24SemanticState {
  if (input.prepared) return "prepared-local";
  if (input.reducedMotion) return "reduced-motion";
  if (input.selectedCount === 0) return "idle";
  if (!input.reviewed) return "months-selected";
  if (input.consentRevoked) return "consent-revoked";
  if (!input.consent) return "consent-pending";
  return "ready-to-prepare";
}

export default m24Manifest;
