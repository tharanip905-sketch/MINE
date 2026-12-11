import {
  COOKIE_NAME,
  SESSION_TTL_MS,
  getAuthConfig,
  getMissingEnvVars,
  isHttpsRequest,
  readJsonBody,
  safeCompareCaseInsensitive,
  sendJson,
  signToken,
  verifyPasswordHash,
} from '../_lib/auth.js';

const INVALID_CREDS_MSG =
  'Oops! Name alladhu password thappa irukku… Indha little universe namma rendu perukkaga mattum dhaan! 💜';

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

  const {
    allowedFirst,
    allowedSecond,
    member1PasswordHash,
    member2PasswordHash,
    sessionSecret,
  } = getAuthConfig();

  try {
    const body = await readJsonBody(req);
    const firstName = String(body.firstName || '').trim();
    const secondName = String(body.secondName || '').trim();
    const firstPassword = String(body.firstPassword || '');
    const secondPassword = String(body.secondPassword || '');

    if (!firstName || !secondName || !firstPassword || !secondPassword) {
      return sendJson(res, 400, {
        ok: false,
        message: INVALID_CREDS_MSG,
      });
    }

    const firstMatches = safeCompareCaseInsensitive(firstName, allowedFirst);
    const secondMatches = safeCompareCaseInsensitive(secondName, allowedSecond);
    const pass1Matches = verifyPasswordHash(firstPassword, member1PasswordHash);
    const pass2Matches = verifyPasswordHash(secondPassword, member2PasswordHash);

    if (!firstMatches || !secondMatches || !pass1Matches || !pass2Matches) {
      return sendJson(res, 401, {
        ok: false,
        message: INVALID_CREDS_MSG,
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
