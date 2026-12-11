import type { ModuleManifest } from "../types";
import { assertModuleManifest } from "../types";

export type M05PlannerMode = "home" | "outdoors" | "remote";
export type M05IngredientId = (typeof M05_INGREDIENT_STEPS)[number]["id"];

export const M05_INGREDIENT_STEPS = [
  {
    id: "base",
    label: "La base",
    shortLabel: "Base",
    item: "Pan, arepa o avena preparada",
    instruction: "Elige una base que ya tengan o que puedan preparar sin afán.",
  },
  {
    id: "fruit",
    label: "El color",
    shortLabel: "Fruta",
    item: "Fruta lavada y lista para compartir",
    instruction: "Añade una fruta disponible; no hace falta comprar una específica.",
  },
  {
    id: "drink",
    label: "La bebida",
    shortLabel: "Bebida",
    item: "Café, té, chocolate o agua",
    instruction: "Sirvan una bebida que ambos disfruten y puedan tomar con seguridad.",
  },
  {
    id: "detail",
    label: "El detalle",
    shortLabel: "Detalle",
    item: "Servilleta, nota o música suave",
    instruction: "Cierra la mesa con un detalle sencillo, sin convertirlo en una obligación.",
  },
] as const;

export const M05_MODE_COPY: Record<
  M05PlannerMode,
  { label: string; description: string }
> = {
  home: {
    label: "En casa",
    description:
      "Usen la mesa que ya tienen, dejen los celulares lejos si les resulta cómodo y preparen solo lo que alcance el tiempo.",
  },
  outdoors: {
    label: "Al aire libre",
    description:
      "Lleven una base sencilla, recipientes cerrados y una manta o superficie estable. El lugar y sus reglas se verifican directamente.",
  },
  remote: {
    label: "A distancia",
    description:
      "Cada persona prepara su versión y se conectan para armar la mesa al mismo tiempo. No se comparte información personal con terceros desde esta tarjeta.",
  },
};

export const m05Manifest: ModuleManifest = assertModuleManifest({
  id: "M05",
  title: "Desayuno en cámara lenta",
  status: "planned",
  category: "Tiempo compartido",
  scene: "food",
  copy: {
    promise: "Una mañana para olvidarnos del reloj.",
    hint: "Arma la mesa ingrediente por ingrediente.",
  },
  palette: {
    accent: "#f0b45b",
    surface: "#fff7e8",
    ink: "#253d33",
  },
  interaction:
    "La mesa se arma en cuatro pasos: base, fruta, bebida y detalle; el siguiente elemento se desbloquea solo después del anterior.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "building-base",
      "building-fruit",
      "building-drink",
      "building-detail",
      "table-complete",
      "planner-mode-selected",
      "consent-pending",
      "proposal-prepared-local-only",
    ],
    primaryInteraction: "Seleccionar los cuatro elementos en orden para completar la mesa.",
    reducedMotionFallback:
      "Cada cambio se comunica con texto, estado aria-live y controles explícitos; no depende de animación ni WebGL.",
  },
  planner: {
    ingredients: [
      "Pan, arepa o avena preparada",
      "Fruta lavada y lista para compartir",
      "Café, té, chocolate o agua",
      "Un detalle sencillo: servilleta, nota o música",
    ],
    materials: [
      "Dos platos o recipientes",
      "Dos vasos o tazas",
      "Cubiertos y servilletas",
      "Una mesa o superficie estable",
    ],
    duration: "60–90 minutos, adaptable al ritmo de ambos",
    preparation: [
      "Elegir una mañana y una modalidad con consentimiento de ambas personas.",
      "Revisar alergias, restricciones alimentarias y temperatura de las bebidas.",
      "Lavar y porcionar lo necesario antes de sentarse.",
      "Armar la mesa en orden y reservar un rato sin agenda obligatoria.",
    ],
    freeAlternative:
      "Usar únicamente lo que ya haya en casa; una bebida y una conversación también cumplen el plan.",
    economicAlternative:
      "Elegir una base, una fruta de temporada y agua o una bebida preparada en casa, sin comprar un menú completo.",
    atHome:
      "Una mesa despejada, luz cómoda y celulares lejos solo si ambas personas quieren hacerlo.",
    outdoors:
      "Una superficie estable, recipientes cerrados, bolsa para residuos y un lugar cuyas reglas y condiciones se verifiquen directamente.",
    remote:
      "Cada persona prepara ingredientes disponibles en su casa y se conecta por el canal que ya use; esta tarjeta no crea ni comparte contactos.",
    safety:
      "Confirmar alergias e intolerancias, evitar alimentos de riesgo para cada persona, manipular alimentos con higiene, cuidar bebidas calientes y no asumir que una sustitución es segura sin verificarla.",
    consent:
      "La propuesta no fija fecha, lugar ni compra. Ambas personas pueden aceptar, cambiar la modalidad o decir que no sin presión.",
  },
  acceptance: [
    "La mesa comunica cuatro estados y solo permite avanzar al siguiente elemento en el orden definido.",
    "El planner muestra ingredientes, materiales, duración, preparación, alternativas, modalidades, seguridad y consentimiento.",
    "La modalidad casa, exterior o remoto cambia el contexto visible sin inventar lugares, horarios, precios o disponibilidad.",
    "La experiencia conserva un fallback textual accesible y funciona con prefers-reduced-motion sin depender de animaciones.",
    "El estado final se limita a una propuesta local; no confirma una redención ni contacta a terceros.",
  ],
});

export function getNextIngredient(
  selected: readonly M05IngredientId[],
): M05IngredientId | null {
  return M05_INGREDIENT_STEPS[selected.length]?.id ?? null;
}

export function canChooseIngredient(
  selected: readonly M05IngredientId[],
  candidate: M05IngredientId,
): boolean {
  return getNextIngredient(selected) === candidate;
}

export function getM05SemanticState(
  selected: readonly M05IngredientId[],
): "idle" | "building" | "table-complete" {
  if (selected.length === 0) return "idle";
  if (selected.length === M05_INGREDIENT_STEPS.length) return "table-complete";
  return "building";
}
