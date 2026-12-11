import type { ModuleManifest } from "../types";
import { assertModuleManifest } from "../types";

/**
 * M07 stays planned until the app registry and a real redemption boundary can
 * consume this module. The planner intentionally describes a promise, not a
 * restaurant, price, inventory or allergy guarantee.
 */
export const M07_MANIFEST: ModuleManifest = assertModuleManifest({
  id: "M07",
  title: "La última porción es tuya",
  status: "planned",
  category: "Disfrute",
  scene: "food",
  copy: {
    promise: "Compartir la última porción con cuidado y sin presión.",
    hint: "Elige cómo quieres recibirla, revisa las alergias y da tu consentimiento.",
  },
  palette: {
    accent: "#c87552",
    surface: "#fff4e8",
    ink: "#3c302b",
  },
  interaction: "Miga acompaña la porción elegida hasta el lado de quien la recibe.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "portion_selected",
      "allergy_review",
      "consent_given",
      "ready_to_share",
    ],
    primaryInteraction: "Elegir una porción, declarar alergias o confirmar que no se conocen y aceptar el reparto.",
    reducedMotionFallback: "La porción aparece directamente junto a Miga y el estado se anuncia en texto.",
  },
  planner: {
    ingredients: [
      "La porción de comida o postre que ambas personas acuerden",
      "Acompañamiento opcional elegido por quien recibe",
      "Agua u otra bebida disponible para acompañar",
    ],
    materials: [
      "Un plato o recipiente limpio",
      "Cubiertos separados si hacen falta",
      "Servilleta y una superficie estable",
    ],
    duration: "20–40 minutos, según el alimento y el encuentro",
    preparation: [
      "Preguntar qué porción le apetece a la otra persona",
      "Revisar el empaque o la receta y separar utensilios limpios",
      "Servir la porción elegida sin asumir que debe aceptarla",
      "Comer, conversar o guardar la porción según lo acordado",
    ],
    freeAlternative: "Compartir algo que ya esté en casa y usar el plato disponible, sin comprar nada.",
    economicAlternative: "Elegir una porción sencilla para compartir y llevar agua de casa.",
    atHome: "Servir en una mesa despejada, preguntar antes de repartir y dejar una opción para cambiar de idea.",
    outdoors: "Usar una superficie limpia y estable; revisar clima, temperatura y reglas del lugar elegido.",
    remote: "Mostrar la porción en cámara, acordar qué come cada persona y compartir el primer bocado a distancia.",
    safety: "Leer la etiqueta o receta, declarar ingredientes relevantes y evitar servir si la información no es clara. Esto no sustituye indicaciones médicas ni garantiza ausencia de contaminación cruzada.",
    consent: "La persona que recibe elige o confirma la porción, declara sus restricciones y puede decir que no en cualquier momento.",
  },
  acceptance: [
    "El módulo permite elegir exactamente una de las porciones disponibles y comunica la selección.",
    "La escena SVG muestra una porción y un personaje vectorial local, con una transición GSAP por refs y una ruta textual equivalente.",
    "La persona debe declarar que no conoce alergias o escribir una advertencia antes de continuar.",
    "El consentimiento es explícito, revocable antes de preparar el reparto y no se envía a terceros.",
    "El planner muestra ingredientes, materiales, duración, preparación, alternativas, modalidades, seguridad y consentimiento.",
    "El módulo funciona sin WebGL y con reduced motion; el estado se anuncia mediante regiones semánticas accesibles.",
    "El módulo permanece planned hasta ser conectado al registro y a un límite de redención real sin inventar disponibilidad.",
  ],
});

export default M07_MANIFEST;
