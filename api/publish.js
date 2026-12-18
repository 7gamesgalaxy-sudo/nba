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

  function escapeHtml(valor = "") {
    return String(valor)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtRecord(rec = "0-0") {
    return `<code>${escapeHtml(rec)}</code>`;
  }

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
      text: `<b>QUANTUM 7</b> ◈ <i>Morning briefing</i>\n\n<blockquote>▸ Estado: <code>Warm-up</code>\n▸ Foco: <code>Box scores &amp; ritmo</code></blockquote>\n\nArrancamos el día repasando lo que dejó la NBA.`
    },
    {
      type: "message",
      text: `<b>QUANTUM 7</b> ◈ <i>Agenda del día</i>\n\n<blockquote>▸ Zona: <code>America/Monterrey</code>\n▸ Motor: <code>ESPN + Posesión 23</code></blockquote>\n\nPreparando los motores para la jornada.`
    },
    {
      type: "poll",
      question: "Q7 VOTE · ¿Qué partido esperas más hoy?",
      options: [
        "Duelo de líderes",
        "Choque de conferencia",
        "Juego estelar nocturno",
        "Maratón completa"
      ]
    },
    {
      type: "message",
      text: `<b>QUANTUM 7</b> ◈ <i>Archivo</i>\n\n<blockquote>Noches que cambiaron el ritmo y la historia de la liga.</blockquote>`
    },
    {
      type: "message",
      text: `<b>QUANTUM 7</b> ◈ <i>Matchups</i>\n\n<blockquote>▸ Variables: <code>Pace · Splits · Rotación</code></blockquote>\n\nChoque de estilos y figuras en la duela.`
    },
    {
      type: "message",
      text: `<b>Q7 LAB</b> ◈ <i>Trivia</i>\n\n<blockquote>¿Quién lidera el récord histórico de triples en temporada regular NBA?</blockquote>\n\n<code>A</code> Ray Allen · <code>B</code> Harden · <code>C</code> Curry · <code>D</code> Miller`
    },
    {
      type: "message",
      text: `<b>POSESIÓN 23</b> ◈ <i>Modelo estadístico</i>\n\n<blockquote>▸ Base: <code>Ritmo real (Pace)</code>\n▸ Curva: <code>Distribución &amp; varianza</code></blockquote>\n\nDetecta dónde el mercado se desvía antes del salto.\n<a href="${escapeHtml(siteUrl)}/">Abrir Posesión 23</a>`
    },
    {
      type: "message",
      text: `<b>Q7 LAB</b> ◈ <i>Factor pace</i>\n\n<blockquote><code>103 POS</code> ≠ <code>95 POS</code></blockquote>\n\nEl ritmo define el techo real de los totales.`
    },
    {
      type: "message",
      text: `<b>QUANTUM 7</b> ◈ <i>Radar</i>\n\n<blockquote>▸ Señal: <code>Rachas &amp; splits</code></blockquote>\n\nRevisamos cómo llegan los equipos a la cartelera.`
    },
    {
      type: "poll",
      question: "Q7 ANALYTICS · ¿Qué pesa más en un juego NBA?",
      options: [
        "Ritmo y ofensiva (Pace)",
        "Eficiencia defensiva",
        "Localía y descanso",
        "Estado de estrellas"
      ]
    },
    {
      type: "message",
      text: `<b>QUANTUM 7</b> ◈ <i>Nostalgia</i>\n\n<blockquote>Camisetas amplias, defensa física y series que marcaron época.</blockquote>\n\n<i>¿Cuál es tu era favorita?</i>`
    },
    {
      type: "message",
      text: `<b>QUANTUM 7</b> ◈ <i>Countdown</i>\n\n<blockquote>▸ Estado: <code>Pre-tipoff</code></blockquote>\n\nSe acerca la hora de la verdad en las duelas.`
    },
    {
      type: "message",
      text: `<b>QUANTUM 7</b> ◈ <i>Acceso VIP</i>\n\n<blockquote>▸ Cuota: <code>$0 / Sin mensualidad</code>\n▸ Banca: <code>100% tuya en el operador</code>\n▸ Acceso: <code>@Quantum7AccesoBot</code></blockquote>\n\nRegistro en casas patrocinadoras de <b>Pory Fut</b> + lectura de líneas y unidades.\n\n<i>+18 · Juega con responsabilidad.</i>`
    },
    {
      type: "message",
      text: `<b>QUANTUM 7</b> ◈ <i>Live court</i>\n\n<blockquote>▸ Estado: <code>En juego</code></blockquote>\n\nLa duela está ardiendo. ¿Cómo va tu lectura?`
    },
    {
      type: "message",
      text: `<b>Q7 LAB</b> ◈ <i>Pausa</i>\n\n<blockquote>4 tiros libres fallados en el cierre cuando vas al <code>OVER</code>.</blockquote>\n\n<i>Solo pasa en la NBA.</i>`
    },
    {
      type: "message",
      text: `<b>QUANTUM 7</b> ◈ <i>Cierre</i>\n\n<blockquote>▸ Próximo bloque: <code>08:00 AM</code></blockquote>\n\nGracias por acompañarnos. Volvemos con datos y análisis.`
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
          const lider = j.lideres.length > 0
            ? `\n  <i>${escapeHtml(j.lideres.join(" · "))}</i>`
            : "";
          return `▸ <b>${escapeHtml(j.visitaSiglas)}</b> <code>${escapeHtml(j.visitaPuntos)}</code> — <code>${escapeHtml(j.localPuntos)}</code> <b>${escapeHtml(j.localSiglas)}</b>${lider}`;
        }).join("\n");
        texto = `<b>QUANTUM 7</b> ◈ <i>Cierre de anoche</i>\n\n<blockquote>${lista}</blockquote>\n\n<i>¿Cuál fue la actuación con mayor impacto?</i>`;
        fuente = "ESPN Resultados";
      }
    }

    if (slot === 1) {
      const juegos = await consultarESPN(fechaESPN(0));
      if (juegos.length > 0) {
        const lista = juegos.map((j, i) =>
          `<code>${String(i + 1).padStart(2, "0")}</code> <b>${escapeHtml(j.visitaSiglas)}</b> ${fmtRecord(j.visitaRecord)} @ <b>${escapeHtml(j.localSiglas)}</b> ${fmtRecord(j.localRecord)}\n      <i>${escapeHtml(j.hora)} · ${escapeHtml(j.sede)}</i>`
        ).join("\n\n");
        texto = `<b>QUANTUM 7</b> ◈ <i>Agenda NBA · America/Monterrey</i>\n\n${lista}\n\n<a href="${escapeHtml(siteUrl)}/">Abrir Posesión 23</a>`;
        fuente = "ESPN Cartelera";
      }
    }

    if (slot === 3) {
      const efemeride = obtenerEfemeride();
      if (efemeride) {
        texto = `<b>ARCHIVO QUANTUM</b> ◈ <code>${escapeHtml(efemeride.anio)}</code>\n\n<b>${escapeHtml(efemeride.titulo)}</b>\n\n<blockquote>${escapeHtml(efemeride.texto)}</blockquote>`;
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
          const lideres = j.lideres.length > 0
            ? `\n  <i>${escapeHtml(j.lideres.join(" · "))}</i>`
            : "";
          return `▸ <b>${escapeHtml(j.visitaSiglas)} vs ${escapeHtml(j.localSiglas)}</b> · <code>${escapeHtml(j.hora)}</code>${lideres}`;
        }).join("\n");
        texto = `<b>MATCHUPS</b> ◈ <i>Líderes y ritmo</i>\n\n${destacados}\n\n<a href="${escapeHtml(siteUrl)}/">Simular en Posesión 23</a>`;
        fuente = "ESPN Matchups";
      }
    }

    if (slot === 8) {
      const juegos = await consultarESPN(fechaESPN(0));
      if (juegos.length > 0) {
        const balances = juegos.map((j) =>
          `▸ <b>${escapeHtml(j.visitaSiglas)}</b> ${fmtRecord(j.visitaRecord)} @ <b>${escapeHtml(j.localSiglas)}</b> ${fmtRecord(j.localRecord)}`
        ).join("\n");
        texto = `<b>RADAR DE RENDIMIENTO</b> ◈ <i>Splits de temporada</i>\n\n<blockquote>${balances}</blockquote>\n\n<i>Contrasta apertura vs. cierre antes del salto.</i>`;
        fuente = "ESPN Récords";
      }
    }

    if (slot === 11) {
      const juegos = await consultarESPN(fechaESPN(0));
      const pendientes = juegos.filter((j) => j.estado === "pre");
      if (pendientes.length > 0) {
        const lista = pendientes.map((j) =>
          `<code>${escapeHtml(j.hora)}</code> · <b>${escapeHtml(j.visitaSiglas)}</b> @ <b>${escapeHtml(j.localSiglas)}</b>`
        ).join("\n");
        texto = `<b>PREVIA</b> ◈ <i>Próximos saltos iniciales</i>\n\n${lista}`;
        fuente = "ESPN Previa";
      }
    }

    if (slot === 13) {
      const juegos = await consultarESPN(fechaESPN(0));
      const activos = juegos.filter((j) => j.estado === "in" || j.estado === "post");
      if (activos.length > 0) {
        const lista = activos.map((j) => {
          const estado = j.estado === "in" ? "LIVE" : "FINAL";
          return `<code>${estado}</code> <b>${escapeHtml(j.visitaSiglas)}</b> <code>${escapeHtml(j.visitaPuntos)}</code>—<code>${escapeHtml(j.localPuntos)}</code> <b>${escapeHtml(j.localSiglas)}</b> <i>(${escapeHtml(j.detalleEstado)})</i>`;
        }).join("\n");
        texto = `<b>PIZARRA</b> ◈ <i>Seguimiento en curso</i>\n\n${lista}`;
        fuente = "ESPN En Vivo";
      }
    }

    if (slot === 15) {
      const juegos = await consultarESPN(fechaESPN(0));
      const terminados = juegos.filter((j) => j.estado === "post");
      if (terminados.length > 0) {
        const lista = terminados.map((j) =>
          `▸ <b>${escapeHtml(j.visitaSiglas)}</b> <code>${escapeHtml(j.visitaPuntos)}</code> — <code>${escapeHtml(j.localPuntos)}</code> <b>${escapeHtml(j.localSiglas)}</b>`
        ).join("\n");
        texto = `<b>CIERRE DE JORNADA</b> ◈ <i>Primeros finales</i>\n\n<blockquote>${lista}</blockquote>\n\n<i>Retomamos a las 08:00 AM con el reporte completo.</i>`;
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
        textoVipUnico =
          `<b>QUANTUM 7 VIP</b> ◈ <i>Apertura de jornada</i>\n\n` +
          `Líneas cargadas en <b>Posesión 23</b>. Hoy monitoreamos ritmo (<i>pace</i>), splits local/visita y divergencias de mercado.\n\n` +
          `<blockquote>▸ Enfoque: <code>Pre-match</code>\n▸ Riesgo: <code>Unidades fijas</code>\n▸ Filtro: <code>Solo EV+</code></blockquote>\n\n` +
          `<i>Sin valor matemático no se fuerza entrada.</i>`;
      } else if (slot === 12) {
        textoVipUnico =
          `<b>QUANTUM 7 VIP</b> ◈ <i>Corte pre-salto</i>\n\n` +
          `Revisa apertura vs. cierre en el <a href="${escapeHtml(siteUrl)}/">analizador de valor</a> antes de comprometer <code>stake</code>.\n\n` +
          `<blockquote>▸ Cuota mín.: respetar línea de corte\n▸ Ejecución: previa al tip-off</blockquote>`;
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
