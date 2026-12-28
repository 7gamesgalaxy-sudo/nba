// Posesión 23 — proxy seguro para Big Balls Data (PLAYER LAB).
// La API Key vive exclusivamente en Vercel: BIGBALLSDATA_API_KEY.
module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  const key = process.env.BIGBALLSDATA_API_KEY;
  if (!key) {
    return res.status(503).json({ error: 'Falta configurar BIGBALLSDATA_API_KEY en Vercel.' });
  }

  const action = String(req.query.action || '').toLowerCase();
  const params = new URLSearchParams();
  let upstreamUrl;

  if (action === 'search') {
    const name = String(req.query.name || '').trim();
    if (name.length < 2 || name.length > 80) {
      return res.status(400).json({ error: 'Escribe un nombre de jugador válido (2 a 80 caracteres).' });
    }
    params.set('sport', 'basketball');
    params.set('league', 'nba');
    params.set('name', name);
    upstreamUrl = 'https://api.bigballsdata.com/v1/players?' + params.toString();

  } else if (action === 'averages') {
    const playerId = String(req.query.playerId || '').trim();
    if (!/^[A-Za-z0-9_-]{8,100}$/.test(playerId)) {
      return res.status(400).json({ error: 'Identificador de jugador no válido.' });
    }
    upstreamUrl = 'https://api.bigballsdata.com/v1/nba/players/' +
      encodeURIComponent(playerId) + '/season-averages';

  } else if (action === 'gamelog') {
    const playerId = String(req.query.playerId || '').trim();
    if (!/^[A-Za-z0-9_-]{8,100}$/.test(playerId)) {
      return res.status(400).json({ error: 'Identificador de jugador no válido.' });
    }
    const season = String(req.query.season || '2026');
    if (!/^\d{4}$/.test(season)) {
      return res.status(400).json({ error: 'La temporada debe ser el año inicial, por ejemplo 2026.' });
    }
    params.set('season', season);
    upstreamUrl = 'https://api.bigballsdata.com/v1/players/' +
      encodeURIComponent(playerId) + '/gamelog?' + params.toString();

  } else {
    return res.status(400).json({ error: 'Acción no válida. Usa search, averages o gamelog.' });
  }

  try {
    const upstream = await fetch(upstreamUrl, {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer ' + key,
        'Accept': 'application/json'
      }
    });

    const raw = await upstream.text();
    let body;
    try {
      body = raw ? JSON.parse(raw) : {};
    } catch (_) {
      body = { error: 'Big Balls Data devolvió una respuesta que no es JSON.', detail: raw.slice(0, 500) };
    }

    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.status(upstream.status).json(body);
  } catch (error) {
    console.error('PLAYER LAB upstream error:', error && error.message ? error.message : 'unknown');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'No fue posible comunicarse con Big Balls Data.' });
  }
};
