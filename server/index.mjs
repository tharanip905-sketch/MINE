import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  COOKIE_NAME,
  SESSION_TTL_MS,
  parseCookies,
  readJsonBody,
  safeCompareCaseInsensitive,
  signToken,
  verifyPasswordHash,
  verifyToken,
} from '../api/_lib/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PRIVATE_MEDIA_DIR = path.join(__dirname, 'private_media');

function loadEnvFile() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || '0.0.0.0';
const ALLOWED_FIRST = (process.env.ALLOWED_FIRST_NAME || '').trim();
const ALLOWED_SECOND = (process.env.ALLOWED_SECOND_NAME || '').trim();
const MEMBER1_PASSWORD_HASH = (process.env.MEMBER1_PASSWORD_HASH || '').trim();
const MEMBER2_PASSWORD_HASH = (process.env.MEMBER2_PASSWORD_HASH || '').trim();
const FRONTEND_ORIGINS = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const SESSION_SECRET =
  (process.env.SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');

const INVALID_CREDS_MSG =
  'Oops! Name alladhu password thappa irukku… Indha little universe namma rendu perukkaga mattum dhaan! 💜';

function getMissingLocalVars() {
  const missing = [];
  if (!ALLOWED_FIRST) missing.push('ALLOWED_FIRST_NAME');
  if (!ALLOWED_SECOND) missing.push('ALLOWED_SECOND_NAME');
  if (!MEMBER1_PASSWORD_HASH) missing.push('MEMBER1_PASSWORD_HASH');
  if (!MEMBER2_PASSWORD_HASH) missing.push('MEMBER2_PASSWORD_HASH');
  return missing;
}

function getCorsHeaders(req) {
  const origin = req.headers.origin;
  if (!origin) return {};
  const isAllowed =
    FRONTEND_ORIGINS.includes(origin) ||
    origin.endsWith('.vercel.app') ||
    origin.startsWith('http://localhost:') ||
    origin.startsWith('http://127.0.0.1:');
  if (!isAllowed) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

function isHttpsOrCrossSite(req) {
  return (
    req.headers['x-forwarded-proto'] === 'https' ||
    Boolean(process.env.RENDER) ||
    Boolean(process.env.RAILWAY_ENVIRONMENT)
  );
}

function buildCookieHeader(req, tokenValue, maxAgeSeconds) {
  const crossOrHttps = isHttpsOrCrossSite(req);
  const sameSite = crossOrHttps ? 'SameSite=None; Secure' : 'SameSite=Lax';
  return `${COOKIE_NAME}=${encodeURIComponent(
    tokenValue
  )}; HttpOnly; Path=/; ${sameSite}; Max-Age=${maxAgeSeconds}`;
}

function sendJson(req, res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...getCorsHeaders(req),
    ...extraHeaders,
  });
  res.end(body);
}

