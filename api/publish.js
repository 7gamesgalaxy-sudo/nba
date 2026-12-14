export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).send("Method not allowed");
  }

  const token = process.env.BOT_TOKEN;
  const secret = process.env.CRON_SECRET;
  const apiKey = process.env.BALLDONTLIE_API_KEY;

  if (!token || !secret) {
    return res.status(500).send("Faltan variables de entorno");
  }

  if (req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).send("No autorizado");
  }

  const slot = Number(req.query.slot);

  if (!Number.isInteger(slot) || slot < 0 || slot > 9) {
    return res.status(400).send("Horario no válido");
  }

  const zona = "America/Monterrey";

  const fechaLocal = (fecha = new Date()) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: zona,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(fecha);

  const hoy = fechaLocal();
  const ayer = fechaLocal(new Date(Date.now() - 86400000));

  async function consultarPartidos(fecha) {
    if (!apiKey) return [];

    const url = new URL("https://api.balldontlie.io/v1/games");
    url.searchParams.append("dates[]", fecha);
    url.searchParams.set("per_page", "100");

    const respuesta = await fetch(url, {
      headers: { Authorization: apiKey }
    });

    if (!respuesta.ok) {
      throw new Error(`BALLDONTLIE respondió ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    return datos.data || [];
  }

  const nombre = equipo =>
    equipo?.full_name || equipo?.name || "Equipo";

  const enfrentamiento = partido =>
    `${nombre(partido.visitor_team)} vs ${nombre(partido.home_team)}`;

  const horaPartido = partido => {
    if (partido.status_state === "final") return "Finalizado";
    if (partido.status_state === "in_progress") return "EN JUEGO";
    return partido.status || "Horario por confirmar";
  };

  const contenidoBase = [
    {
      type: "message",
      text: `🏀🔥 ¡BUEN DÍA, FAMILIA QUANTUM!

La duela nunca descansa y nosotros tampoco.

Hoy tenemos NBA, conversación, curiosidades y mucho básquet.

Aquí se viene a disfrutar el deporte, aprender algo nuevo y compartir la pasión por el juego.

💬 ¿Qué equipo te tiene más emocionado esta temporada?

QUANTUM 7 | NBA COMMUNITY`
    },
    {
      type: "message",
      text: `🧠🏀 TRIVIA QUANTUM

¿Quién es el único jugador que ha conseguido un partido de 100 puntos en la historia de la NBA?

A) Michael Jordan
B) Kobe Bryant
C) Wilt Chamberlain
D) LeBron James

🤔 Piensa bien antes de responder. ¡Nada de buscar en Google, que aquí nos conocemos! 😂

La respuesta la compartimos más adelante.`
    },
    {
      type: "message",
      text: `🔥🏀 DUELO DE LA DUELA

En la NBA no todo es talento individual.

La química, la defensa, el ritmo y la profundidad del banquillo pueden cambiar una serie completa.

Un equipo puede tener dos superestrellas y aun así sufrir si no tiene piezas alrededor.

📊 El baloncesto es un juego de cinco, no de nombres en una camiseta.

¿Estás de acuerdo?`
    },
    {
      type: "poll",
      question: "🏀 QUANTUM VOTE | ¿Qué disfrutas más de un partido NBA?",
      options: [
        "Un duelo de estrellas ⭐",
        "Una remontada épica 🔥",
        "Un final cerrado 😱",
        "Una exhibición defensiva 🛡️"
      ]
    },
    {
      type: "message",
      text: `📚 DATO DE LA DUELA

Un triple vale más que dos puntos, pero no siempre es la mejor decisión.

El contexto importa: reloj de posesión, marcador, defensa rival y calidad del lanzamiento.

Por eso los buenos equipos no solo lanzan mucho: seleccionan cuándo hacerlo.

🎯 En básquet, elegir bien también es una habilidad.`
    },
    {
      type: "message",
      text: `😂🏀 HUMOR DE LA DUELA

Hay jugadores que tienen una mano tan caliente que parece que el balón viene precalentado.

Y hay noches en las que el aro parece tener una orden de restricción contra el equipo. 😭

Así es la NBA: una noche eres leyenda y a la siguiente estás peleado con la canasta.

🔥 ¡Que nunca falte el espectáculo!`
    },
    {
      type: "poll",
      question: "🔥 QUANTUM COMMUNITY | ¿Qué conferencia está más fuerte?",
      options: [
        "Este 🏀",
        "Oeste 🌵",
        "Está muy pareja ⚖️",
        "Depende de los playoffs 👀"
      ]
    },
    {
      type: "message",
      text: `🔐🏀 ¿QUIERES ENTRAR AL ESPACIO VIP?

En Quantum 7 el canal público es el punto de encuentro.

