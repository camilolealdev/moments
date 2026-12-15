import { assertModuleManifest, type ModuleManifest } from "../types";

export type M23Time = 15 | 30 | 60;
export type M23Energy = "low" | "medium" | "high";
export type M23Budget = "free" | "small" | "flexible";
export type M23Mode = "home" | "outdoors" | "remote";
export type M23PlanId = (typeof M23_PLANS)[number]["id"];

export type M23Plan = {
  id: string;
  title: string;
  description: string;
  requiredTime: M23Time;
  requiredEnergy: M23Energy;
  budgets: readonly M23Budget[];
  modes: readonly M23Mode[];
  ingredients: readonly string[];
  materials: readonly string[];
  preparation: readonly string[];
  freeAlternative: string;
  economicAlternative: string;
  atHome: string;
  outdoors: string;
  remote: string;
  safety: string;
  consent: string;
};

export const M23_TIME_OPTIONS = [15, 30, 60] as const;

export const M23_ENERGY_OPTIONS = [
  { id: "low" as const, label: "Suave", description: "Algo amable, sin exigir demasiado." },
  { id: "medium" as const, label: "Media", description: "Tengo un poco de energía para participar." },
  { id: "high" as const, label: "Con ganas", description: "Podemos movernos o preparar algo más." },
];

export const M23_BUDGET_OPTIONS = [
  { id: "free" as const, label: "Sin gastar", description: "Solo lo que ya tenemos." },
  { id: "small" as const, label: "Un poquito", description: "Un gasto pequeño y acordado." },
  { id: "flexible" as const, label: "Flexible", description: "Podemos decidirlo después." },
];

export const M23_MODE_OPTIONS = [
  { id: "home" as const, label: "En casa", description: "Un rincón conocido y tranquilo." },
  { id: "outdoors" as const, label: "En exterior", description: "Un lugar conocido, seguro y permitido." },
  { id: "remote" as const, label: "A distancia", description: "Cada quien desde donde está, por un canal que ya exista." },
];

