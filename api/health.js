import { getAuthConfig, sendJson } from './_lib/auth.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, message: 'Method not allowed' });
  }
  const { allowedFirst, allowedSecond, sessionSecret } = getAuthConfig();
  return sendJson(res, 200, {
    ok: true,
    configured: Boolean(allowedFirst && allowedSecond && sessionSecret),
  });
}
