import { COOKIE_NAME, isHttpsRequest, sendJson } from '../_lib/auth.js';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, message: 'Method not allowed.' });
  }

  const secureFlag = isHttpsRequest(req) ? '; Secure' : '';
  const clearCookie = `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secureFlag}`;
  return sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearCookie });
}
