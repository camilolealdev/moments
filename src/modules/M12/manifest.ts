import type { ModuleManifest } from "../types";
import { assertModuleManifest } from "../types";

export type M12PlannerMode = "home" | "outdoors" | "remote";
export type M12RhythmId = "suave" | "constante" | "jugueton";

export type M12Rhythm = {
  id: M12RhythmId;
  label: string;
  description: string;
  tempo: string;
  stepDurationMs: number;
  steps: readonly string[];
};

export const M12_RHYTHMS: readonly M12Rhythm[] = [
  {
    id: "suave",
    label: "Suavecito",
    description: "Un balanceo corto para entrar en confianza sin afán.",
    tempo: "4 pasos tranquilos",
    stepDurationMs: 520,
    steps: ["Pie izquierdo al lado", "Pie derecho se acerca", "Pie derecho al lado", "Pie izquierdo se acerca"],
  },
  {
    id: "constante",
    label: "A tiempo",
    description: "Un patrón parejo para encontrarse en el mismo pulso.",
    tempo: "4 pasos constantes",
    stepDurationMs: 400,
    steps: ["Izquierda marca", "Derecha marca", "Izquierda vuelve", "Derecha vuelve"],
  },
  {
    id: "jugueton",
    label: "Con rebote",
    description: "Un pequeño rebote para celebrar los pasos que salgan como salgan.",
    tempo: "4 pasos juguetones",
    stepDurationMs: 330,
    steps: ["Toque izquierdo", "Toque derecho", "Cruce pequeño", "Pose final"],
  },
] as const;

export const M12_MODE_COPY: Record<M12PlannerMode, { label: string; description: string }> = {
  home: {
    label: "En casa",
    description: "Despejen un rincón cómodo, bajen el volumen de las exigencias y bailen con el espacio que tengan.",
  },
  outdoors: {
    label: "Al aire libre",
    description: "Elijan un lugar permitido y estable; revisen por su cuenta el clima, el piso y las reglas del sitio.",
  },
  remote: {
    label: "A distancia",
    description: "Cada persona puede seguir el mismo ritmo desde su espacio, sin audio obligatorio ni cámara encendida.",
  },
};

export const m12Manifest: ModuleManifest = assertModuleManifest({
  id: "M12",
  title: "Una canción y dos pies izquierdos",
  status: "ready",
  category: "Disfrute",
  scene: "music",
  copy: {
    promise: "Bailar aunque nadie sepa cómo.",
    hint: "Escojan un ritmo y dejen que los pasos hagan lo suyo.",
  },
  palette: {
    accent: "#bd6db5",
    surface: "#fff1f7",
    ink: "#34263d",
  },
  interaction: "Seleccionar un ritmo anima una secuencia visual de cuatro pasos simples, sin reproducir audio ni pedir permisos.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "rhythm-selected",
      "stepping",
      "sequence-complete",
      "consent-pending",
      "proposal-prepared-local-only",
      "reduced-motion",
    ],
    primaryInteraction: "Elegir uno de tres ritmos y observar una secuencia visual de cuatro pasos que se puede repetir.",
    reducedMotionFallback: "Los cuatro pasos se muestran como texto y controles; la secuencia termina sin animación y ninguna decisión depende del movimiento, audio o permisos.",
  },
  planner: {
    ingredients: [
      "Una canción elegida por ustedes, opcional: esta tarjeta no reproduce audio ni solicita acceso a la biblioteca musical",
      "Un ritmo visual de cuatro pasos, incluido en la tarjeta",
      "Agua y una pausa, si les resultan útiles",
    ],
    materials: [
      "Un espacio despejado y con piso estable",
      "Ropa y calzado cómodos, o la opción de bailar sentados",
      "Un dispositivo para abrir la tarjeta; cámara, micrófono y ubicación no son necesarios",
    ],
    duration: "5–15 minutos, ajustable al ánimo y la movilidad de ambas personas",
    preparation: [
      "Elegir un ritmo y revisar los cuatro pasos visuales antes de empezar.",
      "Preguntar qué movimiento, duración y distancia resultan cómodos para cada persona.",
      "Despejar el espacio o adaptar la secuencia para hacerla sentados, con manos o solo con la mirada.",
      "Repetir el patrón únicamente si ambas personas quieren; equivocarse también cuenta como parte del momento.",
    ],
    freeAlternative: "Usar el ritmo visual sin música, caminar dos pasos, mover las manos o inventar una pose con lo que ya tengan.",
    economicAlternative: "Marquen el pulso con palmas o con una canción que ya tengan. No hace falta comprar nada ni pagar una suscripción.",
    atHome: "Bailen en una zona despejada, lejos de objetos frágiles, cables, escaleras y superficies resbalosas.",
    outdoors: "Practiquen en un lugar permitido, estable y con espacio suficiente; verifiquen directamente sus reglas, clima y accesibilidad.",
    remote: "Cada persona sigue el patrón desde su propio espacio y comparte solo lo que quiera; no hace falta activar cámara, micrófono ni ubicación.",
    safety: "Revisar el piso, la iluminación y el espacio; evitar saltos si no son cómodos; adaptar o detenerse ante dolor, mareo, fatiga o inseguridad. Considerar movilidad, equilibrio y sensibilidad sensorial.",
    consent: "Bailar, ser visto, usar audio y repetir la secuencia son decisiones separadas. Preguntar antes, aceptar un no y permitir pausar o cambiar de idea sin presión.",
  },
  acceptance: [
    "La persona puede escoger entre tres ritmos descriptivos y cada ritmo expone exactamente cuatro pasos visuales sin afirmar disponibilidad de canciones, proveedores o audio.",
    "Al seleccionar un ritmo, la escena anima dos personajes vectoriales mediante refs GSAP y comunica los estados idle, rhythm-selected, stepping y sequence-complete.",
    "La secuencia no reproduce audio ni solicita permisos de cámara, micrófono, ubicación o biblioteca musical.",
    "El planner muestra ingredientes, materiales, duración, preparación, alternativas, casa, exterior, remoto, seguridad y consentimiento.",
    "Cambiar de ritmo o modalidad, o repetir los pasos, requiere una nueva confirmación. La propuesta se queda en la tarjeta y no contacta, reserva, compra ni confirma disponibilidad.",
    "Existe un fallback textual operable por teclado y una ruta equivalente con prefers-reduced-motion que no depende de la animación.",
  ],
});

export type M12SemanticState =
  | "idle"
  | "rhythm-selected"
  | "stepping"
  | "sequence-complete"
  | "consent-pending"
  | "proposal-prepared-local-only";

export function getM12Rhythm(rhythmId: M12RhythmId): M12Rhythm {
  const rhythm = M12_RHYTHMS.find((candidate) => candidate.id === rhythmId);
  if (!rhythm) throw new Error(`Ritmo M12 inválido: ${rhythmId}`);
  return rhythm;
}

export function getM12SemanticState(input: {
  rhythmSelected: boolean;
  isPlaying: boolean;
  completed: boolean;
  consent: boolean;
  prepared: boolean;
}): M12SemanticState {
  if (input.prepared) return "proposal-prepared-local-only";
  if (!input.rhythmSelected) return "idle";
  if (input.isPlaying) return "stepping";
  if (input.completed) return input.consent ? "sequence-complete" : "consent-pending";
  return "rhythm-selected";
}
