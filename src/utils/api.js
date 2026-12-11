const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export const IS_CROSS_ORIGIN_API = Boolean(RAW_API_BASE);

/**
 * Resolves an API path against VITE_API_BASE_URL when a separate backend
 * host (e.g. Render/Railway) is configured, or uses same-origin `/api/...`
 * for Vite proxy and Vercel Serverless Functions.
 */
export function apiUrl(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return RAW_API_BASE ? `${RAW_API_BASE}${normalized}` : normalized;
}
