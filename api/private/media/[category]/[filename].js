import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAuthenticatedSession, sendJson } from '../../../_lib/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function resolvePrivateMediaRoot() {
  const cwdPath = path.join(process.cwd(), 'server', 'private_media');
  if (fs.existsSync(cwdPath)) return cwdPath;
  return path.resolve(__dirname, '../../../../server/private_media');
}

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, message: 'Method not allowed.' });
  }

  const session = getAuthenticatedSession(req);
  if (!session) {
    return sendJson(res, 401, { ok: false, message: 'Authentication required.' });
  }

  const pathParts = new URL(req.url || '/', 'http://localhost').pathname
    .replace('/api/private/media/', '')
    .split('/')
    .filter(Boolean);
  const category = String(req.query?.category || pathParts[0] || '').trim();
  const filename = String(req.query?.filename || pathParts[1] || '').trim();

  if (!['memories', 'surprises'].includes(category)) {
    return sendJson(res, 403, { ok: false, message: 'Forbidden media category.' });
  }

  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
    return sendJson(res, 400, { ok: false, message: 'Invalid filename.' });
  }

  const mediaRoot = resolvePrivateMediaRoot();
  const filePath = path.join(mediaRoot, category, filename);
  if (!filePath.startsWith(mediaRoot) || !fs.existsSync(filePath)) {
    return sendJson(res, 404, { ok: false, message: 'Media file not found.' });
  }

  const ext = path.extname(filename).toLowerCase();
  const mimeMap = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
  };

  res.statusCode = 200;
  res.setHeader('Content-Type', mimeMap[ext] || 'application/octet-stream');
  res.setHeader('Cache-Control', 'private, no-store');
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) {
      sendJson(res, 500, { ok: false, message: 'Failed to read media file.' });
    } else {
      res.end();
    }
  });
  stream.pipe(res);
}