export const M23_PLANS = [
  {
    id: "quiet-start",
    title: "Quince minutos para volver a mirarnos",
    description: "Tres preguntas sencillas, una bebida o un silencio compartido.",
    requiredTime: 15,
    requiredEnergy: "low",
    budgets: ["free", "small", "flexible"],
    modes: ["home", "outdoors", "remote"],
    ingredients: ["Una bebida o un vaso de agua", "Tres preguntas elegidas entre los dos"],
    materials: ["Dos sillas o un rincón cómodo", "Papel opcional para anotar una frase"],
    preparation: ["Apartar quince minutos sin multitarea", "Elegir una pregunta cada uno", "Cerrar diciendo qué pequeño detalle quieren repetir"],
    freeAlternative: "Usar agua y las preguntas en voz alta; no hace falta comprar ni imprimir nada.",
    economicAlternative: "Sumar una bebida sencilla de la tienda, solo si ambos quieren.",
    atHome: "Sentarse cerca de una ventana o en el lugar más cómodo de la casa.",
    outdoors: "Buscar una banca o espacio conocido, lejos del tránsito y con salida fácil.",
    remote: "Llamarse por el canal que ya usan; esta tarjeta no inicia ni graba la llamada.",
    safety: "Parar si una pregunta incomoda. No compartir contraseñas, ubicaciones precisas ni información que prefieran guardar.",
    consent: "Cada persona elige participar, responder o pasar. El plan puede detenerse sin justificar la decisión.",
  },
  {
    id: "slow-coffee",
    title: "Un café sin afán",
    description: "Preparar algo caliente y dejar que la conversación llegue a su ritmo.",
    requiredTime: 30,
    requiredEnergy: "low",
    budgets: ["free", "small", "flexible"],
    modes: ["home", "remote"],
    ingredients: ["Café, aromática o bebida que ya tengan", "Agua y algo dulce opcional"],
    materials: ["Dos tazas", "Servilletas", "Una mesa o superficie estable"],
    preparation: ["Elegir la bebida sin buscar la opción perfecta", "Preparar o pedir cada taza desde su propio espacio", "Dejar los teléfonos lejos durante unos minutos"],
    freeAlternative: "Preparar la bebida que ya exista en casa y reutilizar las tazas de todos los días.",
    economicAlternative: "Comprar dos bebidas sencillas para llevar, sin asumir una cafetería o precio específico.",
    atHome: "Usar una mesa despejada y mantener líquidos calientes lejos del borde.",
    outdoors: "Este plan no recomienda exterior; si lo cambian, elijan un lugar conocido y seguro.",
    remote: "Brindar al mismo tiempo desde dos espacios, sin compartir dirección ni datos de compra.",
    safety: "Revisar temperatura, alergias y manipulación segura de agua caliente. Cambiar la bebida si alguien no se siente bien.",
    consent: "La conversación y la pausa son voluntarias; cualquiera puede terminar o cambiar de tema.",
  },
  {
    id: "curious-walk",
    title: "Una vuelta con ojos curiosos",
    description: "Caminar cerca, encontrar tres detalles y volver sin convertirlo en una meta.",
    requiredTime: 30,
    requiredEnergy: "medium",
    budgets: ["free", "small", "flexible"],
    modes: ["outdoors"],
    ingredients: ["Tres cosas para buscar: un color, una textura y un sonido"],
    materials: ["Zapatos cómodos", "Agua si ya la tienen", "Papel opcional para dibujar un detalle"],
    preparation: ["Elegir una ruta conocida y con salida corta", "Acordar que mirar también cuenta como caminar", "Volver cuando termine el tiempo o antes si hace falta"],
    freeAlternative: "Recorrer una cuadra o patio conocido y usar los sentidos sin comprar nada.",
    economicAlternative: "Llevar una bebida de casa; no hace falta reservar ni consumir en ningún lugar.",
    atHome: "Si salir no se siente bien, convertir el plan en una búsqueda de detalles por las habitaciones.",
    outdoors: "Revisar clima, tránsito, accesibilidad, permisos y luz directamente antes de salir.",
    remote: "Cada persona puede buscar tres detalles desde su espacio y compartirlos por el canal habitual.",
    safety: "No cruzar calles mirando el teléfono, no entrar en lugares desconocidos y detenerse ante dolor, clima difícil o inseguridad.",
    consent: "Nadie tiene que caminar, fotografiar ni compartir su ubicación. Cambiar a casa o remoto siempre es válido.",
  },
  {
    id: "shared-table",
    title: "Una mesa improvisada",
    description: "Armar algo sencillo con lo disponible y celebrar que alcanzó.",
    requiredTime: 60,
    requiredEnergy: "medium",
    budgets: ["small", "flexible"],
    modes: ["home", "remote"],
    ingredients: ["Una comida o merienda que ambos toleren", "Agua o bebida disponible", "Condimentos opcionales"],
    materials: ["Platos y cubiertos", "Una superficie estable", "Paño para limpiar al terminar"],
    preparation: ["Revisar alergias y lo que ya hay", "Repartir una tarea pequeña por persona", "Servir, comer sin prisa y dejar un cierre razonable"],
    freeAlternative: "Cambiar la receta por una merienda con lo que ya existe, sin comprar ingredientes adicionales.",
    economicAlternative: "Elegir una sola compra compartida y completar con alimentos disponibles.",
    atHome: "Mantener cuchillos, fuego y líquidos calientes bajo cuidado de quien sepa usarlos.",
    outdoors: "Solo trasladar comida a un lugar permitido y conocido, cuidando temperatura e higiene.",
    remote: "Cada quien prepara algo simple desde su cocina y comparte la mesa por un canal ya acordado.",
    safety: "Confirmar alergias, intolerancias, temperatura y manipulación. No cocinar con fuego o cuchillos si no es seguro.",
    consent: "Nadie debe comer, comprar o cocinar algo que no quiera. Las preferencias y límites se pueden cambiar.",
  },
  {
    id: "tiny-ritual",
    title: "Un ritual diminuto",
    description: "Elegir una canción sin reproducirla aquí, estirar y agradecer una cosa concreta.",
    requiredTime: 15,
    requiredEnergy: "medium",
    budgets: ["free", "small"],
    modes: ["home", "outdoors", "remote"],
    ingredients: ["Una canción o sonido que ya conozcan", "Una frase de agradecimiento"],
    materials: ["Espacio para moverse o sentarse", "Una hoja opcional"],
    preparation: ["Elegir el ritmo y el nivel de movimiento", "Hacer tres minutos de movimiento o respiración", "Decir una cosa concreta que agradecen"],
    freeAlternative: "Usar el cuerpo, la voz o el silencio; no requiere música, suscripción ni compra.",
    economicAlternative: "Elegir un recurso que ya tengan, sin registrarse en una plataforma nueva.",
    atHome: "Dejar un espacio libre y evitar movimientos que causen dolor.",
    outdoors: "Usar un lugar conocido, permitido y lejos de tráfico o superficies resbalosas.",
    remote: "Hacerlo al mismo tiempo o por turnos desde cada espacio, sin cámara ni audio exigidos.",
    safety: "El movimiento es opcional. Parar ante dolor, mareo, ruido molesto o cualquier incomodidad.",
    consent: "Se puede participar en silencio, cambiar el ritmo o retirarse en cualquier momento.",
  },
] as const satisfies readonly M23Plan[];

