import { assertModuleManifest, type ModuleManifest } from "../types";

export const m03RouteStops = [
  {
    id: "salida",
    label: "La esquina de salida",
    shortLabel: "Salir",
    description: "Elegir una esquina conocida y dejar que el primer paso marque el ritmo.",
    cue: "Algo que queremos ver al empezar",
    position: { x: 112, y: 278 },
  },
  {
    id: "pausa",
    label: "La pausa curiosa",
    shortLabel: "Pausar",
    description: "Detenerse un momento para encontrar una textura, un sonido o una historia pequeña.",
    cue: "Algo que normalmente pasaría desapercibido",
    position: { x: 354, y: 186 },
  },
  {
    id: "regreso",
    label: "El regreso elegido",
    shortLabel: "Volver",
    description: "Volver por donde tenga sentido y guardar una cosa que nos llevamos de la vuelta.",
    cue: "Una frase para recordar el paseo",
    position: { x: 542, y: 164 },
  },
] as const;

export type M03RouteStopId = (typeof m03RouteStops)[number]["id"];
export type M03RouteMode = "nearby" | "memory" | "remote";

export const m03RouteModes: ReadonlyArray<{
  id: M03RouteMode;
  label: string;
  description: string;
}> = [
  {
    id: "nearby",
    label: "A pie y cerca",
    description: "Un tramo corto elegido por ustedes, sin registrar la ubicación.",
  },
  {
    id: "memory",
    label: "Ruta recordada",
    description: "Dibujar la vuelta con nombres de lugares que ya conocen.",
  },
  {
    id: "remote",
    label: "Paseo a distancia",
    description: "Cada persona camina donde está y comparten los tres hitos por llamada.",
  },
];

export const m03Manifest: ModuleManifest = assertModuleManifest({
  id: "M03",
  title: "Una vuelta a la manzana",
  status: "ready",
  category: "Afuera",
  scene: "walk",
  copy: {
    promise: "Caminar juntos sin prisa y volver con una historia pequeña.",
    hint: "Acompaña a Pipo por tres hitos, sin compartir tu ubicación precisa.",
  },
  palette: {
    accent: "#4f9f70",
    surface: "#fff5e5",
    ink: "#253d33",
  },
  interaction: "Pipo convierte una caminata en una ruta ilustrada con tres hitos que se revelan uno a uno.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "route-ready",
      "hito-active",
      "walk-complete",
      "no-precise-location",
      "remote-alternative",
    ],
    primaryInteraction: "Avanzar por los tres hitos de la ruta y elegir una modalidad que no requiere geolocalización precisa.",
    reducedMotionFallback: "La ruta, los tres hitos, Pipo y el texto del hito activo permanecen disponibles sin animación.",
  },
  planner: {
    ingredients: [
      "Una pregunta para empezar la conversación",
      "Agua o bebida para compartir",
      "Una observación pequeña para llevar de vuelta",
    ],
    materials: [
      "Zapatos cómodos",
      "Ropa adecuada al clima",
      "Celular opcional, sin compartir ubicación precisa",
      "Papel y lápiz opcionales para dibujar la ruta",
    ],
    duration: "30–45 minutos",
    preparation: [
      "Elegir un tramo conocido y acordar una hora de regreso",
      "Escoger una modalidad: cerca, recordada o a distancia",
      "Nombrar tres hitos antes de salir: salida, pausa y regreso",
      "Acordar qué señal significa ‘paramos’ o ‘cambiamos el plan’",
    ],
    freeAlternative: "Dibujar tres hitos en una hoja y recorrer la casa siguiendo la misma secuencia.",
    economicAlternative: "Caminar por calles conocidas y llevar agua de casa; no hace falta pagar una actividad.",
    atHome: "Si llueve o salir es difícil, elegir tres puntos de una habitación o imaginar la ruta desde una silla. Descubrir un detalle y regresar al inicio.",
    outdoors: "Recorrer una manzana o tramo conocido a ritmo conversado; elegir lugares públicos y transitados.",
    remote: "Caminar cada quien en su zona y abrir una llamada al llegar a cada hito; compartir solo descripciones generales.",
    safety: "Revisar clima, iluminación, accesibilidad y tráfico; no compartir ubicación exacta ni caminar si alguien no se siente seguro.",
    consent: "Ambas personas acuerdan el ritmo, la duración y la posibilidad de detenerse; la tarjeta no rastrea ni confirma una ruta real.",
  },
  acceptance: [
    "La vuelta se puede reiniciar en la demo local sin registrar el recorrido ni efectuar un canje.",
    "La escena muestra tres hitos diferenciados y permite avanzar o volver a cualquiera de ellos.",
    "El avance de Pipo usa referencias DOM/SVG y ofrece una ruta funcional equivalente con prefers-reduced-motion.",
    "La interfaz explica una modalidad sin geolocalización precisa y no solicita coordenadas.",
    "El planner expone ingredientes, materiales, duración, preparación, alternativas, modalidades, seguridad y consentimiento.",
    "El fallback textual describe el hito activo aunque la animación o el SVG no estén disponibles.",
  ],
});

