import { getMissingEnvVars, sendJson } from './_lib/auth.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, message: 'Method not allowed' });
  }
  const missing = getMissingEnvVars();
  return sendJson(res, 200, {
    ok: true,
    configured: missing.length === 0,
    missing,
  });
}
