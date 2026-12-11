import type { ModuleManifest } from "../types";
import { assertModuleManifest } from "../types";

export type M15Phase = "idle" | "track-selected" | "playlist-building" | "ready-to-dedicate";
export type M15ListenMode = "free" | "economic";
export type M15ContextMode = "home" | "outdoors" | "remote";

export type M15Track = {
  id: "warm" | "bright" | "quiet" | "brave" | "sunday";
  title: string;
  mood: string;
  description: string;
  character: "Momo" | "Pipo" | "Nubi";
};

export const M15_TRACKS: readonly M15Track[] = [
  {
    id: "warm",
    title: "Luz de ventana",
    mood: "cálida",
    description: "Para acompañar una conversación que no necesita prisa.",
    character: "Momo",
  },
  {
    id: "bright",
    title: "Bailar en la cocina",
    mood: "alegre",
    description: "Para celebrar lo pequeño, aunque los pasos no salgan iguales.",
    character: "Pipo",
  },
  {
    id: "quiet",
    title: "Nubes lentas",
    mood: "tranquila",
    description: "Para hacer espacio al silencio y a respirar juntos.",
    character: "Nubi",
  },
  {
    id: "brave",
    title: "Un poquito más",
    mood: "valiente",
    description: "Para acompañar un comienzo sin exigir que todo salga perfecto.",
    character: "Momo",
  },
  {
    id: "sunday",
    title: "Domingo sin reloj",
    mood: "suave",
    description: "Para estar cerca incluso cuando el plan es no hacer gran cosa.",
    character: "Pipo",
  },
] as const;

export const M15_MODE_COPY: Record<M15ListenMode, { label: string; description: string }> = {
  free: {
    label: "Modo libre",
    description: "Elige las pistas que quieras y usa una lista que ya tengas o tararéenlas juntos; no necesitas comprar ni suscribirte a nada.",
  },
  economic: {
    label: "Modo económico",
    description: "Elige una sola pista conceptual y conviértela en un momento breve con lo que ya hay en casa.",
  },
};

export const M15_CONTEXT_COPY: Record<M15ContextMode, { label: string; description: string }> = {
  home: {
    label: "En casa",
    description: "Compartan una bocina propia, tarareen o lean la selección desde el mismo sofá.",
  },
  outdoors: {
    label: "Al aire libre",
    description: "Lleven solo lo que ya tengan y elijan un lugar permitido donde puedan escuchar o cantar sin molestar a otras personas.",
  },
  remote: {
    label: "A distancia",
    description: "Cada persona puede reproducir su propia música o leer la misma selección; compartir pantalla, audio o cámara es opcional.",
  },
};

export const M15_MAX_TRACKS = 3;

export function getM15Track(id: string): M15Track | undefined {
  return M15_TRACKS.find((track) => track.id === id);
}

export function toggleM15Track(selected: readonly M15Track[], track: M15Track): M15Track[] {
  const alreadySelected = selected.some((item) => item.id === track.id);
  if (alreadySelected) return selected.filter((item) => item.id !== track.id);
  if (selected.length >= M15_MAX_TRACKS) return [...selected];
  return [...selected, track];
}

export function canPrepareM15(input: { selected: readonly M15Track[]; consent: boolean }): boolean {
  return input.selected.length > 0 && input.consent;
}

export function getM15SemanticState(input: {
  phase: M15Phase;
  consent: boolean;
  prepared: boolean;
  reducedMotion: boolean;
  selectedCount: number;
}): string {
  if (input.prepared) return "ready-to-dedicate";
  if (input.selectedCount === 0) return "idle";
  if (!input.consent) return "consent-pending";
  if (input.reducedMotion) return "reduced-motion";
  return input.phase;
}

