import type { ModuleManifest } from "../types";

export const m02Manifest = {
  id: "M02",
  title: "Modo avión para tus hombros",
  status: "ready",
  category: "Cuidado",
  scene: "rest",
  copy: {
    promise: "Una pausa para soltar el día.",
    hint: "Nubi te acompaña a respirar, abrigarte y descansar.",
  },
  palette: {
    accent: "#8e7cc3",
    surface: "#fff5e5",
    ink: "#253d33",
  },
  interaction: "Nubi despliega una manta, guía dos respiraciones lentas y revela un cupón de descanso local.",
  redemptionUnits: 1,
  sceneContract: {
    semanticStates: [
      "idle",
      "blanket-ready",
      "breathing",
      "inhaling",
      "exhaling",
      "breathing-complete",
      "coupon-revealed",
    ],
    primaryInteraction: "Aceptar la pausa, seguir la respiración de Nubi y revelar el cupón de descanso.",
    reducedMotionFallback: "La manta se muestra fija y las instrucciones de inhalar 4 segundos y exhalar 6 segundos quedan disponibles como guía textual; la persona marca la pausa como hecha.",
  },
  planner: {
    ingredients: [
      "Respiración propia, sin técnica especial",
      "Manta, ruana o prenda suave (opcional)",
      "Veinte minutos sin una tarea pendiente",
    ],
    materials: [
      "Una silla, sofá o superficie estable",
      "Agua al alcance (opcional)",
      "Temporizador del dispositivo (opcional)",
    ],
    duration: "20 minutos sugeridos: dos ciclos guiados y tiempo de descanso.",
    preparation: [
      "Poner el dispositivo en silencio si eso ayuda.",
      "Elegir una postura estable y cómoda.",
      "Acordar una señal para parar. Si hay interrupciones, retomar cuando apetezca o dejarlo para otro día.",
    ],
    freeAlternative: "Usar una toalla, un cojín o nada; la experiencia no requiere compras.",
    economicAlternative: "Convertir una esquina de la casa en zona de descanso con objetos que ya existan.",
    atHome: "Sofá, cama o silla con espacio para apoyar los pies y soltar los hombros.",
    outdoors: "Terraza o parque tranquilo únicamente si el suelo, el clima y el entorno se sienten seguros.",
    remote: "Cada persona se acomoda en su propio espacio y comienza la pausa al mismo tiempo, sin obligación de hablar.",
    safety: "No forzar la respiración ni sostenerla. Detenerse si aparece mareo, dolor, angustia o incomodidad; volver a la respiración habitual y buscar apoyo si hace falta.",
    consent: "La pausa es voluntaria. Cada persona puede cambiar de postura, detenerse o no canjear el cupón sin dar explicaciones.",
  },
  acceptance: [
    "Nubi despliega la manta al comenzar una pausa con consentimiento.",
    "Al retirar el consentimiento se detiene la guía y se vuelve al inicio sin mostrar el cupón.",
    "La escena comunica inhalación de 4 segundos y exhalación de 6 segundos mediante estados semánticos y texto.",
    "La animación completa dos ciclos y deja disponible una acción explícita para revelar el cupón.",
    "El cupón solo aparece después de completar o marcar la pausa como hecha.",
    "La ruta reduced-motion funciona sin depender de transformaciones animadas.",
    "El planner muestra ingredientes, materiales, duración, preparación, alternativas, modalidades, seguridad y consentimiento.",
    "La redención se identifica como simulación local y no inventa disponibilidad, precio, proveedor o contacto.",
  ],
} satisfies ModuleManifest;

export type M02Manifest = typeof m02Manifest;

export default m02Manifest;
