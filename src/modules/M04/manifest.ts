import type { ModuleManifest } from "@/modules/types";

export const m04Manifest: ModuleManifest = {
  id: "M04",
  title: "Abrir en caso de necesitar un abrazo",
  status: "ready",
  category: "Cuidado",
  scene: "hug",
  copy: {
    promise: "Un abrazo disponible cuando haga falta, siempre con permiso.",
    hint: "Activa los dos acuerdos para acercar a los personajes.",
  },
  palette: {
    accent: "#e9838c",
    surface: "#fff5e5",
    ink: "#253d33",
  },
  interaction: "Dos personajes se acercan solo después de dos consentimientos explícitos y sus brazos forman un corazón.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: ["consent-required", "consent-ready", "approaching", "embraced"],
    primaryInteraction: "Confirmar el consentimiento de ambas personas y activar el acercamiento; el abrazo se representa con un corazón entre los personajes.",
    reducedMotionFallback: "Sin movimiento, el botón coloca a ambos personajes juntos y muestra el corazón y la explicación textual del abrazo.",
  },
  planner: {
    ingredients: [
      "Presencia y atención (imprescindibles)",
      "Bebida preferida, opcional",
      "Manta o cojín, opcional",
    ],
    materials: [
      "Un lugar donde ambas personas puedan estar cómodas",
      "Ropa que permita moverse con libertad",
      "Temporizador, opcional, para acordar una pausa",
    ],
    duration: "5–15 minutos de compañía, con un abrazo tan breve como quieran",
    preparation: [
      "Preguntar si ambas personas quieren un abrazo ahora. Si hay dudas, ofrecer compañía sin contacto o dejar espacio.",
      "Acordar duración, intensidad y una señal clara para detenerse.",
      "Dejar espacio para que cualquiera cambie de opinión sin explicaciones.",
    ],
    freeAlternative: "Enviar un mensaje de compañía, ofrecer escucha o respetar el espacio si hoy no se desea contacto físico.",
    economicAlternative: "No requiere compra: una pausa compartida y una conversación amable son suficientes.",
    atHome: "Elegir un espacio despejado, con temperatura cómoda y una salida fácil para cualquiera de las dos personas.",
    outdoors: "Buscar un lugar público tranquilo y respetar la privacidad, las normas del lugar y el espacio personal.",
    remote: "Sustituir el contacto físico por una llamada, videollamada, mensaje de voz o gesto acordado a distancia.",
    safety: "Detenerse ante cualquier incomodidad, dolor, mareo o cambio de voluntad. No bloquear salidas, no sujetar a la otra persona y considerar lesiones, movilidad, sensibilidad sensorial o restricciones médicas antes de acercarse.",
    consent: "El abrazo solo ocurre con un sí claro, actual y reversible de ambas personas. El silencio, la presión o un sí anterior no sustituyen el consentimiento presente.",
  },
  acceptance: [
    "El módulo expone los cuatro estados semánticos y no permite acercar a los personajes sin los dos consentimientos explícitos.",
    "La interacción muestra dos personajes vectoriales que se acercan y forman un corazón; la acción es operable con controles nativos de teclado.",
    "Con prefers-reduced-motion activo, la misma acción termina sin animación y conserva una explicación textual accesible.",
    "El planner incluye ingredientes, materiales, duración, preparación, alternativas, casa, exterior, remoto, seguridad y consentimiento.",
    "Retirar un acuerdo separa a los personajes y oculta el corazón, incluso durante el acercamiento. La escena es solo una simulación local.",
    "La prueba del módulo verifica el manifiesto, el bloqueo por consentimiento y la finalización de la ruta reduced-motion.",
  ],
};

