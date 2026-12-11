import {
  COOKIE_NAME,
  SESSION_TTL_MS,
  getAuthConfig,
  getMissingEnvVars,
  isHttpsRequest,
  readJsonBody,
  sendJson,
  signToken,
  verifyPasswordHash,
} from '../_lib/auth.js';

const WRONG_PASSWORD_MSG = 'Wrong password da! Namma secret nyabagam illaya? 🥺💗';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, message: 'Method not allowed.' });
  }

  const missing = getMissingEnvVars();
  if (missing.length > 0) {
    return sendJson(res, 503, {
      ok: false,
      missing,
      message: `Server environment variables are not configured: ${missing.join(', ')}.`,
    });
  }

  const { member1, member2, universePasswordHash, sessionSecret } = getAuthConfig();

  try {
    const body = await readJsonBody(req);
    const password = typeof body.password === 'string' ? body.password : '';

    if (!password) {
      return sendJson(res, 400, {
        ok: false,
        message: WRONG_PASSWORD_MSG,
      });
    }

    // Strict case-sensitive salted scrypt check
    const matches = verifyPasswordHash(password, universePasswordHash);
    if (!matches) {
      return sendJson(res, 401, {
        ok: false,
        message: WRONG_PASSWORD_MSG,
      });
    }

    const token = signToken(
      {
        member1,
        member2,
        exp: Date.now() + SESSION_TTL_MS,
      },
      sessionSecret
    );

    const secureFlag = isHttpsRequest(req) ? '; Secure' : '';
    const cookieStr = `${COOKIE_NAME}=${encodeURIComponent(
      token
    )}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}${secureFlag}`;

    return sendJson(
      res,
      200,
      {
        ok: true,
        members: { member1, member2 },
        photo: '/images/profile-couple.jpg',
      },
      { 'Set-Cookie': cookieStr }
    );
  } catch {
    return sendJson(res, 400, { ok: false, message: 'Invalid login request.' });
  }
}
