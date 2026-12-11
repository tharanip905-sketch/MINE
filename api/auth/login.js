import {
  COOKIE_NAME,
  SESSION_TTL_MS,
  getAuthConfig,
  isHttpsRequest,
  readJsonBody,
  safeCompareCaseInsensitive,
  sendJson,
  signToken,
} from '../_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, message: 'Method not allowed.' });
  }

  const { allowedFirst, allowedSecond, sessionSecret } = getAuthConfig();
  if (!allowedFirst || !allowedSecond || !sessionSecret) {
    return sendJson(res, 503, {
      ok: false,
      message:
        'Server environment variables (ALLOWED_FIRST_NAME, ALLOWED_SECOND_NAME, SESSION_SECRET) are not configured.',
    });
  }

  try {
    const body = await readJsonBody(req);
    const firstName = String(body.firstName || '').trim();
    const secondName = String(body.secondName || '').trim();

    if (!firstName || !secondName) {
      return sendJson(res, 400, {
        ok: false,
        message: 'Oops! Indha little universe namma rendu perukkaga mattum dhaan! 💜',
      });
    }

    const firstMatches = safeCompareCaseInsensitive(firstName, allowedFirst);
    const secondMatches = safeCompareCaseInsensitive(secondName, allowedSecond);

    if (!firstMatches || !secondMatches) {
      return sendJson(res, 401, {
        ok: false,
        message: 'Oops! Indha little universe namma rendu perukkaga mattum dhaan! 💜',
      });
    }

    const token = signToken(
      {
        member1: allowedFirst,
        member2: allowedSecond,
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
        members: {
          member1: allowedFirst,
          member2: allowedSecond,
        },
        photo: '/images/profile-couple.jpg',
      },
      { 'Set-Cookie': cookieStr }
    );
  } catch {
    return sendJson(res, 400, { ok: false, message: 'Invalid login request.' });
  }
}
