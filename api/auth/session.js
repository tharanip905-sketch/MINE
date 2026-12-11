import { getMissingEnvVars, getAuthenticatedSession, sendJson } from '../_lib/auth.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, message: 'Method not allowed.' });
  }

  const missing = getMissingEnvVars();
  const configured = missing.length === 0;

  const session = getAuthenticatedSession(req);
  if (!session) {
    return sendJson(res, 200, { authenticated: false, configured, missing });
  }

  return sendJson(res, 200, {
    authenticated: true,
    configured,
    missing,
    members: {
      member1: session.member1,
      member2: session.member2,
    },
    photo: '/images/profile-couple.jpg',
  });
}
