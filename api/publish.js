import fs from "fs";
import path from "path";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).send("Method not allowed");
  }

  const token = process.env.BOT_TOKEN;
  const secret = process.env.CRON_SECRET;
  const vipChatId = process.env.VIP_CHAT_ID_2; // -1005888542211
  const siteUrl = (process.env.SITE_URL || "https://posesion23.poryfut.com").replace(/\/$/, "");

  if (!token || !secret) {
    return res.status(500).send("Faltan variables de entorno");
  }

  if (req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).send("No autorizado");
  }

  const zona = "America/Monterrey";

  function slotDesdeHoraMonterrey(tz = zona) {
    const partes = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(new Date());

    const hora = Number(partes.find((p) => p.type === "hour")?.value ?? 0);
    const minuto = Number(partes.find((p) => p.type === "minute")?.value ?? 0);
    const actualMin = hora * 60 + minuto;

    // 16 horarios: cada hora desde las 8:00 AM (slot 0) hasta las 11:00 PM (slot 15)
    const horarios = Array.from({ length: 16 }, (_, i) => ({
      slot: i,
      min: (8 + i) * 60
    }));

    for (const item of horarios) {
      if (Math.abs(actualMin - item.min) <= 20) {
        return item.slot;
      }
    }
    return null;
  }

  const slotRaw = req.query.slot;
  const slot =
    slotRaw !== undefined && String(slotRaw).trim() !== ""
      ? Number(slotRaw)
      : slotDesdeHoraMonterrey(zona);

  if (!Number.isInteger(slot) || slot < 0 || slot > 15) {
    return res.status(400).send("Horario no válido");
  }

  function fechaESPN(desplazamiento = 0) {
    const fecha = new Date(Date.now() + desplazamiento * 86400000);
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: zona,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(fecha).replace(/-/g, "");
  }

  function claveEfemerideHoy() {
    const partes = new Intl.DateTimeFormat("en-US", {
      timeZone: zona,
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());
    const mes = partes.find((p) => p.type === "month")?.value;
    const dia = partes.find((p) => p.type === "day")?.value;
    return `${mes}-${dia}`;
  }

  function horaLocal(valor) {
    if (!valor) return "Por confirmar";
    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) return valor;
    return new Intl.DateTimeFormat("es-MX", {
      timeZone: zona,
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    }).format(fecha);
  }

  async function consultarESPN(fechaYYYYMMDD) {
    const url = `https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=${fechaYYYYMMDD}`;
    const resESPN = await fetch(url);
    if (!resESPN.ok) throw new Error(`ESPN respondió ${resESPN.status}`);
    const data = await resESPN.json();

    return (data.events || []).map((ev) => {
      const comp = ev.competitions?.[0] || {};
      const local = comp.competitors?.find((c) => c.homeAway === "home") || {};
      const visita = comp.competitors?.find((c) => c.homeAway === "away") || {};
      const estado = ev.status?.type?.state;
      const detalleEstado = ev.status?.type?.shortDetail || "";

      const lideres = (comp.leaders || []).slice(0, 2).map((cat) => {
        const top = cat.leaders?.[0];
        if (!top) return null;
        return `${cat.shortDisplayName}: ${top.athlete?.shortName} (${top.displayValue})`;
      }).filter(Boolean);

      return {
        localNombre: local.team?.displayName || "Local",
        localSiglas: local.team?.abbreviation || "LOC",
        localRecord: local.records?.[0]?.summary || "0-0",
        localPuntos: local.score || "0",
        visitaNombre: visita.team?.displayName || "Visitante",
        visitaSiglas: visita.team?.abbreviation || "VIS",
        visitaRecord: visita.records?.[0]?.summary || "0-0",
        visitaPuntos: visita.score || "0",
        estado,
        detalleEstado,
        hora: horaLocal(ev.date),
        lideres,
        sede: comp.venue?.fullName || ""
      };
    });
  }

  function obtenerEfemeride() {
    try {
      const ruta = path.join(process.cwd(), "data", "nba_efemerides.json");
      const raw = fs.readFileSync(ruta, "utf8");
      const json = JSON.parse(raw);
      return json[claveEfemerideHoy()] || null;
    } catch (e) {
      return null;
    }
  }

  const publicaciones = [
    {
      type: "message",
      text: `🌅🏀 <b>QUANTUM 7 | DESAYUNO EN LA DUELA</b>\n\nArrancamos el día repasando lo que dejó la NBA.\n\n🔥 <b>QUANTUM 7 | NBA COMMUNITY</b>`
    },
    {
      type: "message",
      text: `📅🏀 <b>QUANTUM 7 | AGENDA DE HOY</b>\n\nPreparando los motores para la jornada de hoy en la NBA.`
    },
    {
      type: "poll",
      question: "🏀 QUANTUM VOTE | ¿Qué partido esperas más hoy?",
      options: [
        "El duelo de líderes ⭐",
        "Un choque de conferencia 🔥",
        "El juego estelar de la noche 🌙",
        "Todos, hoy hay maratón 📺"
      ]
    },
    {
      type: "message",
      text: `📜🏀 <b>HISTORIA DE LA NBA</b>\n\nLa liga está llena de noches legendarias que cambiaron el juego para siempre.\n\n🏀 <b>QUANTUM 7</b>`
    },
    {
      type: "message",
      text: `⚔️🏀 <b>DUELOS Y EMPAREJAMIENTOS</b>\n\nAnalizamos el choque de estilos y figuras en la duela.`
    },
    {
      type: "message",
      text: `🧠🏀 <b>TRIVIA QUANTUM</b>\n\n¿Qué jugador tiene el récord histórico de más triples anotados en temporada regular de la NBA?\n\nA) Ray Allen\nB) James Harden\nC) Stephen Curry\nD) Reggie Miller\n\n🤔 ¡Responde abajo!`
    },
    {
      type: "message",
      text: `🏀⚡ <b>POSESIÓN 23 | INTELIGENCIA ESTADÍSTICA</b>\n\n¿Ya revisaste las proyecciones de puntos y ritmo para hoy?\n\nEn <b>Posesión 23</b> modelamos cada partido usando distribución estadística y ritmo real (Pace) para detectar dónde el mercado se desvía.\n\n🌐 <b>Explora la herramienta gratis:</b>\n👉 https://posesion23.poryfut.com/`
    },
    {
      type: "message",
      text: `🔥🏀 <b>FACTOR RITMO (PACE)</b>\n\nNo es lo mismo un equipo que juega a 103 posesiones por noche que uno que frena el reloj a 95.\n\n📊 En la NBA, el ritmo define los totales.`
    },
    {
      type: "message",
      text: `📈🏀 <b>RADAR DE TENDENCIAS</b>\n\nRevisamos cómo llegan los equipos en racha para la cartelera de hoy.`
    },
    {
      type: "poll",
      question: "📊 QUANTUM ANALYTICS | ¿Qué pesa más al analizar un juego NBA?",
      options: [
        "Ritmo y ofensiva (Pace) ⚡",
        "Eficiencia defensiva 🛡️",
        "Localía y descanso 🏠",
        "Estado de las estrellas ⭐"
      ]
    },
    {
      type: "message",
      text: `🕰️🏀 <b>NOSTALGIA NBA</b>\n\nLas camisetas holgadas, las rivalidades físicas de los 90 y los duelos inolvidables que nos enamoraron del básquet.\n\n💬 ¿Cuál es tu época favorita de la NBA?`
    },
    {
      type: "message",
      text: `🚨🏀 <b>CUENTA REGRESIVA PARA EL SALTO INICIAL</b>\n\nSe acerca la hora de la verdad en las duelas de la NBA.`
    },
       {
      type: "message",
      text: `🔓🏀 <b>QUANTUM 7 VIP | MEMBRESÍA 100% GRATUITA (SIN MENSUALIDADES)</b>\n\nAquí no te cobramos suscripciones ni pagos semanales por entrar al grupo privado.\n\n💡 <b>¿Cómo funciona?</b>\nTe registras en cualquiera de nuestras casas patrocinadoras en <b>Pory Fut</b> usando nuestro enlace. El saldo que depositas es <b>100% tuyo para tus propias jugadas</b>, y con eso desbloqueas acceso completo a nuestro canal VIP.\n\n📊 <b>¿Qué encuentras dentro de Quantum 7 VIP?</b>\n• Jugadas filtradas con el modelo matemático de <b>Posesión 23</b>\n• Lectura de divergencias entre apertura y cierre de líneas\n• Gestión de riesgo y unidades claras en cada pick\n\n👇 <b>Activa tu acceso gratis en menos de 2 minutos aquí:</b>\n👉 @Quantum7AccesoBot\n\n🔞 <i>Solo mayores de 18 años. Las apuestas implican riesgos. Juega con responsabilidad.</i>`
    },

    {
      type: "message",
      text: `⚡🏀 <b>NOCHE DE NBA EN VIVO</b>\n\nLa duela está ardiendo en este momento. ¿Cómo va tu equipo hoy?`
    },
    {
      type: "message",
      text: `😂🏀 <b>PAUSA EN LA DUELA</b>\n\nCuando vas por el Over y fallan 4 tiros libres seguidos en el último minuto... 😭🏀\n\n¡Cosas que solo pasan en la NBA!`
    },
    {
      type: "message",
      text: `🌙🏀 <b>CIERRE DE JORNADA | QUANTUM 7</b>\n\nGracias por acompañarnos todo el día en la comunidad. Mañana volvemos desde las 8:00 AM con más análisis, historia y datos.\n\n🔥 <b>QUANTUM 7 | NBA COMMUNITY</b>`
    }
  ];

  let contenido = publicaciones[slot];
  let tipo = contenido.type;
  let texto = contenido.text;
  let fotoUrl = null;
  let fuente = "Contenido base";

  try {
    if (slot === 0) {
      const juegosAyer = await consultarESPN(fechaESPN(-1));
      const finalizados = juegosAyer.filter((j) => j.estado === "post");
      if (finalizados.length > 0) {
        const lista = finalizados.map((j) => {
          const mvp = j.lideres.length > 0 ? `\n   🔥 <i>${j.lideres.join(" • ")}</i>` : "";
          return `🏁 <b>${j.visitaSiglas} ${j.visitaPuntos}</b> - <b>${j.localPuntos} ${j.localSiglas}</b>${mvp}`;
        }).join("\n\n");
        texto = `🌅🏀 <b>QUANTUM 7 | RESULTADOS Y FIGURAS DE ANOCHE</b>\n\nAsí cerró la actividad nocturna en la NBA:\n\n${lista}\n\n💬 ¿Cuál fue la actuación de la noche?`;
        fuente = "ESPN Resultados";
      }
    }

    if (slot === 1) {
      const juegos = await consultarESPN(fechaESPN(0));
      if (juegos.length > 0) {
        const lista = juegos.map((j, i) =>
          `${i + 1}. <b>${j.visitaNombre}</b> (${j.visitaRecord}) @ <b>${j.localNombre}</b> (${j.localRecord})\n   🕒 ${j.hora} | 📍 ${j.sede}`
        ).join("\n\n");
        texto = `📅🏀 <b>QUANTUM 7 | CARTELERA Y RÉCORDS DE HOY</b>\n\nLos enfrentamientos programados para hoy (hora centro de México):\n\n${lista}\n\n💬 <b>¿Cuál es el juego imperdible de hoy?</b>`;
        fuente = "ESPN Cartelera";
      }
    }

    if (slot === 3) {
      const efemeride = obtenerEfemeride();
      if (efemeride) {
        texto = `📜🏀 <b>UN DÍA COMO HOY EN LA NBA (${efemeride.anio})</b>\n\n<b>${efemeride.titulo}</b>\n\n${efemeride.texto}\n\n🕰️ <i>Archivo Nostalgia Quantum 7</i>`;
        if (efemeride.imagen) {
          fotoUrl = efemeride.imagen.startsWith("http")
            ? efemeride.imagen
            : `${siteUrl}/assets/nostalgia/${efemeride.imagen}`;
        }
        fuente = "Efemérides JSON";
      }
    }

    if (slot === 4) {
      const juegos = await consultarESPN(fechaESPN(0));
      if (juegos.length > 0) {
        const destacados = juegos.slice(0, 6).map((j) => {
          const infoLideres = j.lideres.length > 0 ? `\n   ⭐ <i>${j.lideres.join(" • ")}</i>` : "";
          return `⚔️ <b>${j.visitaSiglas} vs ${j.localSiglas}</b> (${j.hora})${infoLideres}`;
        }).join("\n\n");
        texto = `⚔️🏀 <b>QUANTUM 7 | EMPAREJAMIENTOS Y ESTRELLAS DE HOY</b>\n\nLos líderes estadísticos a seguir en la jornada:\n\n${destacados}\n\n📊 Modela tus proyecciones en: https://posesion23.poryfut.com/`;
        fuente = "ESPN Matchups";
      }
    }

    if (slot === 8) {
      const juegos = await consultarESPN(fechaESPN(0));
      if (juegos.length > 0) {
        const balances = juegos.map((j) =>
          `• <b>${j.visitaSiglas}</b> (${j.visitaRecord}) en casa de <b>${j.localSiglas}</b> (${j.localRecord})`
        ).join("\n");
        texto = `📈🏀 <b>QUANTUM 7 | BALANCE DE LOS EQUIPOS DE HOY</b>\n\nAsí llegan las franquicias en la tabla antes del salto inicial:\n\n${balances}\n\n🎯 Contrasta apertura vs. cierre en <b>Posesión 23</b>.`;
        fuente = "ESPN Récords";
      }
    }

    if (slot === 11) {
      const juegos = await consultarESPN(fechaESPN(0));
      const pendientes = juegos.filter((j) => j.estado === "pre");
      if (pendientes.length > 0) {
        const lista = pendientes.map((j) =>
          `⏰ <b>${j.hora}</b> — ${j.visitaNombre} @ ${j.localNombre}`
        ).join("\n");
        texto = `🚨🏀 <b>¡ESTAMOS POR COMENZAR LA JORNADA NOCTURNA!</b>\n\nPróximos saltos iniciales:\n\n${lista}\n\n🔥 ¿Ya tienes tus favoritos listos?`;
        fuente = "ESPN Previa";
      }
    }

    if (slot === 13) {
      const juegos = await consultarESPN(fechaESPN(0));
      const activos = juegos.filter((j) => j.estado === "in" || j.estado === "post");
      if (activos.length > 0) {
        const lista = activos.map((j) => {
          const icono = j.estado === "in" ? "🔴" : "🏁";
          return `${icono} <b>${j.visitaSiglas} ${j.visitaPuntos}</b> - <b>${j.localPuntos} ${j.localSiglas}</b> <i>(${j.detalleEstado})</i>`;
        }).join("\n");
        texto = `⚡🏀 <b>QUANTUM 7 | MARCADORES AL MOMENTO</b>\n\nAsí marcha la acción en la duela esta noche:\n\n${lista}\n\n💬 ¿Qué partido está más cardiaco?`;
        fuente = "ESPN En Vivo";
      }
    }

    if (slot === 15) {
      const juegos = await consultarESPN(fechaESPN(0));
      const terminados = juegos.filter((j) => j.estado === "post");
      if (terminados.length > 0) {
        const lista = terminados.map((j) =>
          `🏁 <b>${j.visitaSiglas} ${j.visitaPuntos}</b> - <b>${j.localPuntos} ${j.localSiglas}</b>`
        ).join("\n");
        texto = `🌙🏀 <b>CIERRE QUANTUM 7 | PRIMEROS FINALES DE LA NOCHE</b>\n\n${lista}\n\nMañana a las 8:00 AM tendremos el reporte completo con los juegos de la costa oeste. ¡Descansen! 🔥`;
        fuente = "ESPN Cierre";
      }
    }
  } catch (error) {
    console.error("Error ESPN:", error.message);
    fuente = "Respaldo por error en API";
  }

  let method = "sendMessage";
  let body = {
    chat_id: "@NBA_Quantum7",
    text: texto,
    parse_mode: "HTML",
    disable_web_page_preview: true
  };

  if (tipo === "poll") {
    method = "sendPoll";
    body = {
      chat_id: "@NBA_Quantum7",
      question: contenido.question,
      options: contenido.options,
      is_anonymous: true
    };
  } else if (fotoUrl && texto.length <= 1020) {
    method = "sendPhoto";
    body = {
      chat_id: "@NBA_Quantum7",
      photo: fotoUrl,
      caption: texto,
      parse_mode: "HTML"
    };
  }

  try {
    const respuesta = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    const resultado = await respuesta.json();

    if (!resultado.ok) {
      console.error("ERROR TELEGRAM:", resultado);
      return res.status(502).json({
        ok: false,
        error: resultado.description,
        telegram_error_code: resultado.error_code
      });
    }
let vipEnviado = false;
    if (vipChatId) {
      let textoVipUnico = null;

      if (slot === 1) {
        textoVipUnico = `💎 <b>QUANTUM VIP | AGENDA EXCLUSIVA</b>\n\nYa está lista la cartelera del día. En breve subimos el análisis de líneas y ritmo.`;
      } else if (slot === 12) {
        textoVipUnico = `💎 <b>QUANTUM VIP | CORTE DE JORNADA</b>\n\nRevisa las divergencias de apertura vs. cierre antes del salto inicial.`;
      }

      if (textoVipUnico) {
        const resVip = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: vipChatId,
            text: textoVipUnico,
            parse_mode: "HTML",
            disable_web_page_preview: true
          })
        });
        const dataVip = await resVip.json();
        if (!dataVip.ok) {
          console.error("ERROR TELEGRAM VIP:", dataVip);
        } else {
          vipEnviado = true;
        }
      }
    }

  
    return res.status(200).json({
      ok: true,
      slot,
      method,
      fuente,
      vipEnviado,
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
