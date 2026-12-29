// api/history.js — Serverless endpoint para historial NBA Posesión 23
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const apiKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !apiKey) {
    return res.status(500).json({ error: 'Configuración de Supabase incompleta en el servidor' });
  }

  const limitRaw = Number(req.query?.limit);
  const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(200, Math.floor(limitRaw))) : 100;

  const endpoint = new URL('/rest/v1/nba_p23_predictions', supabaseUrl);
  endpoint.searchParams.set('select', '*');
  endpoint.searchParams.set('actual_home', 'not.is.null');
  endpoint.searchParams.set('actual_away', 'not.is.null');
  endpoint.searchParams.set('order', 'game_date.desc');
  endpoint.searchParams.set('limit', String(limit));

  try {
    const response = await fetch(endpoint.toString(), {
      method: 'GET',
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json'
      }
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      return res.status(response.status).json({
        error: (data && (data.message || data.error)) || `Supabase HTTP ${response.status}`
      });
    }

    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return res.status(200).json({ rows: Array.isArray(data) ? data : [] });
  } catch (err) {
    return res.status(502).json({ error: err?.message || 'Error al consultar historial' });
  }
}
