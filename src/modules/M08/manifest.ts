import type { ModuleManifest } from "../types";
import { assertModuleManifest } from "../types";

export type M08PlannerMode = "home" | "outdoors" | "remote";
export type M08IngredientId = "base" | "main" | "finish";
export type M08RecipeId = "arepa-cremosa" | "pasta-despensa" | "avena-frutal";

export type M08Recipe = {
  id: M08RecipeId;
  label: string;
  description: string;
  ingredients: readonly {
    id: M08IngredientId;
    label: string;
    detail: string;
  }[];
  preparation: readonly string[];
};

export const M08_RECIPE_OPTIONS: readonly M08Recipe[] = [
  {
    id: "arepa-cremosa",
    label: "Arepita a tu manera",
    description: "Una base tibia con un acompañamiento que ya tengan disponible.",
    ingredients: [
      { id: "base", label: "Arepa o pan", detail: "Usa la base que ya tengan en casa." },
      { id: "main", label: "Aguacate, queso o untable", detail: "Elige una opción que les resulte cómoda." },
      { id: "finish", label: "Limón, sal o hierba", detail: "Toque opcional; se puede omitir." },
    ],
    preparation: [
      "Revisar qué base y acompañamiento están disponibles.",
      "Calentar la base solo si ambas personas lo desean y con supervisión segura.",
      "Montar el acompañamiento y terminar con el toque opcional.",
    ],
  },
  {
    id: "pasta-despensa",
    label: "Pasta de la despensa",
    description: "Una receta corta para aprovechar una pasta y una salsa que ya existan.",
    ingredients: [
      { id: "base", label: "Pasta que ya tengan", detail: "Cualquier forma disponible puede funcionar." },
      { id: "main", label: "Tomate triturado o salsa", detail: "Revisa la etiqueta y usa una salsa conocida." },
      { id: "finish", label: "Queso, hierba o aceite", detail: "Un detalle opcional según sus preferencias." },
    ],
    preparation: [
      "Confirmar que la pasta y la salsa disponibles son adecuadas para quienes van a comer.",
      "Cocinar la pasta siguiendo el empaque y manipular el agua caliente con cuidado.",
      "Mezclar con la salsa y terminar únicamente con complementos aceptados.",
    ],
  },
  {
    id: "avena-frutal",
    label: "Avena con lo que haya",
    description: "Un plato suave que acepta sustituciones sencillas y ningún ingrediente obligatorio.",
    ingredients: [
      { id: "base", label: "Avena, yogur o cereal", detail: "Elige una base que ya tengan disponible." },
      { id: "main", label: "Fruta disponible", detail: "La fruta puede cambiar o no estar presente." },
      { id: "finish", label: "Canela, semillas o miel", detail: "Toque opcional; verificar alergias antes de usar semillas." },
    ],
    preparation: [
      "Preguntar qué base y fruta son cómodas para ambas personas.",
      "Servir la base y añadir solo la cantidad que cada persona quiera.",
      "Terminar con un toque opcional o dejarlo simple.",
    ],
  },
] as const;

export const M08_MODE_COPY: Record<M08PlannerMode, { label: string; description: string }> = {
  home: {
    label: "En casa",
    description: "Cocinen con lo que ya tengan, despejen una superficie y distribuyan las tareas sin convertirlas en obligación.",
  },
  outdoors: {
    label: "Al aire libre",
    description: "Lleven el plato terminado en un recipiente cerrado a un lugar permitido; verifiquen directamente sus reglas y condiciones.",
  },
  remote: {
    label: "A distancia",
    description: "Cada persona prepara su versión con ingredientes propios y se conecta por el canal que ya use, sin enviar datos a terceros.",
  },
};