En nuestro espacio privado compartimos los pronósticos y análisis preparados personalmente para la comunidad.

¿Cómo obtener acceso?

1️⃣ Conoce las casas patrocinadoras desde nuestra página.
2️⃣ Regístrate en una de ellas.
3️⃣ Envía tu comprobante a nuestro bot.
4️⃣ El administrador revisará tu solicitud.

👇 Aquí puedes conocer el proceso:

https://t.me/Quantum7AccesoBot

QUANTUM 7 | INTELIGENCIA NBA

🔞 Solo mayores de 18 años. Las apuestas implican riesgo.`
    },
    {
      type: "message",
      text: `🏀🤔 PREGUNTA DE LA DUELA

¿Qué prefieres para construir un equipo campeón?

⭐ Una superestrella dominante.
🤝 Un equipo equilibrado con varias figuras.
🛡️ Una defensa que asfixie al rival.
🔥 Un ataque explosivo.

No hay respuesta sencilla. ¡Queremos leer sus argumentos!

QUANTUM 7`
    },
    {
      type: "message",
      text: `🌙🏀 CIERRE QUANTUM 7

La NBA siempre tiene algo que contar: una jugada imposible, una rivalidad, una sorpresa o una historia que merece la pena seguir.

Gracias por estar aquí y darle vida a esta comunidad.

Mañana volvemos a la duela.

🔥 QUANTUM 7 | NBA COMMUNITY`
    }
  ];

  let texto = contenidoBase[slot].text;
  let tipo = contenidoBase[slot].type;
  let pregunta = contenidoBase[slot].question;
  let opciones = contenidoBase[slot].options;

  let notaApi = "";

  // Consultamos la API solamente en los espacios de actualidad.
  if ([0, 2, 5].includes(slot) && apiKey) {
    try {
      const partidos = await consultarPartidos(
        slot === 5 ? ayer : hoy
      );

      if (slot === 0 && partidos.length > 0) {
        texto = `🏀📅 NBA | AGENDA DE LA DUELA

¡Estos son los encuentros registrados para hoy!

${partidos.slice(0, 12).map((p, i) =>
  `${i + 1}. ${enfrentamiento(p)}\n🕒 ${horaPartido(p)}`
).join("\n\n")}

🔥 ¿Cuál partido tienes marcado en el calendario?

QUANTUM 7 | NBA COMMUNITY`;
      }

      if (slot === 2 && partidos.length > 0) {
        texto = `🔥🏀 NBA | ENFRENTAMIENTOS DEL DÍA

La duela tiene movimiento.

${partidos.slice(0, 8).map(p =>
  `🏀 ${enfrentamiento(p)}\n📍 ${horaPartido(p)}`
).join("\n\n")}

👀 ¿Cuál de estos encuentros te llama más la atención?

QUANTUM 7`;
      }

      if (slot === 5 && partidos.length > 0) {
        const finalizados = partidos.filter(
          p => p.status_state === "final"
        );

        if (finalizados.length > 0) {
          texto = `📊🏀 NBA | RESULTADOS DE LA DUELA

Así terminaron algunos encuentros:

${finalizados.slice(0, 10).map(p =>
  `🔥 ${nombre(p.visitor_team)} ${p.visitor_team_score} - ${p.home_team_score} ${nombre(p.home_team)}`
).join("\n\n")}

💬 ¿Qué resultado te sorprendió más?

QUANTUM 7 | NBA COMMUNITY`;
        }
      }

    } catch (error) {
      console.error("BALLDONTLIE:", error.message);
      notaApi = error.message;
    }
  }

  // Si no hay información disponible, se utiliza contenido alternativo.
  if ([0, 2, 5].includes(slot) && !texto) {
    texto = contenidoBase[slot].text;
  }

  const body = tipo === "poll"
    ? {
        chat_id: "@NBA_Quantum7",
        question: pregunta,
        options: opciones,
        is_anonymous: true
      }
    : {
        chat_id: "@NBA_Quantum7",
        text: texto,
        disable_web_page_preview: true
      };

  const method = tipo === "poll" ? "sendPoll" : "sendMessage";

  try {
    const respuesta = await fetch(
      `https://api.telegram.org/bot${token}/${method}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }
    );

    const resultado = await respuesta.json();

    if (!resultado.ok) {
      console.error("ERROR TELEGRAM:", resultado);
      return res.status(502).json({
        ok: false,
        error: resultado.description,
        telegram_error_code: resultado.error_code
      });
    }

    return res.status(200).json({
      ok: true,
      slot,
      api: notaApi ? "Contenido alternativo" : "Consulta disponible",
      message: "Publicación enviada a Quantum 7"
    });

  } catch (error) {
    console.error("ERROR INTERNO:", error);
    return res.status(500).json({
      ok: false,
      error: error.message
    });
  }
}
