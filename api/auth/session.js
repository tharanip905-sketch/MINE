import { getAuthenticatedSession, sendJson } from '../_lib/auth.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, message: 'Method not allowed.' });
  }

  const session = getAuthenticatedSession(req);
  if (!session) {
    return sendJson(res, 200, { authenticated: false });
  }

  return sendJson(res, 200, {
    authenticated: true,
    members: {
      member1: session.member1,
      member2: session.member2,
    },
    photo: '/images/profile-couple.jpg',
  });
}
