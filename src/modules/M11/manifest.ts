import type { ModuleManifest } from "../types";
import { assertModuleManifest } from "../types";

export type M11PlannerMode = "home" | "outdoors" | "remote";
export type M11MaterialMode = "physical" | "free";
export type M11PlayerCount = 2 | 3 | 4;
export type M11RoundCount = 3 | 5 | 7;
export type M11DiceValue = 1 | 2 | 3 | 4 | 5 | 6;
export type M11TokenId = "question" | "memory" | "care" | "play";

export type M11Token = {
  id: M11TokenId;
  label: string;
  shortLabel: string;
  prompt: string;
  passOption: string;
};

export const M11_TOKEN_OPTIONS: readonly M11Token[] = [
  {
    id: "question",
    label: "Pregunta ligera",
    shortLabel: "Pregunta",
    prompt: "¿Qué pequeño plan te gustaría repetir pronto con tus amistades?",
    passOption: "Cambiar por una pregunta más sencilla o pasar sin explicar por qué.",
  },
  {
    id: "memory",
    label: "Recuerdo compartido",
    shortLabel: "Recuerdo",
    prompt: "Cuenta un recuerdo amable que quieras compartir, solo si te nace.",
    passOption: "Elegir un recuerdo inventado o cambiar la ficha sin contar nada personal.",
  },
  {
    id: "care",
    label: "Gesto de cuidado",
    shortLabel: "Cuidado",
    prompt: "Nombra una forma sencilla de apoyarse esta semana, sin convertirla en obligación.",
    passOption: "Cambiar por una idea neutral de descanso o pasar la ronda.",
  },
  {
    id: "play",
    label: "Minihistoria",
    shortLabel: "Juego",
    prompt: "Elijan una palabra y construyan una minihistoria de dos frases, una frase por turno.",
    passOption: "Cambiar la palabra o dejar la historia para otra ronda.",
  },
] as const;

export const M11_PLAYER_OPTIONS: readonly { value: M11PlayerCount; label: string }[] = [
  { value: 2, label: "2 personas" },
  { value: 3, label: "3 personas" },
  { value: 4, label: "4 personas" },
] as const;

export const M11_ROUND_OPTIONS: readonly { value: M11RoundCount; label: string }[] = [
  { value: 3, label: "3 rondas · breve" },
  { value: 5, label: "5 rondas · tranquila" },
  { value: 7, label: "7 rondas · larga" },
] as const;

export const M11_MODE_COPY: Record<M11PlannerMode, { label: string; description: string }> = {
  home: {
    label: "En casa",
    description: "Usen una superficie despejada, acuerden quién empieza y dejen las fichas a la vista para que cualquiera pueda cambiarlas.",
  },
  outdoors: {
    label: "Al aire libre",
    description: "Lleven solo objetos pequeños y seguros a un lugar permitido; revisen directamente las reglas del sitio y el clima.",
  },
  remote: {
    label: "A distancia",
    description: "Cada persona puede usar la versión en pantalla o sus propios objetos. Conectarse es opcional y no se graba nada desde esta tarjeta.",
  },
};

