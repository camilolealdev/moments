import type { ModuleManifest } from "../types";
import { assertModuleManifest } from "../types";

export type M19Role = "teach" | "learn";
export type M19Phase =
  | "idle"
  | "skill-selected"
  | "role-selected"
  | "steps-revealed"
  | "practicing"
  | "practice-complete";
export type M19ContextMode = "home" | "outdoors" | "remote";

export type M19Skill = {
  id: string;
  title: string;
  description: string;
  steps: readonly string[];
  materials: readonly string[];
  safety: string;
};

export const M19_SKILLS = [
  {
    id: "paper-star",
    title: "Una estrella de papel",
    description: "Dibujar una estrella y esconder un deseo bajo un doblez.",
    steps: [
      "Dobla una hoja por la mitad como una tarjeta y vuelve a abrirla.",
      "En una mitad, dibuja una cruz y una equis con el mismo centro para formar una estrella de ocho rayos.",
      "Escribe un deseo junto a la estrella. Cierra la hoja y decide si quieres mostrarlo.",
    ],
    materials: ["Una hoja reutilizada", "Lápiz o marcador", "Una superficie plana"],
    safety: "No usar tijeras ni grapas para esta versión; detenerse si el papel irrita la piel.",
  },
  {
    id: "three-line-drawing",
    title: "Dibujar con tres líneas",
    description: "Convertir tres trazos simples en un personaje del universo Momentitos.",
    steps: [
      "Dibuja una forma redonda para el cuerpo, sin preocuparte por que sea perfecta.",
      "Con un segundo trazo dibuja dos ojos unidos, como unas gafas.",
      "Dibuja una curva para la boca y dale la expresión que quieras.",
    ],
    materials: ["Lápiz, marcador o pantalla", "Papel opcional"],
    safety: "Usar una postura cómoda y parar si la mano, la vista o el cuerpo necesitan descanso.",
  },
  {
    id: "kindness-knot",
    title: "Un nudo de intención",
    description: "Aprender un nudo sencillo para recordar una intención amable.",
    steps: [
      "Elige una cinta, cordón o tira de tela que no apriete y deja dos puntas visibles.",
      "Forma un aro sobre la mesa, cruza una punta sobre la cinta y pásala por el aro.",
      "Ajusta solo hasta que quede firme; nombra una intención que quieras recordar.",
    ],
    materials: ["Cinta, cordón o tira de tela suave", "Un lugar despejado"],
    safety: "Nunca poner el cordón alrededor del cuello, muñecas o mascotas; soltarlo ante cualquier molestia.",
  },
] as const satisfies readonly M19Skill[];

export type M19SkillId = (typeof M19_SKILLS)[number]["id"];

export const M19_ROLE_COPY: Record<M19Role, { label: string; description: string }> = {
  teach: {
    label: "Yo enseño",
    description: "Compartes tu manera de hacerlo y la otra persona puede preguntar o adaptar cada paso.",
  },
  learn: {
    label: "Yo aprendo",
    description: "La otra persona guía con calma y tú eliges el ritmo, las preguntas y las pausas.",
  },
};

export const M19_MODE_COPY: Record<M19ContextMode, { label: string; description: string }> = {
  home: {
    label: "En casa",
    description: "Elijan una mesa o rincón cómodo, con los materiales a la vista y sin necesidad de preparar nada especial.",
  },
  outdoors: {
    label: "Al aire libre",
    description: "Usen una superficie estable y un lugar permitido; protejan el papel, el cordón y los materiales del clima.",
  },
  remote: {
    label: "A distancia",
    description: "Cada persona usa lo que ya tiene y se guía por un canal que ya prefiera; esta tarjeta no crea llamadas ni envía contenido.",
  },
};

export function getM19Skill(id: string): M19Skill | undefined {
  return M19_SKILLS.find((skill) => skill.id === id);
}

export function toggleM19Step(completed: readonly number[], stepIndex: number): number[] {
  if (!Number.isInteger(stepIndex) || stepIndex < 0 || stepIndex >= M19_SKILLS[0].steps.length) return [...completed];
  return completed.includes(stepIndex)
    ? completed.filter((index) => index !== stepIndex)
    : [...completed, stepIndex].sort((a, b) => a - b);
}

export function canBeginM19(input: {
  skill: M19Skill | undefined;
  role: M19Role | null;
  consent: boolean;
  phase: M19Phase;
}): boolean {
  return Boolean(input.skill && input.role && input.consent && input.phase === "steps-revealed");
}

export function canCompleteM19(input: {
  skill: M19Skill | undefined;
  completedSteps: readonly number[];
  consent: boolean;
  phase: M19Phase;
}): boolean {
  return Boolean(
    input.skill &&
      input.consent &&
      input.phase === "practicing" &&
      input.completedSteps.length === input.skill.steps.length &&
      input.skill.steps.every((_, index) => input.completedSteps.includes(index)),
  );
}

