// Posesión 23 — PLAYER LAB
// Proxy seguro para Big Balls Data y almacenamiento en Supabase.

const { createClient } = require('@supabase/supabase-js');

const API_BASE = 'https://api.bigballsdata.com/v1';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 min
const LEADERS_TIMEOUT_MS = 14000;

// Caché en memoria por instancia warm (evita duplicar llamadas simultáneas)
const memoryCache = new Map();
const inflightLeaders = new Map();

function getServiceSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

async function readLeadersCache(cacheKey) {
  const now = Date.now();
  const mem = memoryCache.get(cacheKey);
  if (mem && now - mem.updatedAtMs < CACHE_TTL_MS) {
    return { payload: mem.payload, fresh: true, updatedAt: new Date(mem.updatedAtMs).toISOString() };
  }

  const sb = getServiceSupabase();
  if (sb) {
    const { data, error } = await sb
      .from('player_lab_cache')
      .select('payload, updated_at')
      .eq('cache_key', cacheKey)
      .maybeSingle();

    if (!error && data?.payload) {
      const updatedAtMs = new Date(data.updated_at).getTime();
      const ageMs = now - updatedAtMs;
      memoryCache.set(cacheKey, { payload: data.payload, updatedAtMs });
      return { payload: data.payload, fresh: ageMs < CACHE_TTL_MS, updatedAt: data.updated_at };
    }
  }

  if (mem) {
    return { payload: mem.payload, fresh: false, updatedAt: new Date(mem.updatedAtMs).toISOString() };
  }
  return null;
}