export type M23SemanticState =
  | "idle"
  | "configuration-in-progress"
  | "recommendations-ready"
  | "plan-selected"
  | "consent-pending"
  | "consent-given"
  | "prepared-local"
  | "consent-revoked"
  | "reduced-motion";

const energyRank: Record<M23Energy, number> = { low: 1, medium: 2, high: 3 };

export function getM23Recommendations(input: {
  time: M23Time | null;
  energy: M23Energy | null;
  budget: M23Budget | null;
  mode: M23Mode | null;
}): readonly M23Plan[] {
  if (!input.time || !input.energy || !input.budget || !input.mode) return [];
  const { time, energy, budget, mode } = input;
  return M23_PLANS.filter((plan) =>
    plan.requiredTime <= time &&
    energyRank[energy] >= energyRank[plan.requiredEnergy] &&
    plan.budgets.some((option) => option === budget) &&
    plan.modes.some((option) => option === mode),
  );
}

export function canPrepareM23(input: {
  time: M23Time | null;
  energy: M23Energy | null;
  budget: M23Budget | null;
  mode: M23Mode | null;
  selectedPlanId: string | null;
  consent: boolean;
}): boolean {
  return input.consent && getM23Recommendations(input).some((plan) => plan.id === input.selectedPlanId);
}

export function getM23SemanticState(input: {
  configuredCount: number;
  selectedPlan: boolean;
  consent: boolean;
  prepared: boolean;
  consentRevoked?: boolean;
  reducedMotion?: boolean;
}): M23SemanticState {
  if (input.prepared) return "prepared-local";
  if (input.reducedMotion) return "reduced-motion";
  if (input.consentRevoked) return "consent-revoked";
  if (input.configuredCount === 0) return "idle";
  if (input.configuredCount < 4) return "configuration-in-progress";
  if (!input.selectedPlan) return "recommendations-ready";
  if (!input.consent) return "consent-pending";
  return "consent-given";
}