function getAuthenticatedSession(req) {
  const cookies = parseCookies(req);
  return verifyToken(cookies[COOKIE_NAME], SESSION_SECRET);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { ...getCorsHeaders(req) });
    res.end();
    return;
  }

  const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = urlObj.pathname;

  if (req.method === 'GET' && pathname === '/api/health') {
    const missing = getMissingLocalVars();
    return sendJson(req, res, 200, {
      ok: true,
      configured: missing.length === 0,
      missing,
    });
  }

  if (req.method === 'GET' && pathname === '/api/auth/session') {
    const missing = getMissingLocalVars();
    const configured = missing.length === 0;
    const session = getAuthenticatedSession(req);
    if (!session) {
      return sendJson(req, res, 200, {
        authenticated: false,
        configured,
        missing,
      });
    }
    return sendJson(req, res, 200, {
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

  if (req.method === 'POST' && pathname === '/api/auth/login') {
    const missing = getMissingLocalVars();
    if (missing.length > 0) {
      return sendJson(req, res, 503, {
        ok: false,
        missing,
        message: `Server authentication setup incomplete. Missing: ${missing.join(', ')}.`,
      });
    }

    try {
      const body = await readJsonBody(req);
      const firstName = String(body.firstName || '').trim();
      const secondName = String(body.secondName || '').trim();
      const firstPassword = String(body.firstPassword || '');
      const secondPassword = String(body.secondPassword || '');

      if (!firstName || !secondName || !firstPassword || !secondPassword) {
        return sendJson(req, res, 400, {
          ok: false,
          message: INVALID_CREDS_MSG,
        });
      }

      const firstMatches = safeCompareCaseInsensitive(firstName, ALLOWED_FIRST);
      const secondMatches = safeCompareCaseInsensitive(secondName, ALLOWED_SECOND);
      const pass1Matches = verifyPasswordHash(firstPassword, MEMBER1_PASSWORD_HASH);
      const pass2Matches = verifyPasswordHash(secondPassword, MEMBER2_PASSWORD_HASH);

      if (!firstMatches || !secondMatches || !pass1Matches || !pass2Matches) {
        return sendJson(req, res, 401, {
          ok: false,
          message: INVALID_CREDS_MSG,
        });
      }

      const token = signToken(
        {
          member1: ALLOWED_FIRST,
          member2: ALLOWED_SECOND,
          exp: Date.now() + SESSION_TTL_MS,
        },
        SESSION_SECRET
      );

      const cookieStr = buildCookieHeader(req, token, Math.floor(SESSION_TTL_MS / 1000));

      return sendJson(
        req,
        res,
        200,
        {
          ok: true,
          members: {
            member1: ALLOWED_FIRST,
            member2: ALLOWED_SECOND,
          },
          photo: '/images/profile-couple.jpg',
        },
        { 'Set-Cookie': cookieStr }
      );
    } catch {
      return sendJson(req, res, 400, { ok: false, message: 'Invalid login request.' });
    }
  }

  if (req.method === 'POST' && pathname === '/api/auth/logout') {
    const clearCookie = buildCookieHeader(req, '', 0);
    return sendJson(req, res, 200, { ok: true }, { 'Set-Cookie': clearCookie });
  }

  if (req.method === 'GET' && pathname.startsWith('/api/private/media/')) {
    const session = getAuthenticatedSession(req);
    if (!session) {
      return sendJson(req, res, 401, { ok: false, message: 'Authentication required.' });
    }

    const rel = pathname.replace('/api/private/media/', '');
    const parts = rel.split('/').filter(Boolean);
    if (parts.length !== 2) {
      return sendJson(req, res, 404, { ok: false, message: 'Media not found.' });
    }

    const [category, filename] = parts;
    if (!['memories', 'surprises'].includes(category)) {
      return sendJson(req, res, 403, { ok: false, message: 'Forbidden media category.' });
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
      return sendJson(req, res, 400, { ok: false, message: 'Invalid filename.' });
    }

    const filePath = path.join(PRIVATE_MEDIA_DIR, category, filename);
    if (!filePath.startsWith(PRIVATE_MEDIA_DIR) || !fs.existsSync(filePath)) {
      return sendJson(req, res, 404, { ok: false, message: 'Media file not found.' });
    }

    const ext = path.extname(filename).toLowerCase();
    const mimeMap = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
    };

    res.writeHead(200, {
      'Content-Type': mimeMap[ext] || 'application/octet-stream',
      'Cache-Control': 'private, no-store',
      ...getCorsHeaders(req),
    });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  if (pathname.startsWith('/api/private/')) {
    const session = getAuthenticatedSession(req);
    if (!session) {
      return sendJson(req, res, 401, { ok: false, message: 'Authentication required.' });
    }
    return sendJson(req, res, 404, { ok: false, message: 'Private endpoint not found.' });
  }

  sendJson(res, 404, { ok: false, message: 'Not found.' });
});

server.listen(PORT, HOST, () => {
  console.log(`[Auth Server] Listening on http://${HOST}:${PORT}`);
});
