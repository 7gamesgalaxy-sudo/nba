
export const config = {
  maxDuration: 300
};

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const apiKey = process.env.BALLDONTLIE_API_KEY;
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const secret = process.env.CRON_SECRET;

  if (!apiKey || !supabaseUrl || !serviceKey || !secret) {
    return res.status(500).json({
      ok: false,
      error: "Faltan variables de entorno"
    });
  }

  if (req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({
      ok: false,
      error: "No autorizado"
    });
  }

  const SEASON = 2026;
  const SEASON_LABEL = "2026-27";
  const TABLE = "nba_team_stats";
  const BASE_URL = supabaseUrl.replace(/\/+$/, "");

  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  function normalizar(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  }

  async function consultarSupabase(path, options = {}) {
    const response = await fetch(`${BASE_URL}/rest/v1/${path}`, {
      ...options,
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        ...options.headers
      },
      signal: AbortSignal.timeout(20000)
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Supabase ${response.status}: ${detail}`);
    }

    return response;
  }

  async function consultarPartidos() {
    const partidos = [];
    let cursor = null;
    let paginas = 0;

    do {
      const url = new URL("https://api.balldontlie.io/v1/games");

      url.searchParams.append("seasons[]", String(SEASON));
      url.searchParams.set("season_type", "regular");
      url.searchParams.set("per_page", "100");

      if (cursor !== null) {
        url.searchParams.set("cursor", String(cursor));
      }

      const response = await fetch(url, {
        headers: {
          Authorization: apiKey,
          Accept: "application/json"
        },
        signal: AbortSignal.timeout(25000)
      });

      if (!response.ok) {
        throw new Error(
          `BALLDONTLIE respondió ${response.status}: ${await response.text()}`
        );
      }

      const data = await response.json();
      partidos.push(...(data.data || []));
      cursor = data.meta?.next_cursor ?? null;
      paginas++;

      if (paginas > 100) {
        throw new Error("Se alcanzó el límite de seguridad de paginación");
      }

      // Respetar el límite de solicitudes de las claves de prueba.
      if (cursor !== null) {
        await wait(12500);
      }
    } while (cursor !== null);

    return { partidos, paginas };
  }

  try {
    // 1. Leer los 30 equipos existentes de la temporada.
    const query = new URLSearchParams({
      select: "id,team_name,season",
      season: `eq.${SEASON_LABEL}`
    });

    const rowsResponse = await consultarSupabase(
      `${TABLE}?${query.toString()}`
    );

    const equiposDB = await rowsResponse.json();

    if (!Array.isArray(equiposDB) || equiposDB.length !== 30) {
      throw new Error(
        `Se esperaban 30 equipos en Supabase y se encontraron ${equiposDB?.length ?? 0}. No se modificó nada.`
      );
    }

    // 2. Consultar todos los partidos de temporada regular.
    const { partidos, paginas } = await consultarPartidos();

    const finalizados = partidos.filter(p => {
      const estado = String(p.status_state || "").toLowerCase();
      const status = String(p.status || "").trim().toLowerCase();

      return (
        (estado === "final" || status === "final") &&
        p.postseason !== true &&
        !p.postponed
      );
    });

    if (finalizados.length === 0) {
      return res.status(200).json({
        ok: true,
        mensaje: "Todavía no hay partidos finalizados para procesar.",
        partidos_consultados: partidos.length
      });
    }

    // 3. Preparar acumuladores para los equipos existentes.
    const acumulados = new Map();

    for (const equipo of equiposDB) {
      acumulados.set(equipo.id, {
        equipo,
        homeGames: 0,
        awayGames: 0,
        homeWins: 0,
        homeLosses: 0,
        awayWins: 0,
        awayLosses: 0,
        homePointsFor: 0,
        homePointsAgainst: 0,
        awayPointsFor: 0,
        awayPointsAgainst: 0
      });
    }

    // Permite reconocer tanto el nombre completo como el nombre corto.
    const indiceEquipos = new Map();

    for (const equipo of equiposDB) {
      const key = acumulados.get(equipo.id);

      // Los nombres se comparan contra los nombres de BALLDONTLIE.
      indiceEquipos.set(normalizar(equipo.team_name), key);
    }

    // 4. Relacionar los nombres de los equipos de la API con Supabase.
    function encontrarEquipo(apiTeam) {
      if (!apiTeam) return null;

      const candidatos = [
        apiTeam.full_name,
        apiTeam.name,
        `${apiTeam.city || ""} ${apiTeam.name || ""}`.trim()
      ];

      for (const nombre of candidatos) {
        const encontrado = indiceEquipos.get(normalizar(nombre));
        if (encontrado) return encontrado;
      }

      return null;
    }

    let partidosProcesados = 0;

    for (const partido of finalizados) {
      const local = encontrarEquipo(partido.home_team);
      const visitante = encontrarEquipo(partido.visitor_team);

      if (!local || !visitante) {
        throw new Error(
          `No se pudo relacionar un equipo del partido ${partido.id}. No se modificó Supabase.`
        );
      }

      const puntosLocal = Number(partido.home_team_score);
      const puntosVisitante = Number(partido.visitor_team_score);

      if (
        !Number.isFinite(puntosLocal) ||
        !Number.isFinite(puntosVisitante)
      ) {
        continue;
      }

      local.homeGames++;
      local.homePointsFor += puntosLocal;
      local.homePointsAgainst += puntosVisitante;

      visitante.awayGames++;
      visitante.awayPointsFor += puntosVisitante;
      visitante.awayPointsAgainst += puntosLocal;

      if (puntosLocal > puntosVisitante) {
        local.homeWins++;
        visitante.awayLosses++;
      } else if (puntosVisitante > puntosLocal) {
        visitante.awayWins++;
        local.homeLosses++;
      }

      partidosProcesados++;
    }

    // 5. Validar que los 30 equipos tengan información antes de escribir.
    const sinDatos = [];

    for (const item of acumulados.values()) {
      if (item.homeGames === 0 || item.awayGames === 0) {
        sinDatos.push(item.equipo.team_name);
      }
    }

    if (sinDatos.length > 0) {
      throw new Error(
        `No se encontraron partidos de local y visitante para: ${sinDatos.join(", ")}. No se modificó Supabase.`
      );
    }

    // 6. Actualizar únicamente columnas estadísticas.
    // PACE, momios y líneas manuales quedan intactos.
    let equiposActualizados = 0;

    for (const item of acumulados.values()) {
      const datos = {
        games_home: item.homeGames,
        games_away: item.awayGames,

        wins_home: item.homeWins,
        losses_home: item.homeLosses,
        wins_away: item.awayWins,
        losses_away: item.awayLosses,

        points_for_home: Number(
          (item.homePointsFor / item.homeGames).toFixed(2)
        ),
        points_against_home: Number(
          (item.homePointsAgainst / item.homeGames).toFixed(2)
        ),
        points_for_away: Number(
          (item.awayPointsFor / item.awayGames).toFixed(2)
        ),
        points_against_away: Number(
          (item.awayPointsAgainst / item.awayGames).toFixed(2)
        ),

        updated_at: new Date().toISOString()
      };

      const updateQuery = new URLSearchParams({
        id: `eq.${item.equipo.id}`,
        season: `eq.${SEASON_LABEL}`
      });

      const updateResponse = await consultarSupabase(
        `${TABLE}?${updateQuery.toString()}`,
        {
          method: "PATCH",
          headers: {
            Prefer: "return=minimal"
          },
          body: JSON.stringify(datos)
        }
      );

      if (!updateResponse.ok) {
        throw new Error(
          `No se pudo actualizar ${item.equipo.team_name}`
        );
      }

      equiposActualizados++;
    }

    return res.status(200).json({
      ok: true,
      temporada: SEASON_LABEL,
      partidos_consultados: partidos.length,
      partidos_finalizados: finalizados.length,
      partidos_procesados: partidosProcesados,
      paginas_api: paginas,
      equipos_actualizados: equiposActualizados,
      pace_y_lineas_manuales: "Sin modificaciones"
    });

  } catch (error) {
    console.error("ERROR SYNC TEAM STATS:", error);

    return res.status(500).json({
      ok: false,
      error: error.message
    });
  }
}