export const m23Manifest: ModuleManifest = assertModuleManifest({
  id: "M23",
  title: "Tú eliges el plan",
  status: "ready",
  category: "Sorpresa",
  scene: "custom",
  copy: {
    promise: "Una experiencia elegida entre los dos, con espacio para cambiar de idea.",
    hint: "Combina tiempo, energía, presupuesto y modo para encontrar un plan local.",
  },
  palette: {
    accent: "#bb6d91",
    surface: "#fff2f0",
    ink: "#3d3040",
  },
  interaction: "Elegir tiempo disponible, energía, presupuesto y modo; revisar recomendaciones locales, escoger una y preparar el plan con consentimiento revocable.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "configuration-in-progress",
      "recommendations-ready",
      "plan-selected",
      "consent-pending",
      "consent-given",
      "prepared-local",
      "consent-revoked",
      "reduced-motion",
    ],
    primaryInteraction: "Construir una propuesta con cuatro decisiones explícitas y confirmar localmente un plan que se puede ajustar o reiniciar.",
    reducedMotionFallback: "La escena queda estática; todas las decisiones, recomendaciones, límites, consentimiento y resumen aparecen como texto, botones y estados anunciados.",
  },
  planner: {
    ingredients: ["Una bebida, comida, pregunta o actividad que ya les resulte cómoda", "Tiempo y energía elegidos por la persona", "Una preferencia de presupuesto sin obligación de compra"],
    materials: ["Los objetos que el plan elegido ya tenga a mano", "Papel y lápiz opcionales", "Un canal habitual solo si ambos deciden usar el modo remoto"],
    duration: "15, 30 o 60 minutos; el límite elegido importa más que completar una lista.",
    preparation: ["Elegir las cuatro condiciones sin introducir nombres, ubicaciones ni cuentas.", "Revisar las recomendaciones y elegir solo una que se sienta posible.", "Confirmar qué se necesita y qué queda fuera del plan.", "Revisar consentimiento, seguridad y una salida sencilla antes de empezar."],
    freeAlternative: "Seleccionar un plan sin gasto y usar conversación, movimiento suave, objetos disponibles o una caminata conocida.",
    economicAlternative: "Elegir un gasto pequeño y acordado; no se muestran precios, proveedores, reservas ni disponibilidad inventada.",
    atHome: "Usar un rincón conocido, despejar solo lo necesario y mantener límites claros de privacidad y descanso.",
    outdoors: "Elegir un lugar conocido y permitido; revisar directamente clima, tránsito, accesibilidad, horarios y seguridad.",
    remote: "Cada persona puede participar desde donde está por un canal que ya use; esta tarjeta no inicia llamadas ni envía datos.",
    safety: "Parar ante dolor, presión, alergias, inseguridad, exposición de datos o cualquier desacuerdo. No compartir ubicación precisa, contraseñas ni documentos.",
    consent: "La selección es una propuesta, no una obligación. Cada persona puede cambiar condiciones, pasar, pausar o revocar el consentimiento sin explicar por qué.",
  },
  acceptance: [
    "Solo se puede confirmar una recomendación compatible en la demo local sin redención real.",
    "La persona puede elegir tiempo disponible, energía, presupuesto y modo entre opciones cerradas y comprensibles.",
    "Las recomendaciones se calculan únicamente con esas cuatro elecciones y un catálogo local; no usan cuentas, APIs ni personalización invasiva.",
    "La persona puede revisar una recomendación, cambiar cualquier condición y reiniciar el constructor sin perder control sobre sus datos.",
    "El plan solo se prepara localmente con consentimiento explícito; revocarlo vuelve a abrir la propuesta y desmarca su estado listo.",
    "La escena usa Momo y Pipo vectorizados, estados semánticos, teclado, aria-live, reduced-motion y un fallback textual equivalente.",
    "El planner incluye ingredientes o materiales, duración, preparación, alternativas gratis y económicas, casa, exterior, remoto, seguridad y consentimiento.",
    "El plan se prepara localmente y no inventa precios, negocios, horarios, disponibilidad, reservas, contactos ni redención backend.",
  ],
});

export default m23Manifest;
