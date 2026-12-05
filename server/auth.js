import { verifyRequestOrigin } from '@netlify/identity';

const identityEndpoint = 'https://shreerammobileshop.netlify.app/.netlify/identity/user';

export async function requireAdmin(req, res, next) {
  res.set('Cache-Control', 'no-store');
  const token = req.headers.cookie?.match(/(?:^|;\s*)nf_jwt=([\w.-]+)/)?.[1];
  if (!token) return res.status(401).json({ error: 'Sign in to continue.' });

  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origin = req.get('Origin');
    try {
      if (!origin) throw new Error('Origin required.');
      verifyRequestOrigin(new Request(`https://${req.get('Host')}${req.originalUrl}`, { method: req.method, headers: { origin } }));
    } catch {
      return res.status(403).json({ error: 'This request did not come from the admin panel.' });
    }
  }

  try {
    const response = await fetch(identityEndpoint, {
      headers: { Authorization: `Bearer ${token}` },
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 401 || response.status === 403) {
      return res.status(401).json({ error: 'Your session expired. Sign in again.' });
    }
    if (!response.ok) throw new Error('Identity unavailable.');
    const user = await response.json();
    if (!user.confirmed_at || !Array.isArray(user.app_metadata?.roles) || !user.app_metadata.roles.includes('admin')) {
      return res.status(403).json({ error: 'This account does not have admin access.' });
    }
    req.adminUser = { id: user.id, email: user.email, display_name: user.user_metadata?.full_name || user.email };
    return next();
  } catch {
    return res.status(503).json({ error: 'Sign-in is temporarily unavailable. Try again shortly.' });
  }
}
