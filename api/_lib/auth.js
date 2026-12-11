import crypto from 'node:crypto';

export const COOKIE_NAME = 'olu_session';
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function getAuthConfig() {
  return {
    allowedFirst: (process.env.ALLOWED_FIRST_NAME || '').trim(),
    allowedSecond: (process.env.ALLOWED_SECOND_NAME || '').trim(),
    member1PasswordHash: (process.env.MEMBER1_PASSWORD_HASH || '').trim(),
    member2PasswordHash: (process.env.MEMBER2_PASSWORD_HASH || '').trim(),
    sessionSecret: (process.env.SESSION_SECRET || '').trim(),
  };
}

export function getMissingEnvVars() {
  const {
    allowedFirst,
    allowedSecond,
    member1PasswordHash,
    member2PasswordHash,
    sessionSecret,
  } = getAuthConfig();
  const missing = [];
  if (!allowedFirst) missing.push('ALLOWED_FIRST_NAME');
  if (!allowedSecond) missing.push('ALLOWED_SECOND_NAME');
  if (!member1PasswordHash) missing.push('MEMBER1_PASSWORD_HASH');
  if (!member2PasswordHash) missing.push('MEMBER2_PASSWORD_HASH');
  if (!sessionSecret) missing.push('SESSION_SECRET');
  return missing;
}

/**
 * Verifies a plaintext password against a stored salted scrypt hash
 * formatted as `scrypt$<saltHex>$<derivedKeyHex>`.
 */
export function verifyPasswordHash(plainPassword, storedHash) {
  if (!plainPassword || !storedHash || typeof storedHash !== 'string') return false;
  const parts = storedHash.trim().split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, saltHex, keyHex] = parts;
  if (!saltHex || !keyHex) return false;

  try {
    const expectedKey = Buffer.from(keyHex, 'hex');
    if (expectedKey.length === 0) return false;
    const derivedKey = crypto.scryptSync(String(plainPassword), saltHex, expectedKey.length);
    if (derivedKey.length !== expectedKey.length) return false;
    return crypto.timingSafeEqual(derivedKey, expectedKey);
  } catch {
    return false;
  }
}

export function hashPassword(plainPassword) {
  const saltHex = crypto.randomBytes(16).toString('hex');
  const derivedHex = crypto.scryptSync(String(plainPassword), saltHex, 64).toString('hex');
  return `scrypt$${saltHex}$${derivedHex}`;
}

export function isHttpsRequest(req) {
  return (
    req.headers['x-forwarded-proto'] === 'https' ||
    Boolean(process.env.VERCEL)
  );
}

export function sendJson(res, status, payload, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [key, value] of Object.entries(extraHeaders)) {
    res.setHeader(key, value);
  }
  res.end(JSON.stringify(payload));
}

export function parseCookies(req) {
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

export function signToken(payloadObj, secret) {
  const data = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifyToken(token, secret) {
  if (!token || !secret || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(data).digest('base64url');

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

export function getAuthenticatedSession(req) {
  const { sessionSecret } = getAuthConfig();
  if (!sessionSecret) return null;
  const cookies = parseCookies(req);
  return verifyToken(cookies[COOKIE_NAME], sessionSecret);
}

export function safeCompareCaseInsensitive(input, expected) {
  if (!expected) return false;
  const a = Buffer.from(String(input || '').trim().toLowerCase(), 'utf8');
  const b = Buffer.from(expected.trim().toLowerCase(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return req.body ? JSON.parse(req.body) : {};

  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 16 * 1024) reject(new Error('Request too large'));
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