export const m08Manifest: ModuleManifest = assertModuleManifest({
  id: "M08",
  title: "Mi cocina, tu plato favorito",
  status: "planned",
  category: "Cuidado",
  scene: "food",
  copy: {
    promise: "Una comida hecha con cariño, sin complicar el día.",
    hint: "Escoge una receta y arma el plato con lo que ya tengan.",
  },
  palette: {
    accent: "#d96c45",
    surface: "#fff4e8",
    ink: "#3c2b24",
  },
  interaction: "Elegir una receta y ensamblar su base, acompañamiento y toque opcional en orden.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "recipe-selected",
      "assembling",
      "assembled",
      "consent-pending",
      "proposal-prepared-local-only",
      "reduced-motion",
    ],
    primaryInteraction: "Escoger una receta y activar sus ingredientes en orden para ver cómo se reúne el plato.",
    reducedMotionFallback: "La receta, los ingredientes, el orden y el estado final se muestran como texto y controles; ninguna decisión depende del movimiento.",
  },
  planner: {
    ingredients: [
      "Una base disponible: arepa, pan, pasta, avena, yogur o cereal",
      "Un acompañamiento que ya tengan: aguacate, queso, salsa, fruta u otra opción aceptada",
      "Un toque opcional: limón, hierbas, aceite, canela, semillas o miel según preferencias",
      "Agua para acompañar y lavarse las manos",
    ],
    materials: [
      "Dos platos o recipientes",
      "Utensilios limpios y adecuados para la preparación",
      "Una superficie estable y un recipiente para residuos",
      "Un recipiente cerrado si la actividad termina fuera de casa",
    ],
    duration: "20–40 minutos, adaptable al ritmo de ambas personas",
    preparation: [
      "Preguntar qué plato les provoca y qué ingredientes están realmente disponibles.",
      "Revisar alergias, intolerancias, etiquetas y sustituciones antes de comenzar.",
      "Lavar manos, limpiar la superficie y repartir las tareas que cada persona quiera asumir.",
      "Ensamblar la receta sin presión; el plato puede quedar simple o cambiar de forma.",
    ],
    freeAlternative: "Usar una sola base y un acompañamiento que ya estén en casa; el toque opcional puede omitirse.",
    economicAlternative: "Elegir la receta que aproveche mejor la despensa actual, sin comprar ingredientes especiales ni un menú completo.",
    atHome: "Cocinen en una superficie despejada, con una persona a cargo del calor y ambas decidiendo qué comer.",
    outdoors: "Preparar en casa y transportar el plato en un recipiente cerrado a un sitio permitido; verificar reglas, higiene y clima directamente.",
    remote: "Cada persona arma una versión con lo que tiene, comparte el proceso por su canal habitual y decide si quiere mostrar el resultado.",
    safety: "Confirmar alergias e intolerancias, revisar etiquetas, evitar contaminación cruzada, lavarse las manos y cuidar cuchillos, calor y alimentos perecederos.",
    consent: "La invitación no obliga a cocinar, comer ni compartir cámara. Preguntar antes, aceptar cambios y respetar un no sin presión.",
  },
  acceptance: [
    "La persona puede escoger entre tres recetas sencillas y cada una expone su propia secuencia de ingredientes sin afirmar disponibilidad.",
    "El recetario visual permite ensamblar base, acompañamiento y toque opcional en orden, con estados idle, recipe-selected, assembling y assembled.",
    "El planner muestra ingredientes, materiales, duración, preparación, alternativas, casa, exterior, remoto, seguridad y consentimiento.",
    "La propuesta requiere confirmación explícita, comunica un estado local-only y no compra, reserva, contacta ni confirma disponibilidad.",
    "La experiencia tiene fallback textual, controles operables por teclado y una ruta equivalente con prefers-reduced-motion sin depender de WebGL.",
  ],
});

export function getM08Recipe(recipeId: M08RecipeId): M08Recipe {
  const recipe = M08_RECIPE_OPTIONS.find((candidate) => candidate.id === recipeId);
  if (!recipe) throw new Error(`Receta M08 inválida: ${recipeId}`);
  return recipe;
}

export function getNextM08Ingredient(
  recipe: M08Recipe,
  selected: readonly M08IngredientId[],
): M08IngredientId | null {
  return recipe.ingredients[selected.length]?.id ?? null;
}

export function canAssembleM08Ingredient(
  recipe: M08Recipe,
  selected: readonly M08IngredientId[],
  candidate: M08IngredientId,
): boolean {
  return getNextM08Ingredient(recipe, selected) === candidate;
}

export type M08SemanticState =
  | "idle"
  | "recipe-selected"
  | "assembling"
  | "assembled"
  | "consent-pending"
  | "proposal-prepared-local-only";

export function getM08SemanticState(input: {
  recipeSelected: boolean;
  assembledCount: number;
  ingredientCount: number;
  consent: boolean;
  prepared: boolean;
}): M08SemanticState {
  if (input.prepared) return "proposal-prepared-local-only";
  if (!input.recipeSelected) return "idle";
  if (input.assembledCount >= input.ingredientCount) return input.consent ? "assembled" : "consent-pending";
  if (input.assembledCount > 0) return "assembling";
  return "recipe-selected";
}
