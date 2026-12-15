
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).send("Method not allowed");
  }

  const token = process.env.BOT_TOKEN;
  const secret = process.env.CRON_SECRET;
  const apiKey = process.env.BALLDONTLIE_API_KEY;
  const githubToken = process.env.GITHUB_STATE_TOKEN;

  if (!token || !secret || !apiKey || !githubToken) {
    return res.status(500).json({
      ok: false,
      error: "Faltan variables de entorno"
    });
  }

  if (req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).send("No autorizado");
  }

  const owner = "7gamesgalaxy-sudo";
  const repo = "nba";
  const branch = "main";
  const path = "data/quantum_halftime_history.json";
  const zona = "America/Monterrey";

  function fechaLocal() {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: zona,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date());
  }

  async function githubRequest(method, body) {
    return fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents/${path}`,
      {
        method,
        headers: {
          Authorization: `Bearer ${githubToken}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "Content-Type": "application/json"
        },
        ...(body ? { body: JSON.stringify(body) } : {})
      }
    );
  }

  try {
    // 1. Consultar partidos del día
    const url = new URL("https://api.balldontlie.io/v1/games");
    url.searchParams.append("dates[]", fechaLocal());
    url.searchParams.set("per_page", "100");

    const gamesResponse = await fetch(url, {
      headers: { Authorization: apiKey }
    });

    if (!gamesResponse.ok) {
      throw new Error(`BALLDONTLIE respondió ${gamesResponse.status}`);
    }

    const gamesData = await gamesResponse.json();
    const partidos = gamesData.data || [];

    // 2. Seleccionar exclusivamente partidos en medio tiempo
    const medioTiempo = partidos.filter(p =>
      String(p.status || "").trim().toLowerCase() === "halftime"
    );

    if (medioTiempo.length === 0) {
      return res.status(200).json({
        ok: true,
        message: "No hay partidos en medio tiempo",
        partidos_consultados: partidos.length
      });
    }

    // 3. Leer el historial guardado en GitHub
    const historyResponse = await githubRequest("GET");

    let historial = {};
    let sha = null;

    if (historyResponse.ok) {
      const file = await historyResponse.json();
      sha = file.sha;
      const contenido = Buffer.from(file.content, "base64").toString("utf8");
      historial = contenido.trim() ? JSON.parse(contenido) : {};
    } else if (historyResponse.status !== 404) {
      throw new Error(`GitHub no pudo leer el historial: ${historyResponse.status}`);
    }

    // 4. Filtrar partidos que todavía no tienen reporte
    const nuevos = medioTiempo.filter(p =>
      !historial[String(p.id)]
    );

    if (nuevos.length === 0) {
      return res.status(200).json({
        ok: true,
        message: "Los partidos en medio tiempo ya fueron reportados",
        partidos_en_descanso: medioTiempo.length
      });
    }

    const nombre = equipo =>
      equipo?.full_name || equipo?.name || "Equipo";

    function analizar(p) {
      const visitante = nombre(p.visitor_team);
      const local = nombre(p.home_team);

      const puntosV = Number(p.visitor_team_score || 0);
      const puntosL = Number(p.home_team_score || 0);
      const diferencia = Math.abs(puntosL - puntosV);
      const total = puntosL + puntosV;

      const v1 = Number(p.visitor_q1 || 0);
      const v2 = Number(p.visitor_q2 || 0);
      const l1 = Number(p.home_q1 || 0);
      const l2 = Number(p.home_q2 || 0);

      const primerCuarto = l1 + v1;
      const segundoCuarto = l2 + v2;

      let lectura;

      if (diferencia <= 4) {
        lectura = "El encuentro llega muy cerrado al descanso. La segunda mitad puede cambiar por completo el panorama.";
      } else if (diferencia >= 15) {
        lectura = "Hay una ventaja considerable. El equipo que va abajo necesitará ajustar su ejecución para volver al partido.";
      } else {
        lectura = "Existe una ventaja moderada. La consistencia ofensiva y los ajustes defensivos serán importantes tras el descanso.";
      }

      if (segundoCuarto > primerCuarto + 10) {
        lectura += " El segundo cuarto tuvo un ritmo anotador superior al primero.";
      } else if (primerCuarto > segundoCuarto + 10) {
        lectura += " La anotación bajó notablemente en el segundo cuarto.";
      }

      return `🏀 QUANTUM 7 | REPORTE DE MEDIO TIEMPO

🔥 ${visitante} vs ${local}

📊 MARCADOR AL DESCANSO
${visitante}: ${puntosV}
${local}: ${puntosL}

📈 DESGLOSE POR CUARTOS
1.º cuarto: ${v1} - ${l1}
2.º cuarto: ${v2} - ${l2}

⚡ Total de puntos: ${total}
📐 Diferencia: ${diferencia} puntos

🧠 LECTURA QUANTUM
${lectura}

⏳ Queda toda una segunda mitad por jugar. El análisis continúa.

🏀 QUANTUM 7 | NBA INTELLIGENCE`;
    }

    const mensajes = nuevos.map(analizar);

    // 5. Publicar los reportes en Telegram
    for (const mensaje of mensajes) {
      const telegramResponse = await fetch(
        `https://api.telegram.org/bot${token}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: "@NBA_Quantum7",
            text: mensaje,
            disable_web_page_preview: true
          })
        }
      );

      const telegramData = await telegramResponse.json();

      if (!telegramData.ok) {
        throw new Error(`Telegram: ${telegramData.description}`);
      }

      // Registrar solamente después de confirmar el envío
      const partido = nuevos.find(p =>
        mensaje.includes(`${nombre(p.visitor_team)} vs ${nombre(p.home_team)}`)
      );

      if (partido) {
        historial[String(partido.id)] = {
          game_id: partido.id,
          published: true,
          published_at: new Date().toISOString(),
          matchup: `${nombre(partido.visitor_team)} vs ${nombre(partido.home_team)}`
        };
      }
    }

    // 6. Guardar historial actualizado en GitHub
    const contenido = Buffer.from(
      JSON.stringify(historial, null, 2)
    ).toString("base64");

    const saveBody = {
      message: "Actualizar historial de reportes de medio tiempo",
      content: contenido,
      branch
    };

    if (sha) {
      saveBody.sha = sha;
    }

    const saveResponse = await githubRequest("PUT", saveBody);

    if (!saveResponse.ok) {
      const error = await saveResponse.json();
      throw new Error(`GitHub no pudo guardar el historial: ${JSON.stringify(error)}`);
    }

    return res.status(200).json({
      ok: true,
      reportes_publicados: nuevos.length,
      historial_actualizado: true
    });

  } catch (error) {
    console.error("ERROR HALFTIME:", error);

    return res.status(500).json({
      ok: false,
      error: error.message
    });
  }
}
