import { getAuthConfig, getAuthenticatedSession, sendJson } from '../_lib/auth.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, message: 'Method not allowed.' });
  }

  const { allowedFirst, allowedSecond, sessionSecret } = getAuthConfig();
  const configured = Boolean(allowedFirst && allowedSecond && sessionSecret);

  const session = getAuthenticatedSession(req);
  if (!session) {
    return sendJson(res, 200, { authenticated: false, configured });
  }

  return sendJson(res, 200, {
    authenticated: true,
    configured,
    members: {
      member1: session.member1,
      member2: session.member2,
    },
    photo: '/images/profile-couple.jpg',
  });
}
