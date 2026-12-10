import { z } from "zod";

export const ExperienceManifestSchema = z.object({
  id: z.string().regex(/^M\d{2}$/),
  title: z.string().min(1),
  status: z.enum(["ready", "planned"]),
  category: z.string().min(1),
  scene: z.enum(["coffee", "rest", "walk", "hug", "food", "game", "call", "letter", "music", "help", "custom"]),
  copy: z.object({ promise: z.string().min(1), hint: z.string().min(1) }),
  palette: z.object({ accent: z.string(), surface: z.string(), ink: z.string() }),
  interaction: z.string().min(1),
  redemptionUnits: z.number().int().positive(),
});

export type ExperienceManifest = z.infer<typeof ExperienceManifestSchema>;

const sharedPalette = { surface: "#fff5e5", ink: "#253d33" };

export const experienceRegistry: ExperienceManifest[] = [
  { id: "M01", title: "Dos cafés, cero afán", status: "ready", category: "Tiempo compartido", scene: "coffee", copy: { promise: "Dos cafés para conversar sin mirar el reloj.", hint: "Acerca las tazas para descubrir el momentito." }, palette: { ...sharedPalette, accent: "#e74749" }, interaction: "Dos tazas se acercan y su vapor dibuja un corazón.", redemptionUnits: 2 },
  { id: "M02", title: "Modo avión para tus hombros", status: "planned", category: "Cuidado", scene: "rest", copy: { promise: "Una pausa para soltar el día.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#8e7cc3" }, interaction: "Nubi convierte la respiración en una manta animada.", redemptionUnits: 1 },
  { id: "M03", title: "Una vuelta a la manzana", status: "planned", category: "Afuera", scene: "walk", copy: { promise: "Caminar juntos sin prisa.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#4f9f70" }, interaction: "Pipo guía una ruta ilustrada.", redemptionUnits: 1 },
  { id: "M04", title: "Abrir en caso de necesitar un abrazo", status: "planned", category: "Cuidado", scene: "hug", copy: { promise: "Un abrazo disponible cuando haga falta.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#e9838c" }, interaction: "Dos personajes se encuentran y forman un corazón.", redemptionUnits: 1 },
  { id: "M05", title: "Desayuno en cámara lenta", status: "planned", category: "Tiempo compartido", scene: "food", copy: { promise: "Una mañana para olvidarnos del reloj.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#f0b45b" }, interaction: "La mesa aparece ingrediente por ingrediente.", redemptionUnits: 1 },
  { id: "M06", title: "Un antojito sin motivo", status: "planned", category: "Disfrute", scene: "food", copy: { promise: "Algo rico solo porque sí.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#e39b49" }, interaction: "Miga arma una merienda de celebración.", redemptionUnits: 1 },
  { id: "M07", title: "La última porción es tuya", status: "planned", category: "Disfrute", scene: "food", copy: { promise: "Compartir la última porción.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#c87552" }, interaction: "La porción viaja hacia quien la eligió.", redemptionUnits: 1 },
  { id: "M08", title: "Mi cocina, tu plato favorito", status: "planned", category: "Cuidado", scene: "food", copy: { promise: "Una comida hecha con cariño.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#d96c45" }, interaction: "Los ingredientes se reúnen en una mesa.", redemptionUnits: 1 },
  { id: "M09", title: "Nos vemos en los créditos", status: "planned", category: "Tiempo compartido", scene: "custom", copy: { promise: "Una salida a cine y crispetas.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#5d76c7" }, interaction: "Las cortinas revelan dos entradas.", redemptionUnits: 1 },
  { id: "M10", title: "Oficina temporal al aire libre", status: "planned", category: "Afuera", scene: "walk", copy: { promise: "Trabajar o crear desde otro paisaje.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#6aa98a" }, interaction: "El escritorio se transforma en picnic.", redemptionUnits: 1 },
  { id: "M11", title: "Amistad en juego", status: "planned", category: "Juego", scene: "game", copy: { promise: "Una tarde de juegos sin marcador serio.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#d15d76" }, interaction: "Dados y fichas construyen el tablero.", redemptionUnits: 1 },
  { id: "M12", title: "Una canción y dos pies izquierdos", status: "planned", category: "Disfrute", scene: "music", copy: { promise: "Bailar aunque nadie sepa cómo.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#bd6db5" }, interaction: "La banda sonora reacciona a cada paso.", redemptionUnits: 1 },
  { id: "M13", title: "Una llamada sin mirar la hora", status: "planned", category: "Conexión", scene: "call", copy: { promise: "Escucharnos sin interrupciones.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#6b9fbb" }, interaction: "Las burbujas de voz se vuelven estrellas.", redemptionUnits: 1 },
  { id: "M14", title: "Algo que nunca te dije", status: "planned", category: "Palabras", scene: "letter", copy: { promise: "Una carta que llevaba tiempo esperando.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#cf7566" }, interaction: "El sobre se abre al ritmo de la dedicatoria.", redemptionUnits: 1 },
  { id: "M15", title: "Una banda sonora para ti", status: "planned", category: "Conexión", scene: "music", copy: { promise: "Una selección para acompañarte.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#8d6bc1" }, interaction: "Las notas se convierten en un camino.", redemptionUnits: 1 },
  { id: "M16", title: "Hoy no tienes que hacerte el fuerte", status: "planned", category: "Cuidado", scene: "hug", copy: { promise: "Estar contigo sin arreglarlo todo.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#7792c8" }, interaction: "Momo escucha y acompaña en silencio.", redemptionUnits: 1 },
  { id: "M17", title: "Esa tarea que nadie quiere hacer", status: "planned", category: "Ayuda", scene: "help", copy: { promise: "Una hora de ayuda concreta.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#e19b61" }, interaction: "Dos manos convierten una lista en estrellas.", redemptionUnits: 1 },
  { id: "M18", title: "Cómplice de diligencias", status: "planned", category: "Ayuda", scene: "help", copy: { promise: "Acompañarte en lo cotidiano.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#729b7c" }, interaction: "Pipo organiza un mapa de pequeños pendientes.", redemptionUnits: 1 },
  { id: "M19", title: "Te enseño mi pequeño superpoder", status: "planned", category: "Aprender", scene: "custom", copy: { promise: "Compartir una habilidad sin solemnidad.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#d88e52" }, interaction: "Un lápiz dibuja el primer paso.", redemptionUnits: 1 },
  { id: "M20", title: "Un par de manos extra", status: "planned", category: "Ayuda", scene: "help", copy: { promise: "Hacer juntos eso que pesa.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#5e9e98" }, interaction: "Las piezas se ensamblan con dos movimientos.", redemptionUnits: 1 },
  { id: "M21", title: "Una foto que todavía no existe", status: "planned", category: "Recuerdos", scene: "custom", copy: { promise: "Salir a buscar un recuerdo nuevo.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#cf8c73" }, interaction: "La cámara imprime una foto imaginada.", redemptionUnits: 1 },
  { id: "M22", title: "Plantemos un mañana", status: "planned", category: "Afuera", scene: "walk", copy: { promise: "Sembrar algo que pueda crecer.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#5c9a69" }, interaction: "Una semilla despierta con cada interacción.", redemptionUnits: 1 },
  { id: "M23", title: "Tú pones el plan", status: "planned", category: "Sorpresa", scene: "custom", copy: { promise: "Una experiencia elegida entre los dos.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#bb6d91" }, interaction: "El destinatario arma el itinerario.", redemptionUnits: 1 },
  { id: "M24", title: "No dejemos pasar otro año", status: "planned", category: "Recuerdos", scene: "custom", copy: { promise: "Doce encuentros pequeños para cuidar el año.", hint: "Próximamente." }, palette: { ...sharedPalette, accent: "#c86d48" }, interaction: "Un calendario guarda un momentito por mes.", redemptionUnits: 12 },
];

export const m01Planner = {
  ingredients: ["Café o bebida caliente", "Agua", "Algo dulce opcional"],
  materials: ["Dos tazas", "Servilletas", "Un lugar tranquilo"],
  duration: "45–60 minutos",
  preparation: ["Elegir una bebida", "Acordar un momento sin afán", "Servir y conversar"],
  freeAlternative: "Preparar café o aromática en casa con lo que ya tengan.",
  economicAlternative: "Comprar dos bebidas sencillas para llevar y sentarse en un parque.",
  home: "Mesa pequeña, celulares lejos y una playlist suave.",
  exterior: "Cafetería o parque elegido por ciudad; verificar horario directamente.",
  remote: "Preparar la bebida en videollamada y brindar al mismo tiempo.",
  safety: "Confirmar alergias, temperatura segura y consentimiento para el encuentro.",
  consent: "La redención representa una solicitud de conversación; el remitente confirma fecha y lugar.",
};

export function getExperience(id: string): ExperienceManifest | undefined {
  return experienceRegistry.find((experience) => experience.id === id);
}

ExperienceManifestSchema.array().parse(experienceRegistry);