export function getM19SemanticState(input: {
  phase: M19Phase;
  skillSelected: boolean;
  roleSelected: boolean;
  consent: boolean;
  completedSteps: number;
  totalSteps: number;
  reducedMotion: boolean;
}): string {
  if (!input.skillSelected) return "idle";
  if (!input.roleSelected) return "skill-selected";
  if (!input.consent && (input.phase === "practicing" || input.phase === "practice-complete")) return "consent-revoked";
  if (input.phase === "role-selected" && !input.consent) return "consent-pending";
  if (input.phase === "practice-complete") return "practice-complete";
  if (input.reducedMotion) return "reduced-motion";
  if (input.consent && input.phase === "steps-revealed") return "consent-given";
  if (input.phase === "practicing" && input.completedSteps === input.totalSteps) return "practice-ready-to-close";
  return input.phase;
}

export const m19Manifest: ModuleManifest = assertModuleManifest({
  id: "M19",
  title: "Te enseño mi pequeño superpoder",
  status: "ready",
  category: "Aprender",
  scene: "custom",
  copy: {
    promise: "Compartir una habilidad sin solemnidad.",
    hint: "Elige si quieres enseñar o aprender, practica los tres pasos y celebra el intento.",
  },
  palette: {
    accent: "#d88e52",
    surface: "#fff5e5",
    ink: "#253d33",
  },
  interaction: "Momo y Pipo eligen una habilidad, la dividen en tres pasos y cierran con una práctica local y consentida.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "skill-selected",
      "role-selected",
      "consent-pending",
      "steps-revealed",
      "consent-given",
      "practicing",
      "practice-ready-to-close",
      "practice-complete",
      "consent-revoked",
      "reduced-motion",
    ],
    primaryInteraction: "Elegir una habilidad, escoger enseñar o aprender, confirmar el consentimiento, practicar los tres pasos y cerrar la práctica.",
    reducedMotionFallback: "Los personajes y el lápiz permanecen fijos; los tres pasos, el progreso, el consentimiento y el cierre se operan con texto y controles de teclado.",
  },
  planner: {
    ingredients: [
      "Una habilidad sencilla que la persona quiera compartir",
      "Curiosidad y permiso para preguntar",
      "Un rato sin prisa",
    ],
    materials: [
      "Papel reutilizado, lápiz o marcador",
      "Cinta, cordón o materiales de la habilidad elegida",
      "Una superficie estable y cómoda",
    ],
    duration: "20–30 minutos, incluyendo una práctica y una pausa",
    preparation: [
      "Elegir una habilidad cotidiana que pueda explicarse en tres pasos.",
      "Preguntar si la otra persona quiere enseñar, aprender o mirar sin practicar.",
      "Reunir únicamente materiales seguros y acordar una señal para pausar.",
      "Hacer una demostración breve y dejar que cada persona adapte el ritmo.",
    ],
    freeAlternative: "Ensayar los tres trazos en el aire o mirar cómo los hace la otra persona.",
    economicAlternative: "Compartir un lápiz y usar el reverso de una hoja o aprovechar una cinta de regalo. Si un paso cuesta, repetirlo más despacio.",
    atHome: "Una mesa despejada o el suelo con buena iluminación y espacio para que ambas personas cambien de postura.",
    outdoors: "Un lugar permitido, tranquilo y con una superficie estable; guardar los materiales si cambia el clima.",
    remote: "Cada persona prepara sus materiales y sigue los tres pasos por el canal que ya utilice; no se graba ni se comparte la práctica desde aquí.",
    safety: "Elegir habilidades sin fuego, sustancias, herramientas peligrosas ni contacto físico obligatorio. Detenerse ante dolor, cansancio, frustración o incomodidad y pedir ayuda adecuada si una habilidad lo requiere.",
    consent: "Enseñar, aprender, practicar y cerrar son opciones. El consentimiento debe ser claro, actual y revocable; nadie tiene que demostrar nada ni explicar por qué cambia de idea.",
  },
  acceptance: [
    "La persona puede elegir una habilidad y decidir si enseña o aprende antes de revelar los pasos.",
    "La habilidad seleccionada se desglosa en tres pasos observables y cada paso puede marcarse con teclado y controles nativos.",
    "La práctica solo comienza con consentimiento explícito y se puede revocar sin enviar ni guardar contenido.",
    "El cierre exige completar los tres pasos y conserva un estado semántico de práctica terminada.",
    "Momo y Pipo aparecen como personajes SVG con animación decorativa GSAP sobre refs, sin depender de WebGL ni de estado por frame.",
    "prefers-reduced-motion mantiene disponibles el texto, el progreso, los controles y la misma ruta de finalización.",
    "El planner incluye materiales, duración, preparación, alternativas gratis y económicas, casa, exterior, remoto, seguridad y consentimiento.",
    "M19 funciona como demo local sin redención real y no crea cuentas, videollamadas, grabaciones, APIs, reservas ni envío de contenido.",
  ],
});

export default m19Manifest;
