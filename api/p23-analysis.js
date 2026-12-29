// Vercel Serverless Function: colocar como api/p23-analysis.js
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método no permitido.' });
  const home = String(req.query.home || '').trim();
  const away = String(req.query.away || '').trim();
  if (!home || !away || home.length > 100 || away.length > 100) return res.status(400).json({ error: 'Faltan los nombres de los equipos.' });
  // Acepta los nombres habituales usados por proyectos Vercel/Vite/Next.
  // Se mantiene la clave anon/public; nunca se expone al navegador.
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
    ''
  ).trim();
  if (!base || !key) {
    const missing = [!base && 'URL', !key && 'clave pública'].filter(Boolean).join(' y ');
    return res.status(500).json({ error: `La función no pudo leer la ${missing} de Supabase. Revisa los nombres de las variables de entorno.` });
  }
  try {
    const names = [home, away].map(s => s.replace(/[(),]/g, ' ').replace(/\s+/g, ' ').trim());
    const url = `${base}/rest/v1/nba_team_stats?select=team_name,season,points_for_home,points_against_home,pace_home,games_home,points_for_away,points_against_away,pace_away,games_away&team_name=in.(${encodeURIComponent(names.join(','))})&order=season.desc`;
    const r = await fetch(url, { headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' } });
    const rows = await r.json().catch(() => []);
    if (!r.ok) return res.status(r.status).json({ error: rows.message || rows.details || 'Supabase no permitió consultar nba_team_stats.' });
    const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const find = name => rows.find(x => norm(x.team_name) === norm(name));
    const h = find(home), a = find(away);
    if (!h || !a) return res.status(422).json({ error: `No se encontraron estadísticas para: ${[!h ? home : '', !a ? away : ''].filter(Boolean).join(' y ')}.` });
    const n = (v) => Number(v);
    const valid = (v) => Number.isFinite(n(v)) && n(v) > 0;
    const fields = ['points_for_home','points_against_home','points_for_away','points_against_away'];
    for (const [team, row] of [[home,h],[away,a]]) for (const field of fields) if (!valid(row[field])) return res.status(422).json({ error: `El registro de ${team} no tiene completo el campo ${field}.` });
    // Enfrentamiento de ataque local contra defensa visitante, y viceversa.
    // Regresión moderada (15%) hacia 112.8 puntos por equipo para estabilizar muestras pequeñas.
    const leagueMean = 112.8, regression = 0.15;
    const rawHome = (n(h.points_for_home) + n(a.points_against_away)) / 2;
    const rawAway = (n(a.points_for_away) + n(h.points_against_home)) / 2;
    const projectedHome = rawHome * (1 - regression) + leagueMean * regression;
    const projectedAway = rawAway * (1 - regression) + leagueMean * regression;
    const round = x => Math.round(x * 10) / 10;
    return res.status(200).json({ ok: true, teams: { home: h.team_name, away: a.team_name }, projection: { home: round(projectedHome), away: round(projectedAway), total: round(projectedHome + projectedAway), reading: 'El cálculo combina producción ofensiva y puntos permitidos según la condición local/visitante, con una regresión del 15% hacia el promedio de referencia de 112.8 puntos por equipo.' } });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al calcular el análisis.', detail: error.message });
  }
};
