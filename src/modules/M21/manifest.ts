import { assertModuleManifest, type ModuleManifest } from "../types";

export type M21SceneId = (typeof M21_SCENES)[number]["id"];
export type M21FrameId = (typeof M21_FRAMES)[number]["id"];
export type M21PhraseId = (typeof M21_PHRASES)[number]["id"];
export type M21Mode = "home" | "outdoors" | "remote";

export const M21_SCENES = [
  {
    id: "window-light" as const,
    label: "Luz de ventana",
    description: "Una luz tranquila entrando por la ventana, con dos siluetas cerca.",
    cue: "Un momento sencillo que se vuelve recuerdo.",
  },
  {
    id: "street-colors" as const,
    label: "Colores de la calle",
    description: "Una esquina conocida, sombras largas y dos personas caminando sin prisa.",
    cue: "La ciudad también puede ser un álbum compartido.",
  },
  {
    id: "shared-table" as const,
    label: "Mesa compartida",
    description: "Un detalle de manos, tazas y algo rico en medio de la conversación.",
    cue: "No hace falta una ocasión especial para guardar una escena.",
  },
] as const;

export const M21_FRAMES = [
  {
    id: "wide" as const,
    label: "Plano abierto",
    description: "Deja espacio para el lugar, la luz y quienes están en él.",
    viewBox: { x: 64, y: 46, width: 512, height: 276 },
  },
  {
    id: "portrait" as const,
    label: "Retrato cercano",
    description: "Acerca la escena a las expresiones y la compañía.",
    viewBox: { x: 174, y: 30, width: 292, height: 308 },
  },
  {
    id: "detail" as const,
    label: "Detalle simbólico",
    description: "Encuadra manos, objetos o una pequeña señal de cariño.",
    viewBox: { x: 116, y: 86, width: 408, height: 196 },
  },
] as const;

export const M21_PHRASES = [
  {
    id: "ordinary-day" as const,
    label: "Un día cualquiera, pero juntos.",
  },
  {
    id: "keep-this" as const,
    label: "Esto también merece quedarse.",
  },
  {
    id: "here-we-are" as const,
    label: "Aquí estamos.",
  },
] as const;

export const M21_MODE_COPY: Record<M21Mode, { label: string; description: string }> = {
  home: {
    label: "Desde casa",
    description: "Preparar el momento junto a una ventana, una mesa o cualquier rincón que ya conozcan.",
  },
  outdoors: {
    label: "En exterior",
    description: "Elegir un lugar conocido y revisar directamente luz, clima, permisos y seguridad antes de salir.",
  },
  remote: {
    label: "A distancia",
    description: "Imaginar la misma foto desde dos lugares y compartir la intención por el canal que ustedes ya usan, sin enviar desde esta tarjeta.",
  },
};

export type M21SemanticState =
  | "idle"
  | "scene-selected"
  | "framing-selected"
  | "phrase-selected"
  | "consent-pending"
  | "consent-given"
  | "consent-revoked"
  | "prepared-local"
  | "reduced-motion";

