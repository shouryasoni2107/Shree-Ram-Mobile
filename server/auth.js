import { verifyRequestOrigin } from '@netlify/identity';

const identityEndpoint = 'https://shreerammobileshop.netlify.app/.netlify/identity';
const identityRequest = (path, options) => fetch(`${identityEndpoint}/${path}`, {
  ...options,
  redirect: 'error',
  signal: AbortSignal.timeout(5000),
});

export function isAdminRequestOrigin(req) {
  const origin = req.get('Origin');
  if (!origin) return false;
  try {
    verifyRequestOrigin(new Request(`https://${req.get('Host')}${req.originalUrl}`, { method: req.method, headers: { origin } }));
    return true;
  } catch {
    return false;
  }
}

async function fetchIdentityUser(token) {
  const response = await identityRequest('user', { headers: { Authorization: `Bearer ${token}` } });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error('Identity unavailable.');
  return response.json();
}

function isConfirmedAdmin(user) {
  return Boolean(user?.confirmed_at && Array.isArray(user.app_metadata?.roles) && user.app_metadata.roles.includes('admin'));
}

export async function signInWithUsername(account, password, res) {
  const response = await identityRequest('token', {
    method: 'POST',
    body: new URLSearchParams({ grant_type: 'password', username: account.email, password }),
  });
  if ([400, 401, 403].includes(response.status)) return false;
  if (response.status === 429) return res.status(429).json({ error: 'Too many sign-in attempts. Try again later.' });
  if (!response.ok) throw new Error('Identity unavailable.');

  const { access_token: accessToken, refresh_token: refreshToken } = await response.json();
  if (!accessToken || !refreshToken) throw new Error('Identity session unavailable.');
  const user = await fetchIdentityUser(accessToken);
  if (!isConfirmedAdmin(user) || user.id !== account.identity_id) return false;

  const options = { secure: true, sameSite: 'lax', path: '/' };
  res.cookie('nf_jwt', accessToken, options);
  res.cookie('nf_refresh', refreshToken, options);
  return res.json({ ok: true });
}

export async function requireAdmin(req, res, next) {
  res.set('Cache-Control', 'no-store');
  const token = req.headers.cookie?.match(/(?:^|;\s*)nf_jwt=([\w.-]+)/)?.[1];
  if (!token) return res.status(401).json({ error: 'Sign in to continue.' });

  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !isAdminRequestOrigin(req)) {
    return res.status(403).json({ error: 'This request did not come from the admin panel.' });
  }

  try {
    const user = await fetchIdentityUser(token);
    if (!user) {
      return res.status(401).json({ error: 'Your session expired. Sign in again.' });
    }
    if (!isConfirmedAdmin(user)) {
      return res.status(403).json({ error: 'This account does not have admin access.' });
    }
    req.adminUser = { id: user.id, email: user.email, display_name: user.user_metadata?.full_name || user.email };
    return next();
  } catch {
    return res.status(503).json({ error: 'Sign-in is temporarily unavailable. Try again shortly.' });
  }
}
