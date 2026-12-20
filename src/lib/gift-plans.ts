const plans = new Map<string, string>([
  ["M01", "Te invito a dos cafés, uno para cada quien. Guardemos una hora para terminar esa conversación que siempre se nos queda a medias. Podemos prepararlos en casa, elegir una cafetería o brindar por videollamada."],
  ["M02", "¿Nos regalamos 20 minutos de pausa? Yo silencio las notificaciones y preparo un rincón cómodo. Podemos seguir la guía para soltar los hombros o quedarnos en silencio. Paramos cuando quieras."],
  ["M03", "¿Damos una vuelta a la manzana? Reservemos media hora para recorrer un camino conocido a tu ritmo. Busquemos un detalle que siempre se nos escapa. Si llueve, hacemos el recorrido en casa y nos contamos los hallazgos."],
  ["M04", "Cuando quieras un abrazo, puedes pedírmelo con una palabra o un gesto. En ese momento volvemos a preguntarnos si los dos queremos y paramos en cuanto cualquiera lo pida. También puedo sentarme a tu lado."],
  ["M05", "Te preparo un desayuno sin afán. Elijamos una mañana y dime qué te gusta comer al despertar y qué ingredientes evitar. Yo pongo la mesa y lavo los platos para que podamos alargar la sobremesa."],
  ["M06", "¿Qué se te antoja hoy? Dime qué ingredientes prefieres evitar y yo preparo algo rico con lo que tengamos en casa. Busquemos un cuarto de hora para disfrutarlo juntos."],
  ["M07", "La próxima vez que compartamos algo rico, te guardo la última porción. Elijamos algo que puedas disfrutar y, cuando llegue el momento, tú decides si la quieres para ti, la partimos o la dejamos para después."],
  ["M08", "Quiero cocinar una versión sencilla de tu plato favorito. Cuéntame qué toque lo hace especial y qué ingredientes evitar. Revisamos qué hay en la despensa y yo me encargo de cocinar y lavar los platos."],
  ["M09", "Tú eliges la película y yo organizo una función para dos. Si vamos al cine, revisamos la cartelera y acordamos lo de las dos entradas. En casa podemos ver algo que ya tengamos. Después de los créditos, cuéntame cuál fue tu escena favorita."],
  ["M10", "¿Cambiamos de oficina por una hora? Llevemos un cuaderno y algo de tomar a un rincón con sombra. Antes de empezar, acordamos cuándo hacer una pausa para mirar alrededor. Si llueve, nos instalamos junto a una ventana."],
  ["M11", "Te propongo tres rondas de juego sin llevar la cuenta. Yo pongo el dado y tú eliges si empezamos con una pregunta divertida, un recuerdo o una historia inventada. Se vale pasar el turno."],
  ["M12", "Elige una canción que te ponga a bailar. Yo invento el primer paso y tú puedes añadir otro o simplemente seguir el ritmo desde la silla. Si nos da risa y perdemos el compás, mejor."],
  ["M13", "Apartemos veinte minutos para una llamada sin distracciones. Yo te llamo a la hora que acordemos. ¿Qué cosa pequeña te alegró la semana? Podemos empezar por ahí y colgar cuando quieras."],
  ["M14", "Voy a escribirte una carta sobre un recuerdo nuestro y algo que entonces me quedé con ganas de decirte. Dime si prefieres recibirla en papel o en privado por mensaje. Léela cuando quieras, sin compromiso de responder."],
  ["M15", "Te preparo una lista de tres canciones que me hacen pensar en ti. Con cada una te dejo una nota sobre el recuerdo que me trae. Puedes escucharlas a tu ritmo o elegimos un rato para oírlas juntos."],
  ["M16", "Quiero acompañarte un rato. Puedes contarme lo que te pesa, pedirme unas palabras de ánimo o quedarte en silencio conmigo. Me guardaré los consejos a menos que me los pidas."],
  ["M17", "Te regalo hasta una hora para esa tarea que llevas aplazando. Si es la ropa, yo doblo y tú me indicas dónde va cada cosa. Elijamos una sola tarea y paremos a la hora acordada, aunque quede algo para mañana."],
  ["M18", "Te acompaño a hacer una diligencia. Dime cuál tienes pendiente y si prefieres que vaya contigo o que te acompañe por teléfono. Revisamos antes qué hace falta llevar y acordamos dónde y cuándo empezar."],
  ["M19", "¿Te enseño a dibujar una estrella de ocho rayos? Yo llevo papel y lápiz. Doblamos la hoja como una tarjeta y te muestro cómo trazar la estrella por dentro. Podemos esconder un deseo en el pliegue y cada quien decide si lo cuenta."],
  ["M20", "Te presto mis manos durante quince minutos. ¿Despejamos ese rincón que se fue llenando de cosas? Tú decides qué guardar y yo te ayudo a ponerlo en su sitio. Si te sirve más otra tarea, la elegimos juntos."],
  ["M21", "Imaginemos una foto que todavía no tenemos. ¿Qué pondrías sobre una mesa junto a la ventana? Elijamos el encuadre y una frase para acompañarla. Podemos dejarla en un dibujo. Solo la tomamos o compartimos si ambos queremos."],
  ["M22", "¿Plantamos una semilla? Elijamos una que conozcamos y reutilicemos una maceta. Yo preparo la tierra. También podemos dibujar la semilla en papel e imaginar cómo crecería. Mañana, si te apetece, volvemos a mirarla."],
  ["M23", "Esta vez tú eliges el plan. ¿Te apetece una caminata corta, una merienda en casa o conversar a distancia? Dime cuánto tiempo y energía tienes. Podemos hacerlo sin gastar o acordar un presupuesto entre los dos."],
  ["M24", "Te propongo doce encuentros pequeños, uno por mes. Dediquemos un cuarto de hora a elegir los que nos ilusionan. En enero podríamos compartir una mañana tranquila y en febrero dejarnos una nota. Podemos cambiar de idea o saltarnos un mes."],
]);

export function giftPlan(id: string): string {
  return plans.get(id) ?? "";
}
