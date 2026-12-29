// Vercel Serverless Function: colocar como api/p23-analysis.js
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  const home = String(req.query.home || '').trim();
  const away = String(req.query.away || '').trim();
  if (!home || !away || home.length > 100 || away.length > 100) {
    return res.status(400).json({ error: 'Faltan los nombres de los equipos.' });
  }

  const base = String(
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    ''
  ).trim().replace(/\/$/, '');

  const key = String(
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  ).trim();

  if (!base || !key) {
    const missing = [!base && 'URL', !key && 'clave pública'].filter(Boolean).join(' y ');
    return res.status(500).json({
      error: `La función no pudo leer la ${missing} de Supabase. Revisa las variables de entorno en Vercel.`
    });
  }

  try {
    const clean = (s) => s.replace(/["(),]/g, ' ').replace(/\s+/g, ' ').trim();
    const hClean = clean(home);
    const aClean = clean(away);

    const selectCols = [
      'team_name',
      'season',
      'points_for_home',
      'points_against_home',
      'pace_home',
      'games_home',
      'points_for_away',
      'points_against_away',
      'pace_away',
      'games_away'
    ].join(',');

    // Entrecomillado explícito para PostgREST
    const inList = encodeURIComponent(`"${hClean}","${aClean}"`);
    const url = `${base}/rest/v1/nba_team_stats?select=${selectCols}&team_name=in.(${inList})&order=season.desc`;

    const r = await fetch(url, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        Accept: 'application/json'
      }
    });

    const payload = await r.json().catch(() => null);

    if (!r.ok) {
      const msg = payload?.message || payload?.details || 'Supabase no permitió consultar nba_team_stats.';
      return res.status(r.status).json({ error: msg, code: payload?.code || null });
    }

    const rows = Array.isArray(payload) ? payload : [];
    const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

    const findTeam = (name) => {
      const target = norm(name);
      return (
        rows.find((x) => norm(x.team_name) === target) ||
        rows.find((x) => norm(x.team_name).includes(target) || target.includes(norm(x.team_name)))
      );
    };

    const h = findTeam(home);
    const a = findTeam(away);

    if (!h || !a) {
      const faltantes = [!h ? home : '', !a ? away : ''].filter(Boolean).join(' y ');
      return res.status(422).json({
        error: `No se encontraron estadísticas para: ${faltantes}.`,
        foundTeams: rows.map((x) => x.team_name)
      });
    }

    const fields = ['points_for_home', 'points_against_home', 'points_for_away', 'points_against_away'];
    const isValidNum = (v) => v !== null && v !== undefined && Number.isFinite(Number(v)) && Number(v) > 0;

    for (const [label, row] of [['local', h], ['visitante', a]]) {
      for (const field of fields) {
        if (!isValidNum(row[field])) {
          return res.status(422).json({
            error: `El registro ${label} (${row.team_name}) no tiene completo el campo ${field}.`
          });
        }
      }
    }

    const leagueMean = 112.8;
    const regression = 0.15;
    const rawHome = (Number(h.points_for_home) + Number(a.points_against_away)) / 2;
    const rawAway = (Number(a.points_for_away) + Number(h.points_against_home)) / 2;
    const projectedHome = rawHome * (1 - regression) + leagueMean * regression;
    const projectedAway = rawAway * (1 - regression) + leagueMean * regression;
    const round1 = (x) => Math.round(x * 10) / 10;

    return res.status(200).json({
      ok: true,
      teams: { home: h.team_name, away: a.team_name },
      seasons: { home: h.season ?? null, away: a.season ?? null },
      projection: {
        home: round1(projectedHome),
        away: round1(projectedAway),
        total: round1(projectedHome + projectedAway),
        reading:
          'El cálculo combina producción ofensiva y puntos permitidos según la condición local/visitante, con una regresión del 15% hacia el promedio de referencia de 112.8 puntos por equipo.'
      }
    });
  } catch (error) {
    console.error('[p23-analysis] Error:', error?.stack || error);
    return res.status(500).json({
      error: 'Error interno al calcular el análisis.',
      detail: error?.message || 'Unknown error'
    });
  }
};
