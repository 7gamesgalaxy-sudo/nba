
// Vercel Serverless Function — proxy seguro para TheRundown NBA.
// Requiere THERUNDOWN_API_KEY configurada en Vercel.

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  const apiKey = process.env.THERUNDOWN_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'Falta configurar THERUNDOWN_API_KEY en Vercel.'
    });
  }

  const requestedDate = typeof req.query.date === 'string'
    ? req.query.date
    : new Date().toISOString().slice(0, 10);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) {
    return res.status(400).json({
      error: 'Fecha inválida. Usa YYYY-MM-DD.'
    });
  }

  const endpoint = new URL(
    `https://therundown.io/api/v2/sports/4/events/${requestedDate}`
  );

  endpoint.search = new URLSearchParams({
    market_ids: '1,2,3',
    affiliate_ids: '19,22,23',
    main_line: 'true',
    hide_closed: 'true'
  }).toString();

  try {
    const upstream = await fetch(endpoint.toString(), {
      method: 'GET',
      headers: {
        'X-TheRundown-Key': apiKey,
        'Accept': 'application/json'
      },
      signal: AbortSignal.timeout(20000)
    });

    const raw = await upstream.text();
    let data;

    try {
      data = raw ? JSON.parse(raw) : {};
    } catch {
      data = { upstream_message: raw.slice(0, 1000) };
    }

    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.setHeader('X-Provider', 'TheRundown');
    res.setHeader(
      'X-Provider-Datapoints',
      upstream.headers.get('X-Datapoints') || 'not-reported'
    );
    res.setHeader(
      'X-Provider-Delay-Seconds',
      upstream.headers.get('X-Data-Delay-Seconds') || 'not-reported'
    );

    if (!upstream.ok) {
      const status = upstream.status === 401 ? 502 : upstream.status;

      return res.status(status).json({
        error: upstream.status === 401
          ? 'TheRundown rechazó la clave. Revisa THERUNDOWN_API_KEY en Vercel.'
          : upstream.status === 429
            ? 'Se alcanzó el límite de consultas. Espera antes de volver a intentar.'
            : `TheRundown respondió HTTP ${upstream.status}.`,
        provider_status: upstream.status,
        details: data
      });
    }

    return res.status(200).json({
      provider: 'TheRundown',
      sport: 'NBA',
      date: requestedDate,
      delay_seconds: upstream.headers.get('X-Data-Delay-Seconds'),
      datapoints: upstream.headers.get('X-Datapoints'),
      events_count: Array.isArray(data.events) ? data.events.length : 0,
      events: Array.isArray(data.events) ? data.events : [],
      meta: data.meta || null
    });

  } catch (error) {
    return res.status(504).json({
      error: 'No se pudo conectar con TheRundown.',
      details: String(error?.message || error)
    });
  }
}
