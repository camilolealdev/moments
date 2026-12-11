import type { ModuleManifest } from "../types";
import { assertModuleManifest } from "../types";

export type M16Mode = "listen" | "silence" | "phrase";
export type M16Phase = "idle" | "mode-selected" | "phrase-draft" | "consent-pending" | "ready" | "revoked";
export type M16ContextMode = "home" | "outdoors" | "remote";

export type M16Phrase = {
  id: "here" | "time" | "company" | "ask";
  text: string;
  note: string;
};

export const M16_MODES: readonly { id: M16Mode; label: string; description: string }[] = [
  {
    id: "listen",
    label: "Escuchar",
    description: "Te doy mi atención sin apresurar una solución ni pedirte que estés bien.",
  },
  {
    id: "silence",
    label: "Acompañar en silencio",
    description: "Podemos compartir un rato tranquilo; no tienes que explicar nada.",
  },
  {
    id: "phrase",
    label: "Preparar una frase",
    description: "Elige una frase local para abrir la puerta, sin enviarla desde aquí.",
  },
] as const;

export const M16_PHRASES: readonly M16Phrase[] = [
  { id: "here", text: "Estoy aquí contigo. No tienes que resolverlo ahora.", note: "Presencia sin presión" },
  { id: "time", text: "Podemos ir despacio; tengo tiempo para escucharte.", note: "Tiempo compartido" },
  { id: "company", text: "Si quieres, te acompaño en silencio. También está bien no hablar.", note: "Silencio acompañado" },
  { id: "ask", text: "¿Qué necesitarías de mí hoy: escuchar, compañía o un poco de espacio?", note: "Pregunta con opciones" },
] as const;

export const M16_CONTEXT_COPY: Record<M16ContextMode, { label: string; description: string }> = {
  home: {
    label: "En casa",
    description: "Preparen agua, una manta o un lugar cómodo; la conversación puede pausarse cuando quieran.",
  },
  outdoors: {
    label: "Al aire libre",
    description: "Elijan un lugar permitido y tranquilo; pueden caminar o sentarse sin convertirlo en una obligación.",
  },
  remote: {
    label: "A distancia",
    description: "Acuerden una llamada o un chat que ya tengan; esta tarjeta no inicia, graba ni envía comunicaciones.",
  },
};

export function getM16Mode(mode: string): (typeof M16_MODES)[number] | undefined {
  return M16_MODES.find((item) => item.id === mode);
}

export function getM16Phrase(id: string): M16Phrase | undefined {
  return M16_PHRASES.find((phrase) => phrase.id === id);
}

export function canPrepareM16(input: { mode: M16Mode | null; consent: boolean; phrase: M16Phrase | null }): boolean {
  if (!input.mode || !input.consent) return false;
  return input.mode !== "phrase" || Boolean(input.phrase);
}

export function getM16SemanticState(input: {
  phase: M16Phase;
  mode: M16Mode | null;
  phrase: M16Phrase | null;
  consent: boolean;
  prepared: boolean;
  reducedMotion: boolean;
}): string {
  if (input.prepared) return "ready";
  if (input.reducedMotion) return "reduced-motion";
  if (!input.mode) return input.phase === "revoked" ? "revoked" : "idle";
  if (!input.consent) return input.phrase || input.mode !== "phrase" ? "consent-pending" : "phrase-draft";
  return input.phase;
}

export const m16Manifest: ModuleManifest = assertModuleManifest({
  id: "M16",
  title: "Hoy no tienes que hacerte el fuerte",
  status: "planned",
  category: "Cuidado",
  scene: "hug",
  copy: {
    promise: "Estar contigo sin arreglarlo todo.",
    hint: "Escoge cómo acompañar: escuchar, guardar silencio o preparar una frase.",
  },
  palette: {
    accent: "#7792c8",
    surface: "#eef2ff",
    ink: "#253d33",
  },
  interaction: "La persona elige una forma de compañía y, si quiere, prepara una frase local sin diagnóstico, envío ni API.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: ["idle", "mode-selected", "phrase-draft", "consent-pending", "ready", "revoked", "reduced-motion"],
    primaryInteraction: "Elegir un modo de acompañamiento, revisar sus límites y confirmar o revocar el consentimiento local.",
    reducedMotionFallback: "Los personajes quedan quietos y los modos, frases y límites se leen como texto; ninguna decisión depende de movimiento.",
  },
  planner: {
    ingredients: [
      "Disponibilidad para escuchar sin interrumpir ni diagnosticar",
      "Una pregunta abierta y una respuesta que respete el silencio",
      "Un acuerdo claro sobre qué necesita la otra persona hoy",
    ],
    materials: [
      "Un lugar cómodo y agua, opcionales",
      "Papel o una nota local para copiar una frase, opcional",
      "Un canal que ambas personas ya hayan acordado, solo si desean usarlo",
    ],
    duration: "15–45 minutos, o el tiempo que ambas personas acuerden",
    preparation: [
      "Preguntar si la otra persona quiere ser escuchada, acompañada en silencio o recibir una frase.",
      "Acordar una duración, una señal para pausar y si se desea contacto en persona o a distancia.",
      "Escuchar sin convertir lo compartido en diagnóstico, consejo obligatorio o promesa de resolverlo.",
      "Cerrar preguntando qué necesita después y recordar que el consentimiento puede retirarse en cualquier momento.",
    ],
    freeAlternative: "Sentarse o caminar juntos, respirar a su ritmo y decir una frase propia sin usar ninguna app ni comprar nada.",
    economicAlternative: "Usar lo que ya haya en casa: una bebida, una manta y una nota de papel para acordar límites.",
    atHome: "Crear un rincón tranquilo, reducir interrupciones y dejar una salida sencilla si alguien quiere estar a solas.",
    outdoors: "Elegir un espacio público permitido y seguro, avisar a alguien de confianza si hace falta y conservar la opción de volver.",
    remote: "Usar una llamada o chat ya acordado; la cámara, el audio y la respuesta son opcionales y esta tarjeta no registra nada.",
    safety: "Esta experiencia no diagnostica, no sustituye atención profesional y no promete resolver una crisis. Si existe peligro inmediato o alguien puede hacerse daño, buscar ayuda local de emergencia o a una persona de confianza; detener la actividad si genera presión.",
    consent: "La otra persona decide si quiere hablar, guardar silencio, recibir una frase o no hacer nada. El consentimiento debe ser explícito, informado y revocable; preparar una frase aquí no la envía ni obliga a responder.",
  },
  acceptance: [
    "El módulo permite elegir escuchar, acompañar en silencio o preparar una frase local, sin APIs, envío real ni diagnóstico.",
    "La escena usa personajes SVG del universo Momentitos y anima detalles decorativos con GSAP sobre refs sin depender de WebGL.",
    "Las acciones son operables con teclado y exponen aria-pressed, etiquetas y estados aria-live comprensibles.",
    "prefers-reduced-motion conserva todas las opciones, el texto y las acciones; el fallback no depende de la animación.",
    "La preparación exige consentimiento explícito, puede revocarse localmente y no crea una promesa de disponibilidad ni atención profesional.",
    "El planner incluye ingredientes, materiales, duración, preparación, alternativas gratis y económicas, casa, exterior, remoto, seguridad y consentimiento.",
  ],
});

export default m16Manifest;
