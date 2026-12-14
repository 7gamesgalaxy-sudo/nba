
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).send("Method not allowed");
  }

  const token = process.env.BOT_TOKEN;
  const secret = process.env.CRON_SECRET;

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

  const dia = Math.floor(Date.now() / 86400000);

  const publicaciones = [
    {
      type: "message",
      text: `🏀 QUANTUM 7 | RADAR DE LA DUELA

La lectura de un partido comienza mucho antes del salto inicial.

Hoy nuestra atención está en cuatro factores:

• Ritmo de posesiones.
• Eficiencia ofensiva.
• Solidez defensiva.
• Descanso y rotaciones.

Un buen análisis no depende de un solo indicador. Depende de cómo se relacionan todos ellos.

📊 Los números cuentan una historia. Hay que saber interpretarla.`
    },
    {
      type: "message",
      text: `📊 QUANTUM LAB | PACE

¿Un equipo que juega más rápido necesariamente anota más?

No.

El Pace estima el número de posesiones de un equipo durante un partido. Un ritmo elevado genera más oportunidades, pero también puede provocar más pérdidas y decisiones apresuradas.

La clave está en combinar ritmo y eficiencia.

🧠 Más posesiones no siempre significan mejor producción.`
    },
    {
      type: "message",
      text: `🔬 QUANTUM LAB | EFICIENCIA OFENSIVA

No basta con saber cuántos puntos anota un equipo.

El Offensive Rating permite estimar cuántos puntos produce por cada 100 posesiones.

¿Por qué importa?

Porque ayuda a comparar equipos con ritmos de juego diferentes.

Un equipo puede anotar menos puntos por partido y, aun así, ser más eficiente ofensivamente.

📈 El contexto cambia la lectura.`
    },
    {
      type: "message",
      text: `🛡️ QUANTUM LAB | DEFENSA

Hay una diferencia importante entre recibir pocos puntos y defender eficientemente.

El Defensive Rating estima cuántos puntos concede un equipo por cada 100 posesiones.

Para estudiar un enfrentamiento conviene observar:

• Eficiencia defensiva.
• Protección del aro.
• Rebote defensivo.
• Pérdidas provocadas.
• Calidad del rival.

La defensa también tiene números.`
    },
    {
      type: "message",
      text: `📉 QUANTUM INSIGHT | REGRESIÓN

Una racha extraordinaria no siempre representa el verdadero nivel de un equipo.

Cuando analizamos resultados recientes debemos preguntarnos:

¿Está mejorando realmente o está atravesando una racha estadística?

La regresión hacia la media nos recuerda que los resultados extremos pueden moderarse con el tiempo.

No confundamos una tendencia con una garantía.`
    },
    {
      type: "message",
      text: `🎯 QUANTUM LAB | REBOTES Y SEGUNDAS OPORTUNIDADES

El rebote ofensivo puede cambiar por completo la dinámica de un encuentro.

Un equipo que recupera sus propios fallos consigue nuevas posesiones y oportunidades de anotación.

Pero también debemos observar:

• Porcentaje de rebote ofensivo.
• Rebote defensivo del rival.
• Estatura y rotaciones disponibles.
• Ritmo y volumen de lanzamientos.

Un detalle que muchas veces pasa desapercibido.`
    },
    {
      type: "poll",
      question: "🏀 COMUNIDAD QUANTUM | ¿Qué indicador consideras más importante para estudiar un partido?",
      options: [
        "Offensive Rating",
        "Defensive Rating",
        "Pace",
        "Rebotes y pérdidas"
      ]
    },
    {
      type: "message",
      text: `🔐 QUANTUM 7 | MÁS ALLÁ DEL DATO

Una cosa es conocer las estadísticas y otra es relacionarlas para construir una lectura completa del partido.

En nuestra comunidad privada profundizamos en comparaciones, modelos, probabilidades y evaluación de mercados.

El canal público es nuestra ventana de análisis. El espacio VIP lleva ese trabajo un paso más allá.

🏀 Conoce el proceso de acceso aquí:`,
      vip: true
    },
    {
      type: "message",
      text: `📚 QUANTUM INSIGHT | UNA PREGUNTA IMPORTANTE

Cuando un equipo tiene una gran ofensiva, pero enfrenta a una de las mejores defensas de la liga, ¿qué debemos esperar?

No basta con enfrentar dos promedios.

Hay que estudiar el ritmo, los emparejamientos, la disponibilidad de jugadores y la eficiencia de ambos equipos.

El enfrentamiento importa tanto como el promedio.

¿Tú qué factor revisarías primero?`
    },
    {
      type: "message",
      text: `🌙 CIERRE QUANTUM 7

El análisis deportivo exige paciencia, criterio y disciplina.

Una probabilidad no es una certeza. Una tendencia no es una promesa. Y una buena decisión no siempre produce un resultado inmediato.

Seguimos estudiando la NBA desde los datos, no desde las corazonadas.

Gracias por acompañarnos.

QUANTUM 7 | INTELIGENCIA NBA 🏀`
    }
  ];

  const contenido = publicaciones[slot];

  // Humor deportivo ocasional: una vez por semana.
  if (slot === 8 && dia % 7 === 3) {
    contenido.text = `😂 PAUSA EN EL LABORATORIO

Hay noches en la NBA en las que el aro parece tener un contrato exclusivo con el equipo rival.

Tres triples, cuatro intentos y el balón sigue sin encontrar domicilio. 🏀

Pero tranquilos: hasta las mejores ofensivas tienen noches complicadas.

Volvemos al análisis. 📊`;
  }

  const keyboard = contenido.vip
    ? {
        inline_keyboard: [[
          {
            text: "🔐 CONOCER ACCESO VIP",
            url: "https://t.me/Quantum7AccesoBot"
          }
        ]]
      }
    : undefined;

  const method = contenido.type === "poll"
    ? "sendPoll"
    : "sendMessage";

  const body = contenido.type === "poll"
    ? {
        chat_id: "@NBA_Quantum7",
        question: contenido.question,
        options: contenido.options.map(text => ({ text })),
        is_anonymous: true
      }
    : {
        chat_id: "@NBA_Quantum7",
        text: contenido.text,
        ...(keyboard ? { reply_markup: keyboard } : {}),
        disable_web_page_preview: true
      };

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
