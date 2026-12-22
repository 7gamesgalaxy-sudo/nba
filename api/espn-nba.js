
// Vercel Serverless Function: ESPN NBA scoreboard proxy.
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const date = typeof req.query.date === 'string' &&
    /^\d{8}$/.test(req.query.date)
    ? req.query.date : '';

  const url = new URL(
    'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard'
  );

  if (date) url.searchParams.set('dates', date);

  try {
    const upstream = await fetch(url.toString(), {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Posesion23/1.0'
      },
      signal: AbortSignal.timeout(12000)
    });

    if (!upstream.ok) {
      return res.status(502).json({
        error: 'ESPN upstream error',
        upstreamStatus: upstream.status
      });
    }

    const data = await upstream.json();
    return res.status(200).json(data);

  } catch (error) {
    console.error('ESPN NBA proxy error:', error);
    return res.status(502).json({
      error: 'Unable to retrieve NBA scoreboard'
    });
  }
};