async function writeLeadersCache(cacheKey, payload) {
  const nowIso = new Date().toISOString();
  memoryCache.set(cacheKey, { payload, updatedAtMs: Date.now() });

  const sb = getServiceSupabase();
  if (!sb) return;
  await sb
    .from('player_lab_cache')
    .upsert(
      { cache_key: cacheKey, payload, updated_at: nowIso },
      { onConflict: 'cache_key' }
    );
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const action = String(req.query.action || '').toLowerCase();

  if (!['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  const apiKey = process.env.BIGBALLSDATA_API_KEY;

  if (!apiKey) {
    return res.status(503).json({ error: 'Falta BIGBALLSDATA_API_KEY.' });
  }

  async function bigBalls(url, timeoutMs = 12000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response;
    try {
      response = await fetch(url, {
        headers: {
          Authorization: 'Bearer ' + apiKey,
          Accept: 'application/json'
        },
        signal: controller.signal
      });
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('La consulta NBA tardó demasiado. Intenta actualizar de nuevo.');
      }
      throw error;
    } finally {
      clearTimeout(timer);
    }

    const raw = await response.text();
    let data;

    try {
      data = raw ? JSON.parse(raw) : {};
    } catch {
      throw new Error('Respuesta inválida de Big Balls Data.');
    }

    if (!response.ok) {
      throw new Error(data.error || 'Error de Big Balls Data: ' + response.status);
    }

    return data;
  }

  try {
    // LÍDERES NBA: clasificación automática por stat (pts, reb, ast).
    if (action === 'leaders') {
      if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Usa GET para consultar líderes.' });
      }

      const requested = Number(req.query.limit || 30);
      const limit = Number.isInteger(requested) ? Math.max(1, Math.min(50, requested)) : 30;
      const rawStat = String(req.query.stat || 'pts').toLowerCase();
      const stat = ['pts', 'reb', 'ast'].includes(rawStat) ? rawStat : 'pts';
      const params = new URLSearchParams({ stat, limit: String(limit) });

      const cacheKey = `nba_leaders_${stat}_${limit}`;
      const cached = await readLeadersCache(cacheKey);
      if (cached?.fresh) {
        return res.status(200).json({ ...cached.payload, cached: true, updatedAt: cached.updatedAt });
      }

      let promise = inflightLeaders.get(cacheKey);
      if (!promise) {
        promise = bigBalls(API_BASE + '/nba/leaders?' + params.toString(), LEADERS_TIMEOUT_MS)
          .then(async (freshData) => {
            await writeLeadersCache(cacheKey, freshData);
            return freshData;
          })
          .finally(() => {
            inflightLeaders.delete(cacheKey);
          });
        inflightLeaders.set(cacheKey, promise);
      }

      try {
        const freshData = await promise;
        return res.status(200).json(freshData);
      } catch (err) {
        if (cached?.payload) {
          return res.status(200).json({ ...cached.payload, stale: true, updatedAt: cached.updatedAt });
        }
        const isTimeout = /tardó demasiado/i.test(err.message || '');
        return res.status(isTimeout ? 504 : 502).json({
          error: 'No se pudo completar la operación de PLAYER LAB.',
          detail: err.message || 'Error consultando Big Balls Data.'
        });
      }
    }

    // BUSCAR JUGADORES
    if (action === 'search') {
      if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Usa GET para buscar jugadores.' });
      }

      const name = String(req.query.name || '').trim();

      if (name.length < 2 || name.length > 80) {
        return res.status(400).json({ error: 'Nombre no válido.' });
      }

      const params = new URLSearchParams({
        sport: 'basketball',
        league: 'nba',
        name
      });

      return res.status(200).json(
        await bigBalls(API_BASE + '/players?' + params.toString())
      );
    }

    // PROMEDIOS Y GAME LOG
    if (action === 'averages' || action === 'gamelog') {
      if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Usa GET para esta consulta.' });
      }

      const playerId = String(req.query.playerId || '').trim();

      if (!/^[A-Za-z0-9_-]{8,100}$/.test(playerId)) {
        return res.status(400).json({ error: 'Identificador no válido.' });
      }

      if (action === 'averages') {
        const cacheKey = `nba_player_averages_${playerId}`;
        const cached = await readLeadersCache(cacheKey);
        if (cached?.fresh) {
          return res.status(200).json({ ...cached.payload, cached: true, updatedAt: cached.updatedAt });
        }

        let promise = inflightLeaders.get(cacheKey);
        if (!promise) {
          promise = bigBalls(
            API_BASE + '/nba/players/' +
            encodeURIComponent(playerId) + '/season-averages', LEADERS_TIMEOUT_MS
          ).then(async freshData => {
            await writeLeadersCache(cacheKey, freshData);
            return freshData;
          }).finally(() => inflightLeaders.delete(cacheKey));
          inflightLeaders.set(cacheKey, promise);
        }

        try {
          return res.status(200).json(await promise);
        } catch (err) {
          if (cached?.payload) {
            return res.status(200).json({ ...cached.payload, stale: true, updatedAt: cached.updatedAt });
          }
          const isTimeout = /tardó demasiado/i.test(err.message || '');
          return res.status(isTimeout ? 504 : 502).json({
            error: 'No se pudieron obtener los promedios del jugador.',
            detail: err.message || 'Error consultando Big Balls Data.'
          });
        }
      }

      const season = String(req.query.season || '2026');

      if (!/^\d{4}$/.test(season)) {
        return res.status(400).json({ error: 'Temporada no válida.' });
      }

      return res.status(200).json(
        await bigBalls(
          API_BASE + '/players/' +
          encodeURIComponent(playerId) +
          '/gamelog?season=' + encodeURIComponent(season)
        )
      );
    }

    // SINCRONIZACIÓN PROTEGIDA
    if (action === 'sync') {
      if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ error: 'La sincronización requiere POST.' });
      }

      const syncSecret = process.env.PLAYER_LAB_SYNC_SECRET;
      const suppliedSecret = req.headers['x-player-lab-secret'];

      if (!syncSecret || suppliedSecret !== syncSecret) {
        return res.status(401).json({ error: 'Autorización no válida.' });
      }

      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        return res.status(503).json({ error: 'Falta configuración de Supabase.' });
      }

      const body = req.body || {};
      const playerId = String(body.playerId || '').trim();
      const playerName = String(body.playerName || '').trim();
      const season = Number(body.season || 2026);

      if (!/^[A-Za-z0-9_-]{8,100}$/.test(playerId)) {
        return res.status(400).json({ error: 'Identificador no válido.' });
      }

      if (!playerName || playerName.length > 100) {
        return res.status(400).json({ error: 'Nombre de jugador no válido.' });
      }

      if (!Number.isInteger(season) || season < 2000 || season > 2100) {
        return res.status(400).json({ error: 'Temporada no válida.' });
      }

      const supabase = createClient(supabaseUrl, supabaseKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        }
      });

      const [averagesResponse, logsResponse] = await Promise.all([
        bigBalls(
          API_BASE + '/nba/players/' +
          encodeURIComponent(playerId) + '/season-averages'
        ),
        bigBalls(
          API_BASE + '/players/' +
          encodeURIComponent(playerId) +
          '/gamelog?season=' + season
        )
      ]);

      const seasonAverage = (averagesResponse.data || []).find(
        item => Number(item.season) === season
      );

      if (!seasonAverage) {
        return res.status(404).json({
          error: 'No se encontraron promedios para la temporada solicitada.',
          availableSeasons: (averagesResponse.data || []).map(item => item.season)
        });
      }

      // Obtener únicamente los últimos 19 partidos de temporada regular.
      const logs = (logsResponse.data || [])
        .filter(item => item.date && !item.postseason)
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))
        .slice(0, 19);

      const { error: playerError } = await supabase
        .from('player_lab_players')
        .upsert({
          player_id: playerId,
          player_name: playerName,
          updated_at: new Date().toISOString()
        }, { onConflict: 'player_id' });

      if (playerError) throw playerError;

      // Guardar promedios de temporada.
      const { error: averageError } = await supabase
        .from('player_lab_season_averages')
        .upsert({
          player_id: playerId,
          season,
          games_played: seasonAverage.games_played,
          minutes: seasonAverage.min,
          pts: seasonAverage.pts,
          reb: seasonAverage.reb,
          ast: seasonAverage.ast,
          stl: seasonAverage.stl,
          blk: seasonAverage.blk,
          fg3m: seasonAverage.fg3m,
          turnover: seasonAverage.turnover,
          updated_at: new Date().toISOString()
        }, { onConflict: 'player_id,season' });

      if (averageError) throw averageError;

      // Preparar estadísticas individuales.
      const gameRows = logs.map(game => ({
        player_id: playerId,
        season,
        game_date: game.date,
        opponent: game.opponent || null,
        opponent_abbr: game.abbr || null,
        min_played: game.min_played,
        pts: game.pts,
        reb: game.reb,
        ast: game.ast,
        stl: game.stl,
        blk: game.blk,
        fg3m: game.fg3m,
        turnovers: game.turnovers,
        plus_minus: game.plus_minus,
        postseason: false,
        updated_at: new Date().toISOString()
      }));

      // Guardar los últimos 19 partidos.
      if (gameRows.length) {
        const { error: logsError } = await supabase
          .from('player_lab_game_logs')
          .upsert(gameRows, {
            onConflict: 'player_id,season,game_date'
          });

        if (logsError) throw logsError;

        // LIMPIEZA: eliminar partidos anteriores a los últimos 19.
        // Solo afecta a este jugador y a esta temporada.
        const oldestDate = gameRows[gameRows.length - 1].game_date;

        const { error: cleanupError } = await supabase
          .from('player_lab_game_logs')
          .delete()
          .eq('player_id', playerId)
          .eq('season', season)
          .lt('game_date', oldestDate);

        if (cleanupError) throw cleanupError;
      }

      return res.status(200).json({
        success: true,
        player: playerName,
        season,
        averagesSaved: true,
        gamesReceived: logs.length,
        message: 'Sincronización completada. Se conservaron los últimos 19 partidos.'
      });
    }

    return res.status(400).json({
      error: 'Acción no válida. Usa search, averages, gamelog o sync.'
    });

  } catch (error) {
    console.error('PLAYER LAB:', error.message || error);

    return res.status(500).json({
      error: 'No se pudo completar la operación de PLAYER LAB.',
      detail: error.message || 'Error interno.'
    });
  }
};
