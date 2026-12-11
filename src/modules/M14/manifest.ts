import type { ModuleManifest } from "../types";
import { assertModuleManifest } from "../types";

export type M14Phase = "idle" | "opening" | "letter-revealed";

export type M14SemanticState =
  | "idle"
  | "consent-pending"
  | "envelope-ready"
  | "opening"
  | "letter-revealed"
  | "proposal-prepared-local-only"
  | "reduced-motion";

export type M14PlannerMode = "home" | "outdoors" | "remote";

export const M14_MAX_RECIPIENT_LENGTH = 60;
export const M14_MAX_MESSAGE_LENGTH = 600;

export const M14_DEFAULT_MESSAGE =
  "Gracias por estar en mi vida. Hay cosas que no necesitan una gran ocasión para decirse: me alegra compartir contigo los días normales, las conversaciones inesperadas y todo lo que todavía nos falta vivir.";

export function normalizeM14Text(value: string, maxLength: number): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n?/g, "\n")
    .slice(0, maxLength)
    .trim();
}

export function getM14LetterMessage(message: string): string {
  return normalizeM14Text(message, M14_MAX_MESSAGE_LENGTH) || M14_DEFAULT_MESSAGE;
}

export function canRevealM14Letter(input: {
  phase: M14Phase;
  consent: boolean;
  message: string;
}): boolean {
  return input.phase === "idle" && input.consent && getM14LetterMessage(input.message).length > 0;
}

export function getM14SemanticState(input: {
  phase: M14Phase;
  consent: boolean;
  reducedMotion: boolean;
  prepared: boolean;
  hasDraft: boolean;
}): M14SemanticState {
  if (input.prepared) return "proposal-prepared-local-only";
  if (input.phase === "opening") return "opening";
  if (input.phase === "letter-revealed") return "letter-revealed";
  if (!input.hasDraft) return "idle";
  if (!input.consent) return "consent-pending";
  if (input.reducedMotion) return "reduced-motion";
  return "envelope-ready";
}

export const M14_MODE_COPY: Record<M14PlannerMode, { label: string; description: string }> = {
  home: {
    label: "En casa",
    description: "Busquen un rincón tranquilo, una luz amable y unos minutos para leer sin tener que responder de inmediato.",
  },
  outdoors: {
    label: "Al aire libre",
    description: "Si la carta se lee afuera, elijan un lugar permitido y estable donde el papel o el dispositivo estén protegidos del clima.",
  },
  remote: {
    label: "A distancia",
    description: "Compartan la pantalla solo si ambas personas quieren; también pueden leer la carta cada una desde su propio espacio.",
  },
};

export const m14Manifest: ModuleManifest = assertModuleManifest({
  id: "M14",
  title: "Algo que nunca te dije",
  status: "planned",
  category: "Palabras",
  scene: "letter",
  copy: {
    promise: "Una carta que llevaba tiempo esperando.",
    hint: "Escribe unas líneas y abre el sobre cuando estés listo.",
  },
  palette: {
    accent: "#cf7566",
    surface: "#fff5e5",
    ink: "#3f2f2c",
  },
  interaction: "La persona redacta una carta local y abre un sobre ilustrado para revelar el mensaje sin enviarlo automáticamente.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "consent-pending",
      "envelope-ready",
      "opening",
      "letter-revealed",
      "proposal-prepared-local-only",
      "reduced-motion",
    ],
    primaryInteraction: "Escribir o conservar el mensaje sugerido, confirmar que desea abrirlo y activar el sobre para revelar la carta.",
    reducedMotionFallback: "El sobre cambia directamente a estado abierto y la carta queda visible como texto; ninguna decisión depende de la animación.",
  },
  planner: {
    ingredients: [
      "Una intención que quieras decir con honestidad",
      "Un mensaje propio o la sugerencia incluida en la tarjeta",
      "Tiempo para leer y recibir la carta sin prisa",
    ],
    materials: [
      "Un dispositivo para abrir la tarjeta",
      "Papel y sobre propios, opcionales para una versión física",
      "Un lugar con privacidad suficiente para leer",
    ],
    duration: "10–20 minutos, o el tiempo que cada persona necesite para leer y responder",
    preparation: [
      "Escribir solo lo que te resulte cómodo compartir y revisar el texto antes de abrir el sobre.",
      "Elegir si la carta se leerá a solas, en compañía o en otro momento.",
      "Preguntar si la otra persona quiere leerla ahora o prefiere guardarla para después.",
      "Dejar espacio para una respuesta, un silencio o ninguna respuesta; la carta no exige una reacción.",
    ],
    freeAlternative: "Usar la carta en pantalla o escribir unas líneas en una hoja que ya tengan; no hace falta comprar nada.",
    economicAlternative: "Reutilizar un sobre, una hoja o una nota del dispositivo en lugar de adquirir papelería nueva.",
    atHome: "Leerla en una mesa, sofá o rincón cómodo, con notificaciones silenciadas solo si ambas personas lo prefieren.",
    outdoors: "Elegir un sitio permitido, tranquilo y protegido del sol, viento, lluvia y miradas no deseadas.",
    remote: "Cada persona puede leer desde su propio espacio; compartir pantalla, cámara, voz o la carta completa es opcional.",
    safety: "No incluir contraseñas, direcciones, documentos, información de salud ni datos de terceras personas. Detener la lectura si genera angustia y buscar apoyo de confianza cuando sea necesario.",
    consent: "La persona que recibe decide cuándo leer, si quiere responder y si desea conservar o borrar la carta. Escribir o abrirla no obliga a enviarla, reunirse ni continuar la conversación.",
  },
  acceptance: [
    "El módulo permite escribir un destinatario opcional y un mensaje limitado localmente, sin persistirlo ni enviarlo a terceros.",
    "La interacción muestra un sobre vectorial que se abre mediante refs GSAP y comunica los estados idle, consent-pending, opening y letter-revealed.",
    "La carta revelada se presenta como texto HTML legible y no depende de WebGL, audio, cámara, micrófono, ubicación ni permisos del dispositivo.",
    "La ruta prefers-reduced-motion abre el sobre sin animación y conserva las mismas acciones, estados y contenido textual.",
    "La confirmación explícita permite preparar una propuesta local únicamente después de revelar la carta; no envía mensajes, crea reservas ni confirma disponibilidad.",
    "El planner muestra ingredientes, materiales, duración, preparación, alternativas, casa, exterior, remoto, seguridad y consentimiento.",
    "Los límites de longitud y la limpieza de caracteres de control reducen la exposición accidental de datos dentro de la vista local.",
  ],
});

export default m14Manifest;
