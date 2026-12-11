import type { ModuleManifest } from "../types";
import { assertModuleManifest } from "../types";

export const m06Manifest = assertModuleManifest({
  id: "M06",
  title: "Un antojito sin motivo",
  status: "planned",
  category: "Disfrute",
  scene: "food",
  copy: {
    promise: "Algo rico solo porque sí.",
    hint: "Deja que Miga proponga una merienda y guarda una porción para compartir.",
  },
  palette: {
    accent: "#e39b49",
    surface: "#fff4e8",
    ink: "#3c2b24",
  },
  interaction: "Miga propone una merienda configurable y separa una porción para compartir.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "proposed",
      "customizing",
      "ready-to-share",
      "shared",
      "reduced-motion",
      "consent-pending",
    ],
    primaryInteraction: "Elegir una base, una combinación y un toque; luego compartir una porción.",
    reducedMotionFallback:
      "La propuesta, los ingredientes elegidos y el resultado compartido se comunican en texto; ninguna decisión depende de la animación.",
  },
  planner: {
    ingredients: [
      "Una base: tostada de pan, arepita o galleta sencilla",
      "Una combinación: banano y canela, manzana y mantequilla de maní, o yogur y fruta",
      "Un toque opcional: avena, semillas o cocoa sin azúcar",
      "Agua para acompañar y limpiar las manos",
    ],
    materials: [
      "Dos platos o servilletas",
      "Cuchillo de mesa y cuchara",
      "Un recipiente pequeño para separar la porción",
      "Superficie limpia",
    ],
    duration: "10–20 minutos",
    preparation: [
      "Preguntar qué ingredientes son cómodos para ambas personas.",
      "Elegir una base, una combinación y un toque opcional.",
      "Preparar una porción pequeña sobre una superficie limpia.",
      "Separar una parte antes de servir y compartirla sin presión.",
    ],
    freeAlternative:
      "Usar solo lo que ya haya en casa: una base disponible y fruta o canela; el toque opcional puede omitirse.",
    economicAlternative:
      "Preparar una base sencilla y compartir una sola fruta o bebida, sin comprar ingredientes especiales.",
    atHome: "En una mesa de la casa, con los teléfonos lejos durante los primeros minutos.",
    outdoors: "En un parque o espacio permitido para comer; llevar la merienda en un recipiente cerrado y recoger los residuos.",
    remote: "Cada persona prepara su combinación con lo que tenga y muestran la porción a cámara antes de probarla.",
    safety:
      "Confirmar alergias e intolerancias, especialmente a maní, lácteos, gluten y semillas; evitar contaminación cruzada, lavar manos y utensilios, y no usar alimentos en mal estado. La persona que come decide qué acepta.",
    consent:
      "Compartir es una invitación, no una obligación: preguntar antes de ofrecer, respetar un no y no interpretar la interacción como compra, reserva o promesa de disponibilidad.",
  },
  acceptance: [
    "Miga propone una combinación visible y permite sustituir base, combinación y toque sin recargar la página.",
    "El resultado expone ingredientes, duración, preparación, alternativas, modalidades, seguridad y consentimiento en un planner legible.",
    "La acción de compartir requiere confirmación explícita y comunica un estado semántico compartido sin afirmar que se contactó a alguien.",
    "La escena usa una ilustración SVG de Miga, tiene fallback textual y sigue siendo operable con prefers-reduced-motion.",
    "El módulo no depende de URLs externas, precios, negocios, disponibilidad ni datos personales para funcionar.",
  ],
} satisfies ModuleManifest);

export type M06OptionId = "tostada" | "arepita" | "galleta" | "banano-canela" | "manzana-mani" | "yogur-fruta" | "avena" | "semillas" | "cocoa";

export type M06Selection = {
  base: Extract<M06OptionId, "tostada" | "arepita" | "galleta">;
  combination: Extract<M06OptionId, "banano-canela" | "manzana-mani" | "yogur-fruta">;
  finish: Extract<M06OptionId, "avena" | "semillas" | "cocoa">;
};

export const m06Options = {
  bases: [
    { id: "tostada", label: "Tostada de pan", detail: "Crujiente y lista para montar." },
    { id: "arepita", label: "Arepita", detail: "Una base tibia y sencilla." },
    { id: "galleta", label: "Galleta sencilla", detail: "Una opción sin preparación de cocina." },
  ],
  combinations: [
    { id: "banano-canela", label: "Banano + canela", detail: "Dulce, suave y sin cubiertos especiales." },
    { id: "manzana-mani", label: "Manzana + mantequilla de maní", detail: "Fresca y cremosa; revisar alergias." },
    { id: "yogur-fruta", label: "Yogur + fruta", detail: "Fresca y adaptable; revisar lácteos." },
  ],
  finishes: [
    { id: "avena", label: "Avena", detail: "Un toque suave de textura." },
    { id: "semillas", label: "Semillas", detail: "Solo si son seguras para quienes comparten." },
    { id: "cocoa", label: "Cocoa sin azúcar", detail: "Aroma de chocolate sin prometer dulzor." },
  ],
} as const;

type M06Option = { label: string; detail: string };

function getOption<T extends readonly { id: string; label: string; detail: string }[]>(options: T, id: T[number]["id"]): T[number] {
  const option = options.find((candidate) => candidate.id === id);
  if (!option) throw new Error(`Opción M06 inválida: ${id}`);
  return option;
}

export function getM06Snack(selection: M06Selection): {
  base: M06Option;
  combination: M06Option;
  finish: M06Option;
  sentence: string;
} {
  const base = getOption(m06Options.bases, selection.base);
  const combination = getOption(m06Options.combinations, selection.combination);
  const finish = getOption(m06Options.finishes, selection.finish);

  return {
    base,
    combination,
    finish,
    sentence: `${base.label} con ${combination.label.toLowerCase()} y un toque de ${finish.label.toLowerCase()}.`,
  };
}

export type M06InteractionState = "proposed" | "customizing" | "ready-to-share" | "shared";

export function getM06InteractionState(input: { isCustomized: boolean; consent: boolean; shared: boolean }): M06InteractionState {
  if (input.shared) return "shared";
  if (input.isCustomized) return input.consent ? "ready-to-share" : "customizing";
  return "proposed";
}

export function getM06ShareMessage(snackSentence: string): string {
  return `Miga separó una porción de ${snackSentence} La invitación queda abierta, sin presión.`;
}