export const m15Manifest: ModuleManifest = assertModuleManifest({
  id: "M15",
  title: "Una banda sonora para ti",
  status: "planned",
  category: "Conexión",
  scene: "music",
  copy: {
    promise: "Una selección pequeña para acompañarte de verdad.",
    hint: "Escoge una canción imaginada o arma una mini playlist.",
  },
  palette: {
    accent: "#8d6bc1",
    surface: "#fff5e5",
    ink: "#253d33",
  },
  interaction: "La persona escoge hasta tres pistas conceptuales para armar una mini playlist local, sin reproducir audio ni enviar mensajes.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "track-selected",
      "playlist-building",
      "consent-pending",
      "ready-to-dedicate",
      "reduced-motion",
    ],
    primaryInteraction: "Seleccionar o quitar pistas, revisar la lista y confirmar de forma explícita que desea preparar la dedicatoria local.",
    reducedMotionFallback: "Las notas permanecen quietas y la selección se comunica con texto, estados aria-live y aria-pressed; ninguna decisión depende de la animación.",
  },
  planner: {
    ingredients: [
      "Una intención para acompañar a la otra persona",
      "Una canción que ya conozcan o una de las pistas conceptuales de esta tarjeta",
      "Un momento sin obligación de conversar o bailar",
    ],
    materials: [
      "Un dispositivo o bocina que ya tengan, opcional",
      "Audífonos propios para una versión a distancia, opcional",
      "Una nota de papel o del dispositivo para guardar la selección, opcional",
    ],
    duration: "10–30 minutos, según quieran escuchar, tararear o simplemente compartir la selección",
    preparation: [
      "Preguntar si la otra persona quiere recibir una selección o prefiere elegirla contigo.",
      "Escoger una pista para un momentito breve o hasta tres para una mini playlist.",
      "Decidir dónde y cuándo compartirla, sin suponer que habrá disponibilidad o conexión.",
      "Confirmar que se puede pausar, cambiar de canción o cancelar en cualquier momento.",
    ],
    freeAlternative: "Tararear, cantar, leer los títulos en voz alta o usar una playlist que ya tengan; no hace falta una app, compra ni suscripción.",
    economicAlternative: "Elegir una sola pista y compartirla desde un dispositivo propio, sin comprar equipo, entradas ni canciones nuevas.",
    atHome: "Bajar el volumen solo si ambas personas lo prefieren, preparar una bebida y dejar que el silencio también sea parte del plan.",
    outdoors: "Escoger un sitio permitido y respetar a quienes estén cerca; usar audífonos o cantar suavemente si el lugar lo requiere.",
    remote: "Cada persona puede escuchar desde su propio dispositivo y compartir solo el título o la intención; no se graba ni se envía audio desde esta tarjeta.",
    safety: "No compartir datos personales, enlaces desconocidos ni archivos de audio. Mantener un volumen seguro y detener el momentito si alguien se siente incómodo o necesita silencio.",
    consent: "La persona destinataria decide si quiere recibir la selección, escucharla ahora, compartir audio o retirarse. El consentimiento puede revocarse y preparar la dedicatoria no envía nada ni obliga a responder.",
  },
  acceptance: [
    "El módulo permite seleccionar y quitar pistas conceptuales, con un máximo de tres, sin consultar APIs ni inventar disponibilidad, precios o enlaces.",
    "La escena usa personajes SVG del universo Momentitos y anima notas sobre refs GSAP cuando hay movimiento disponible; la selección sigue siendo funcional sin audio real.",
    "Cada pista se controla con botones de teclado y aria-pressed; el estado de la playlist, la selección y la preparación se anuncia mediante aria-live.",
    "La ruta prefers-reduced-motion conserva la selección, el contenido textual y todas las acciones sin depender de movimiento.",
    "La dedicatoria solo se prepara después de una confirmación explícita y puede revocarse localmente; no se envían mensajes, no se reproduce audio y no se contacta a terceros.",
    "El planner incluye ingredientes, materiales, duración, preparación, modos libre y económico, casa, exterior, remoto, seguridad y consentimiento.",
  ],
});

export default m15Manifest;