export const m21Manifest: ModuleManifest = assertModuleManifest({
  id: "M21",
  title: "Una foto que todavía no existe",
  status: "ready",
  category: "Recuerdos",
  scene: "custom",
  copy: {
    promise: "Imaginar una fotografía simbólica antes de salir a buscarla.",
    hint: "Elige una escena, un encuadre y una frase. La imagen se queda en la imaginación.",
  },
  palette: {
    accent: "#cf8c73",
    surface: "#fff5e5",
    ink: "#3f3330",
  },
  interaction: "Elegir una escena, un encuadre y una frase para preparar un cierre local sin abrir la cámara ni guardar una imagen.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "scene-selected",
      "framing-selected",
      "phrase-selected",
      "consent-pending",
      "consent-given",
      "consent-revoked",
      "prepared-local",
      "reduced-motion",
    ],
    primaryInteraction: "Construir una intención fotográfica con tres decisiones y confirmarla de forma explícita y revocable.",
    reducedMotionFallback: "La escena, el encuadre, la frase, el consentimiento y el resumen quedan disponibles como texto, botones y estados; ninguna animación es necesaria.",
  },
  planner: {
    ingredients: [
      "Una escena cotidiana que ambos quieran recordar",
      "Una frase breve o una palabra compartida",
      "Luz disponible en el lugar elegido",
      "Tiempo para mirar y decidir sin prisa",
    ],
    materials: [
      "Papel y lápiz para dibujar el encuadre, si les sirve",
      "Un objeto o detalle que ya tenga significado",
      "Una superficie o lugar seguro para detenerse",
      "Cámara opcional solo si ustedes deciden usarla después, fuera de esta tarjeta",
    ],
    duration: "15–30 minutos para imaginarla. El momento real queda a elección de ustedes",
    preparation: [
      "Elegir una escena que sea posible y cómoda para las personas involucradas.",
      "Decidir qué queda dentro del encuadre y qué prefieren dejar fuera.",
      "Escoger una frase que describa la intención, sin convertirla en obligación.",
      "Acordar si la fotografía se hará algún día, se dibujará o se quedará solo como idea.",
    ],
    freeAlternative: "Dibujar el marco en una hoja, describir la escena en voz alta y guardar la frase solo en la conversación. No hace falta cámara ni compra.",
    economicAlternative: "Aprovechar la luz de una ventana y un objeto que ya tengan. Si cambia la luz, dibujar el encuadre en papel reutilizado.",
    atHome: "Buscar una ventana, una mesa o un rincón conocido. Despejar solo lo necesario y respetar la privacidad del hogar.",
    outdoors: "Elegir un lugar público o privado que ustedes ya conozcan. Verificar directamente clima, luz, permisos, accesibilidad y seguridad.",
    remote: "Cada persona puede imaginar su mitad de la escena desde donde está y compartir la intención por su canal habitual. Esta tarjeta no envía nada.",
    safety: "No fotografiar ni describir a personas, menores, documentos, domicilios u objetos identificables sin permiso. No entrar en lugares inseguros, cruzar calles por una imagen ni exponerse para lograr un encuadre.",
    consent: "Todas las personas que aparecerían en la escena acuerdan la idea, el encuadre y el destino de cualquier foto futura. El consentimiento se puede retirar sin explicaciones y esta tarjeta no captura, sube ni guarda imágenes.",
  },
  acceptance: [
    "M21 funciona como demo local sin redención real y expresa una fotografía simbólica sin inventar disponibilidad ni servicios.",
    "La persona puede elegir una escena, un encuadre y una frase, incluyendo una frase propia limitada y sanitizada.",
    "La escena muestra un marco SVG vectorial con Momo y Pipo sin abrir cámara, pedir permisos, subir archivos ni guardar imágenes.",
    "El resumen final es un cierre local que prepara una intención; no envía mensajes, no copia datos a terceros y explica ese límite.",
    "La interfaz comunica estados semánticos, usa botones y controles de teclado, anuncia cambios con aria-live y ofrece un fallback textual equivalente.",
    "prefers-reduced-motion conserva toda la selección, el resumen y la ruta funcional sin depender de la animación.",
    "El planner incluye ingredientes, materiales, duración, preparación, alternativas gratis y económicas, casa, exterior, remoto, seguridad y consentimiento.",
    "El consentimiento es explícito y revocable; al retirarlo, la intención preparada deja de estar lista para compartir.",
  ],
});

export function getM21Scene(id: M21SceneId): (typeof M21_SCENES)[number] {
  return M21_SCENES.find((scene) => scene.id === id) ?? M21_SCENES[0];
}

export function getM21Frame(id: M21FrameId): (typeof M21_FRAMES)[number] {
  return M21_FRAMES.find((frame) => frame.id === id) ?? M21_FRAMES[0];
}

export function sanitizeM21Phrase(input: string): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140)
    .replace(/[\uD800-\uDBFF]$/, "");
}

export function canPrepareM21(input: {
  sceneId: M21SceneId | null;
  frameId: M21FrameId | null;
  phrase: string;
  consent: boolean;
}): boolean {
  return Boolean(input.sceneId && input.frameId && sanitizeM21Phrase(input.phrase) && input.consent);
}

export function getM21SemanticState(input: {
  sceneSelected: boolean;
  frameSelected: boolean;
  phraseSelected: boolean;
  consent: boolean;
  consentRevoked?: boolean;
  prepared: boolean;
  reducedMotion?: boolean;
}): M21SemanticState {
  if (input.prepared) return "prepared-local";
  if (input.reducedMotion) return "reduced-motion";
  if (!input.sceneSelected) return "idle";
  if (!input.frameSelected) return "scene-selected";
  if (!input.phraseSelected) return "framing-selected";
  if (input.consentRevoked) return "consent-revoked";
  if (!input.consent) return "consent-pending";
  return "consent-given";
}
