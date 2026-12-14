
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

  function fechaLocal(desplazamiento = 0) {
    const fecha = new Date(Date.now() + desplazamiento * 86400000);

    return new Intl.DateTimeFormat("en-CA", {
      timeZone: zona,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(fecha);
  }

  function horaLocal(valor) {
    if (!valor) return "Horario por confirmar";

    const fecha = new Date(valor);

    if (Number.isNaN(fecha.getTime())) {
      return valor;
    }

    return new Intl.DateTimeFormat("es-MX", {
      timeZone: zona,
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    }).format(fecha);
  }

  function fechaBonita(valor) {
    if (!valor) return "";

    const fecha = new Date(valor);

    if (Number.isNaN(fecha.getTime())) return "";

    return new Intl.DateTimeFormat("es-MX", {
      timeZone: zona,
      weekday: "short",
      day: "numeric",
      month: "short"
    }).format(fecha);
  }

  async function consultarPartidos(fechas) {
    if (!apiKey) return [];

    const url = new URL("https://api.balldontlie.io/v1/games");

    fechas.forEach(fecha => {
      url.searchParams.append("dates[]", fecha);
    });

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

  function horaPartido(partido) {
    const estado = String(partido.status || "").toLowerCase();

    if (estado.includes("final")) return "FINALIZADO";
    if (estado.includes("progress")) return "EN JUEGO";

    const fecha = partido.datetime || partido.date;

    return horaLocal(fecha);
  }

  function partidoTexto(partido, numero) {
    const visitante = nombre(partido.visitor_team);
    const local = nombre(partido.home_team);
    const estado = String(partido.status || "").toLowerCase();

    const finalizado = estado.includes("final");

    if (finalizado) {
      return `${numero}. 🏀 ${visitante} ${partido.visitor_team_score} - ${partido.home_team_score} ${local}\n   🏁 FINALIZADO`;
    }

    return `${numero}. 🏀 ${visitante} vs ${local}\n   🕒 ${horaPartido(partido)}`;
  }

  const publicaciones = [
    {
      type: "message",
      text: `🏀🔥 QUANTUM 7 | RADAR DE LA DUELA

¡La NBA siempre tiene historias que contar!

Hoy ponemos la mirada en la duela: partidos, equipos, figuras y momentos que hacen especial este deporte.

💬 ¿Qué equipo estás siguiendo más de cerca?

¡Queremos leerte!

🏀 QUANTUM 7 | NBA COMMUNITY`
    },
    {
      type: "message",
      text: `🧠🏀 TRIVIA QUANTUM

¿Quién consiguió el histórico partido de 100 puntos en la NBA?

A) Michael Jordan
B) Kobe Bryant
C) Wilt Chamberlain
D) LeBron James

🤔 ¡Deja tu respuesta!

Más tarde revelamos la solución.`
    },
    {
      type: "message",
      text: `🔥🏀 QUANTUM 7 | DUELO DE LA DUELA

En la NBA no todo es talento individual.

La química, la defensa, el ritmo y la profundidad del banquillo pueden cambiar una serie completa.

Un equipo puede tener grandes estrellas y aun así sufrir si no tiene piezas alrededor.

📊 El baloncesto es un juego de equipo.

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
      text: `📚🏀 DATO DE LA DUELA

Un triple vale más que dos puntos, pero no siempre es la mejor decisión.

El contexto importa: reloj de posesión, marcador, defensa rival y calidad del lanzamiento.

🎯 En básquet, elegir bien también es una habilidad.

QUANTUM 7`
    },
    {
      type: "message",
      text: `📊🏀 QUANTUM 7 | RESULTADOS

La NBA siempre deja algo para comentar.

Revisamos los resultados y las historias que dejó la jornada.

🔥 ¿Qué partido te sorprendió más?

QUANTUM 7 | NBA COMMUNITY`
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

En Quantum 7 el canal público es nuestro punto de encuentro.

En el espacio privado compartimos pronósticos y análisis preparados personalmente para la comunidad.

¿Cómo obtener acceso?

1️⃣ Visita nuestra página de patrocinadores.
2️⃣ Regístrate en una de las casas participantes.
3️⃣ Envía tu comprobante a nuestro bot.
4️⃣ El administrador revisará tu solicitud.

👇 CONOCE EL PROCESO:

https://t.me/Quantum7AccesoBot

🔞 Solo mayores de 18 años. Las apuestas implican riesgos.`
    },
    {
      type: "message",
      text: `😂🏀 PAUSA EN LA DUELA

Hay noches en las que un jugador no puede fallar ni queriendo...

Y otras en las que el aro parece tener una orden de restricción contra su equipo. 😭

Así es la NBA: una noche eres leyenda y a la siguiente estás peleado con la canasta.

🔥 ¡Que nunca falte el espectáculo!`
    },
    {
      type: "message",
      text: `🌙🏀 CIERRE QUANTUM 7

La NBA siempre tiene algo que contar: una jugada imposible, una rivalidad, una sorpresa o una historia que merece la pena seguir.

Gracias por darle vida a esta comunidad.

Mañana volvemos a la duela.

🔥 QUANTUM 7 | NBA COMMUNITY`
    }
  ];

  let contenido = publicaciones[slot];
  let texto = contenido.text;
  let tipo = contenido.type;
  let pregunta = contenido.question;
  let opciones = contenido.options;
  let fuente = "Contenido de comunidad";

  try {
    if (apiKey && [0, 2, 5].includes(slot)) {
      let partidos = [];

      if (slot === 5) {
        partidos = await consultarPartidos([fechaLocal(-1)]);
      } else {
        partidos = await consultarPartidos([
          fechaLocal(0),
          fechaLocal(1)
        ]);
      }

      partidos.sort((a, b) =>
        new Date(a.datetime || a.date) -
        new Date(b.datetime || b.date)
      );

      if (slot === 0 && partidos.length > 0) {
        texto = `🏀🔥 QUANTUM 7 | AGENDA NBA

¡La duela tiene movimiento!

Estos son algunos encuentros registrados:

${partidos.slice(0, 12).map((p, i) =>
  `${partidoTexto(p, i + 1)}`
).join("\n\n")}

📅 Horarios en tiempo del centro de México.

💬 ¿Cuál partido tienes marcado?

🏀 QUANTUM 7 | NBA COMMUNITY`;

        fuente = "Agenda BALLDONTLIE";
      }

      if (slot === 2 && partidos.length > 0) {
        texto = `🔥🏀 QUANTUM 7 | LOS DUELOS

La NBA nos trae estos enfrentamientos:

${partidos.slice(0, 8).map((p, i) =>
  `${partidoTexto(p, i + 1)}`
).join("\n\n")}

👀 ¿Cuál encuentro te llama más la atención?

¡Se abre el debate!

QUANTUM 7`;

        fuente = "Partidos BALLDONTLIE";
      }

      if (slot === 5 && partidos.length > 0) {
        const finalizados = partidos.filter(p =>
          String(p.status || "").toLowerCase().includes("final")
        );

        if (finalizados.length > 0) {
          texto = `📊🏀 QUANTUM 7 | MARCADORES

Así terminaron algunos encuentros:

${finalizados.slice(0, 10).map((p, i) =>
  `${partidoTexto(p, i + 1)}`
).join("\n\n")}

🔥 ¿Qué resultado te sorprendió?

QUANTUM 7 | NBA COMMUNITY`;

          fuente = "Resultados BALLDONTLIE";
        }
      }
    }
  } catch (error) {
    console.error("BALLDONTLIE:", error.message);
    fuente = "Contenido alternativo";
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
        headers: {
          "Content-Type": "application/json"
        },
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
      fuente,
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
