
export const config = {
  maxDuration: 300
};

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({
      ok: false,
      error: "Method not allowed"
    });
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

  // ?dry_run=1 calcula sin modificar Supabase.
  const DRY_RUN = req.query?.dry_run === "1";

  const wait = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

  function normalizar(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  }

  async function consultarSupabase(path, options = {}) {
    const response = await fetch(
      `${BASE_URL}/rest/v1/${path}`,
      {
        ...options,
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": "application/json",
          ...options.headers
        },
        signal: AbortSignal.timeout(20000)
      }
    );

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(
        `Supabase ${response.status}: ${detail}`
      );
    }

    return response;
  }

  async function consultarPartidos() {
    const partidos = [];
    let cursor = null;
    let paginas = 0;

    do {
      const url = new URL(
        "https://api.balldontlie.io/v1/games"
      );

      url.searchParams.append(
        "seasons[]",
        String(SEASON)
      );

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

      if (paginas > 20) {
        throw new Error(
          "Se alcanzó el límite de seguridad de paginación."
        );
      }

      // Las claves de prueba tienen límite de solicitudes.
      if (cursor !== null) {
        await wait(12500);
      }

    } while (cursor !== null);

    return { partidos, paginas };
  }

  try {
    // 1. Leer los 30 equipos existentes.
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
        `Se esperaban 30 equipos y se encontraron ${equiposDB?.length ?? 0}. No se modificó nada.`
      );
    }

    // 2. Consultar partidos de temporada regular.
    const { partidos, paginas } = await consultarPartidos();

    // Utilizar el estado oficial de ciclo de vida.
 const finalizados = partidos.filter(p =>
  String(p.status_state || "").toLowerCase() === "final" &&
  p.postseason === false &&
  p.postponed !== true
);

    if (finalizados.length === 0) {
      return res.status(200).json({
        ok: true,
        simulacion: DRY_RUN,
        mensaje: "No hay partidos finalizados para procesar.",
        partidos_consultados: partidos.length
      });
    }

    // 3. Crear acumuladores.
    const acumulados = new Map();
    const indiceEquipos = new Map();

    for (const equipo of equiposDB) {
      const item = {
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
      };

      acumulados.set(equipo.id, item);

      const nombre = normalizar(equipo.team_name);

      if (indiceEquipos.has(nombre)) {
        throw new Error(
          `Nombre de equipo duplicado en Supabase: ${equipo.team_name}`
        );
      }

      indiceEquipos.set(nombre, item);
    }

    // 4. Relacionar los equipos de BALLDONTLIE.
 function encontrarEquipo(apiTeam) {
  if (!apiTeam) return null;

  const nombre = normalizar(
    `${apiTeam.city || ""} ${apiTeam.name || ""}`
  );

  const alias = {
    "laclippers": "losangelesclippers",
    "lalakers": "losangeleslakers"
  };

  const nombreFinal = alias[nombre] || nombre;

  return indiceEquipos.get(nombreFinal) || null;
}

    let partidosProcesados = 0;

    for (const partido of finalizados) {
      const local = encontrarEquipo(partido.home_team);
      const visitante = encontrarEquipo(partido.visitor_team);

     if (!local || !visitante) {
  const describir = equipo => equipo ? {
    id: equipo.id,
    full_name: equipo.full_name,
    city: equipo.city,
    name: equipo.name
  } : null;

  throw new Error(JSON.stringify({
    mensaje: "No se pudo identificar un equipo",
    partido: partido.id,
    local_api: describir(partido.home_team),
    visitante_api: describir(partido.visitor_team),
    equipos_supabase: equiposDB.map(e => e.team_name)
  }));
}
      if (
        partido.home_team_score == null ||
        partido.visitor_team_score == null
      ) {
        throw new Error(
          `El partido ${partido.id} aparece finalizado, pero no tiene marcador completo.`
        );
      }

      const puntosLocal = Number(partido.home_team_score);
      const puntosVisitante = Number(partido.visitor_team_score);

      if (
        !Number.isFinite(puntosLocal) ||
        !Number.isFinite(puntosVisitante)
      ) {
        throw new Error(
          `Marcador inválido en el partido ${partido.id}.`
        );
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
      } else {
        throw new Error(
          `Marcador empatado no válido en el partido ${partido.id}.`
        );
      }

      partidosProcesados++;
    }

    // 5. Validar todos los equipos antes de escribir.
    const sinDatos = [];
    const resultados = [];

    for (const item of acumulados.values()) {
      if (item.homeGames === 0 || item.awayGames === 0) {
        sinDatos.push(item.equipo.team_name);
        continue;
      }

      resultados.push({
        id: item.equipo.id,
        team_name: item.equipo.team_name,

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
        )
      });
    }

    if (sinDatos.length > 0) {
      throw new Error(
        `Faltan partidos de local o visitante para: ${sinDatos.join(", ")}. No se modificó nada.`
      );
    }

    if (resultados.length !== 30) {
      throw new Error(
        "La validación final no encontró exactamente 30 equipos."
      );
    }

    // 6. MODO SIMULACIÓN: no escribir en Supabase.
    if (DRY_RUN) {
      return res.status(200).json({
        ok: true,
        simulacion: true,
        mensaje: "Simulación completada. No se modificó Supabase.",
        temporada: SEASON_LABEL,
        partidos_consultados: partidos.length,
        partidos_finalizados: finalizados.length,
        partidos_procesados: partidosProcesados,
        paginas_api: paginas,
        equipos_calculados: resultados.length,
        resultados
      });
    }

    // 7. MODO REAL: actualizar solo columnas estadísticas.
    // No se envían PACE, momios ni líneas manuales.
    
    // 7. MODO REAL: actualización atómica de los 30 equipos.
    // Supabase ejecuta todo en una transacción.
    // Si un equipo falla, se revierte toda la operación.

    const filas = resultados.map(datos => ({
      id: String(datos.id),
      games_home: datos.games_home,
      games_away: datos.games_away,
      wins_home: datos.wins_home,
      losses_home: datos.losses_home,
      wins_away: datos.wins_away,
      losses_away: datos.losses_away,
      points_for_home: datos.points_for_home,
      points_against_home: datos.points_against_home,
      points_for_away: datos.points_for_away,
      points_against_away: datos.points_against_away
    }));

    const rpcResponse = await consultarSupabase(
      "rpc/sync_nba_team_stats",
      {
        method: "POST",
        body: JSON.stringify({
          p_rows: filas,
          p_season: SEASON_LABEL
        })
      }
    );

    const resultadoRPC = await rpcResponse.json();

    if (!resultadoRPC || resultadoRPC.ok !== true ||
        resultadoRPC.equipos_actualizados !== 30) {
      throw new Error(
        "Supabase no confirmó la actualización de los 30 equipos."
      );
    }

    return res.status(200).json({
      ok: true,
      simulacion: false,
      mensaje: "Sincronización completada correctamente.",
      temporada: SEASON_LABEL,
      partidos_procesados: partidosProcesados,
      equipos_actualizados: resultadoRPC.equipos_actualizados,
      pace_y_lineas_manuales: "Sin modificaciones",
      transaccion: "Completada"
    });

  } catch (error) {
    console.error("ERROR SYNC TEAM STATS:", error);

    return res.status(500).json({
      ok: false,
      error: error.message
    });
  }
}
