// api/p23-config.js
module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'public, max-age=300');
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  const url = String(
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    ''
  ).trim();

  const anonKey = String(
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (!url || !anonKey) {
    return res.status(500).json({ error: 'Falta configurar SUPABASE_URL o SUPABASE_ANON_KEY.' });
  }

  return res.status(200).json({ url, anonKey });
};
