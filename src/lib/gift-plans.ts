const plans = new Map<string, string>([
  ["M01", "Te invito a dos cafés, uno para cada quien. Elijamos una tarde y un rincón tranquilo, en casa o en una cafetería. Dejemos los celulares a un lado y cuéntame eso que siempre se nos queda a medias."],
  ["M02", "¿Hacemos una pausa de diez minutos? Yo silencio las notificaciones y preparo un rincón cómodo. Si te apetece, soltamos los hombros y escuchamos una canción suave. También podemos quedarnos en silencio."],
  ["M03", "Demos una vuelta a la manzana a tu ritmo. Elijamos dónde empezar y busquemos algo que nunca habíamos visto por ahí. Al volver, te cuento mi hallazgo y tú me cuentas el tuyo."],
  ["M04", "Cuando quieras un abrazo, puedes pedírmelo con una palabra o un gesto. En ese momento volvemos a preguntarnos si los dos queremos y paramos en cuanto cualquiera lo pida. También puedo sentarme a tu lado."],
  ["M05", "Te preparo un desayuno sin afán. Elijamos una mañana y dime qué te gusta comer al despertar y qué ingredientes evitar. Yo pongo la mesa y lavo los platos para que podamos alargar la sobremesa."],
  ["M06", "Dime qué se te antoja hoy, dulce o salado, y qué ingredientes prefieres evitar. Yo me encargo de preparar ese antojito y acordamos cuándo hacer una pausa para disfrutarlo."],
  ["M07", "La próxima vez que compartamos algo rico, te guardo la última porción. Elijamos algo que puedas disfrutar y, cuando llegue el momento, tú decides si la quieres para ti, la partimos o la dejamos para después."],
  ["M08", "Quiero cocinar tu plato favorito. Cuéntame qué toque lo hace especial para ti y si hay ingredientes que deba evitar. Acordamos el día y yo me encargo de la receta, la cocina y los platos."],
  ["M09", "Tú eliges la película y yo organizo la función para dos. Si prefieres cine, revisamos juntos la cartelera antes de elegir las entradas. En casa preparo las palomitas. Después de los créditos comparamos escenas favoritas."],
  ["M10", "Llevemos una tarea o un cuaderno al aire libre. Busquemos un lugar con sombra, trabajemos 25 minutos y hagamos una pausa para mirar alrededor. Si llueve, montamos la oficina junto a una ventana."],
  ["M11", "Te propongo una tarde de juegos sin llevar la cuenta. Cada quien inventa tres preguntas divertidas y las sacamos al azar. Se vale responder con una historia inventada, pasar el turno o cambiar de juego."],
  ["M12", "Elige una canción que te ponga a bailar. Yo invento el primer paso y tú puedes añadir otro o simplemente seguir el ritmo desde la silla. Si nos da risa y perdemos el compás, mejor."],
  ["M13", "Busquemos un rato para una llamada sin distracciones. Yo te llamo a la hora que acordemos. Me gustaría empezar por algo sencillo, ¿qué cosa pequeña te alegró la semana? Podemos hablar de lo que tú quieras."],
  ["M14", "Voy a escribirte una carta sobre un recuerdo nuestro y algo que entonces me quedé con ganas de decirte. Dime si prefieres recibirla en papel o en privado por mensaje. Léela cuando quieras, sin compromiso de responder."],
  ["M15", "Te preparo una lista de tres canciones que me hacen pensar en ti. Con cada una te dejo una nota sobre el recuerdo que me trae. Puedes escucharlas a tu ritmo o elegimos un rato para oírlas juntos."],
  ["M16", "Quiero acompañarte un rato. Puedes contarme lo que te pesa, pedirme unas palabras de ánimo o quedarte en silencio conmigo. Me guardaré los consejos a menos que me los pidas."],
  ["M17", "Te regalo una hora para esa tarea que llevas aplazando. Si es la ropa, por ejemplo, yo doblo y tú me indicas dónde va cada cosa. Elijamos una sola tarea y dejemos el resto para otro día."],
  ["M18", "Te acompaño a hacer una diligencia. Dime cuál tienes pendiente y si prefieres que vaya contigo o que te acompañe por teléfono. Revisamos antes qué hace falta llevar y acordamos dónde y cuándo empezar."],
  ["M19", "¿Te enseño a hacer una estrella de papel? Yo llevo dos hojas y te muestro cada doblez despacio. Si te animas, hacemos una cada quien y les escribimos un deseo para el próximo año."],
  ["M20", "Te presto mis manos durante quince minutos. Por ejemplo, si tienes regalos por envolver, tú eliges el papel y yo corto la cinta y sujeto los pliegues. Dime qué ayuda te serviría más y acordamos cuándo hacerlo."],
  ["M21", "Imaginemos una foto que todavía no tenemos. Te propongo retratar nuestras sombras al atardecer. Elijamos el lugar y el encuadre, y antes de tomarla acordemos si queremos guardarla o compartirla."],
  ["M22", "Plantemos una semilla en una maceta que podamos reutilizar. Elijamos qué sembrar y dónde ponerla. Yo preparo la tierra y acordamos cuándo volver a mirar juntos qué ha cambiado, aunque todavía no haya brotes."],
  ["M23", "Esta vez tú eliges el plan. ¿Te llama más una caminata corta, una merienda en casa o algo que se te ocurra a ti? Dime cuánto tiempo te gustaría dedicarle y yo me encargo de organizar los detalles contigo."],
  ["M24", "Te propongo doce encuentros pequeños, uno por mes. Para enero me gustaría compartir una mañana tranquila y para febrero intercambiar una nota. Cada mes decidimos juntos qué nos apetece y cuándo, con libertad de cambiar la idea o saltarnos ese mes."],
]);

export function giftPlan(id: string): string {
  return plans.get(id) ?? "";
}
