import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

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
const FRONTEND_ORIGINS = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

// Ephemeral runtime secret fallback if SESSION_SECRET is unset in local single-process mode
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const COOKIE_NAME = 'olu_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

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

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function signToken(payloadObj) {
  const data = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(data)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function getAuthenticatedSession(req) {
  const cookies = parseCookies(req);
  return verifyToken(cookies[COOKIE_NAME]);
}

function safeCompareCaseInsensitive(input, expected) {
  if (!expected) return false;
  const a = Buffer.from(String(input || '').trim().toLowerCase(), 'utf8');
  const b = Buffer.from(expected.trim().toLowerCase(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 16 * 1024) {
        reject(new Error('Request too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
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
    return sendJson(req, res, 200, {
      ok: true,
      configured: Boolean(ALLOWED_FIRST && ALLOWED_SECOND),
    });
  }

  if (req.method === 'GET' && pathname === '/api/auth/session') {
    const isConfigured = Boolean(ALLOWED_FIRST && ALLOWED_SECOND);
    const session = getAuthenticatedSession(req);
    if (!session) {
      return sendJson(req, res, 200, {
        authenticated: false,
        configured: isConfigured,
      });
    }
    return sendJson(req, res, 200, {
      authenticated: true,
      configured: isConfigured,
      members: {
        member1: session.member1,
        member2: session.member2,
      },
      photo: '/images/profile-couple.jpg',
    });
  }

  if (req.method === 'POST' && pathname === '/api/auth/login') {
    if (!ALLOWED_FIRST || !ALLOWED_SECOND) {
      return sendJson(req, res, 503, {
        ok: false,
        misconfigured: true,
        message: 'Server authentication environment variables are not configured.',
      });
    }

    try {
      const body = await readJsonBody(req);
      const firstName = String(body.firstName || '').trim();
      const secondName = String(body.secondName || '').trim();

      if (!firstName || !secondName) {
        return sendJson(req, res, 400, {
          ok: false,
          message: 'Oops! Indha little universe namma rendu perukkaga mattum dhaan! 💜',
        });
      }

      const firstMatches = safeCompareCaseInsensitive(firstName, ALLOWED_FIRST);
      const secondMatches = safeCompareCaseInsensitive(secondName, ALLOWED_SECOND);

      if (!firstMatches || !secondMatches) {
        return sendJson(req, res, 401, {
          ok: false,
          message: 'Oops! Indha little universe namma rendu perukkaga mattum dhaan! 💜',
        });
      }

      const token = signToken({
        member1: ALLOWED_FIRST,
        member2: ALLOWED_SECOND,
        exp: Date.now() + SESSION_TTL_MS,
      });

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

  sendJson(req, res, 404, { ok: false, message: 'Not found.' });
});

server.listen(PORT, HOST, () => {
  console.log(`[Auth Server] Listening on http://${HOST}:${PORT}`);
});