export const m11Manifest: ModuleManifest = assertModuleManifest({
  id: "M11",
  title: "Amistad en juego",
  status: "ready",
  category: "Juego",
  scene: "game",
  copy: {
    promise: "Una tarde de juegos sin marcador serio.",
    hint: "Lancen, saquen una ficha y dejen que la conversación encuentre su ritmo.",
  },
  palette: {
    accent: "#d15d76",
    surface: "#fff2ef",
    ink: "#3b2b37",
  },
  interaction: "Configurar participantes y rondas, lanzar un dado, sacar una ficha y confirmar cada ronda con consentimiento.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "configured",
      "dice-rolled",
      "token-drawn",
      "consent-pending",
      "round-ready",
      "game-complete",
      "paused",
      "reduced-motion",
    ],
    primaryInteraction: "El dado crea el avance de la ronda y la ficha propone una dinámica que todas las personas pueden aceptar, cambiar o pasar.",
    reducedMotionFallback: "La partida completa se puede jugar con selectores, botones, texto de la ficha y estados anunciados; el movimiento del dado y las fichas es decorativo.",
  },
  planner: {
    ingredients: [
      "Un dado de seis caras; puede ser el dado visible en esta tarjeta.",
      "Cuatro fichas o símbolos: pregunta, recuerdo, cuidado y juego.",
      "Una lista de participantes que pueden usar alias o solo turnos, sin compartir nombres.",
      "Un límite acordado de 3, 5 o 7 rondas.",
    ],
    materials: [
      "Una superficie estable o esta versión digital en pantalla.",
      "Papel reutilizado y cuatro objetos pequeños ya disponibles para la alternativa gratuita.",
      "Un lápiz opcional para anotar ideas, nunca respuestas privadas.",
      "Agua y pausas disponibles si alguien las necesita.",
    ],
    duration: "20–45 minutos, ajustable al ritmo y energía del grupo",
    preparation: [
      "Acordar quiénes quieren jugar, cuántas rondas tienen sentido y qué temas prefieren evitar.",
      "Elegir la versión física o gratuita en pantalla; no hace falta comprar un juego ni contactar a un proveedor.",
      "Definir el orden de turnos y recordar que cualquier persona puede pasar, cambiar la ficha o pausar.",
      "Avanzar tantas casillas como indique el dado, sacar una ficha y leerla. Si alguien prefiere pasar, cambien de turno sin pedir explicaciones.",
    ],
    freeAlternative: "Dibujar cuatro símbolos en papel reutilizado o asignarlos a cuatro dedos de la mano; el dado puede sustituirse por números del 1 al 6 escritos en papel y mezclados.",
    economicAlternative: "Usar tapas, monedas fuera de circulación o trozos de papel que ya tengan en casa como fichas; no se requiere comprar materiales ni reservar un lugar.",
    atHome: "Jueguen en una mesa o en el suelo con una zona despejada y mantengan fuera del juego cualquier objeto que pueda causar tropiezos o accidentes.",
    outdoors: "Elijan un lugar permitido y seguro, protejan las fichas del viento y confirmen directamente sus normas; la tarjeta no afirma disponibilidad ni acceso.",
    remote: "Elijan a quien llevará el tablero y leerá el dado y la ficha por el canal acordado. Las pantallas no se sincronizan. Pueden usar papel y compartir solo lo que quieran.",
    safety: "No usar el juego para presionar confesiones, retos físicos, consumo, gastos o contacto no deseado. Evitar piezas pequeñas cerca de niñas, niños o mascotas; pausar si alguien se incomoda.",
    consent: "Cada ronda necesita un sí libre y actual. Se puede responder, cambiar la ficha, inventar una respuesta, pasar o terminar sin justificarlo; el consentimiento se puede retirar en cualquier momento.",
  },
  acceptance: [
    "La persona puede configurar entre 2 y 4 participantes y 3, 5 o 7 rondas antes de iniciar la partida.",
    "El dado genera un avance de 1 a 6 y la ficha seleccionada propone una dinámica breve sin afirmar disponibilidad, precio ni proveedor.",
    "La ronda no se puede confirmar hasta sacar una ficha y activar el consentimiento explícito; cambiar o pasar revoca la confirmación pendiente.",
    "La alternativa gratuita funciona con papel, objetos ya disponibles o los controles en pantalla, sin compra, reserva, cuenta ni contacto externo.",
    "El planner muestra ingredientes, materiales, duración, preparación, alternativas, casa, exterior, remoto, seguridad y consentimiento.",
    "La ruta accesible expone todos los estados y acciones con controles de teclado, texto anunciado y comportamiento equivalente con prefers-reduced-motion.",
    "Pasar avanza a la siguiente ronda o cierra la última sin darla por aceptada. Pausar permite reconsiderar el acuerdo. Nadie debe responder, grabarse ni dar datos personales.",
  ],
});

export function getM11Token(tokenId: M11TokenId): M11Token {
  const token = M11_TOKEN_OPTIONS.find((candidate) => candidate.id === tokenId);
  if (!token) throw new Error(`Ficha M11 inválida: ${tokenId}`);
  return token;
}

export function rollM11Dice(random: () => number = Math.random): M11DiceValue {
  const sample = random();
  const normalized = Number.isFinite(sample) ? Math.max(0, Math.min(0.999999, sample)) : 0;
  return (Math.floor(normalized * 6) + 1) as M11DiceValue;
}

export function drawM11Token(random: () => number = Math.random, previous?: M11TokenId): M11TokenId {
  const options = M11_TOKEN_OPTIONS.filter((token) => token.id !== previous);
  const sample = random();
  const normalized = Number.isFinite(sample) ? Math.max(0, Math.min(0.999999, sample)) : 0;
  return options[Math.floor(normalized * options.length)].id;
}

export type M11SemanticState =
  | "idle"
  | "configured"
  | "dice-rolled"
  | "token-drawn"
  | "consent-pending"
  | "round-ready"
  | "game-complete"
  | "paused";

export function getM11SemanticState(input: {
  started: boolean;
  diceValue: M11DiceValue | null;
  tokenSelected: boolean;
  consent: boolean;
  roundConfirmed: boolean;
  completed: boolean;
  paused: boolean;
}): M11SemanticState {
  if (!input.started) return "idle";
  if (input.paused) return "paused";
  if (input.completed) return "game-complete";
  if (input.roundConfirmed && input.consent) return "round-ready";
  if (input.tokenSelected && !input.consent) return "consent-pending";
  if (input.tokenSelected) return "token-drawn";
  if (input.diceValue !== null) return "dice-rolled";
  return "configured";
}
