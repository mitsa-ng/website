/**
 * Comma-separated allowlist of origins permitted to make cross-origin
 * requests (e.g. a separately-hosted admin web UI).
 *
 * - When set: a request's Origin is reflected back in Access-Control-Allow-Origin
 *   only if it appears in this list.
 * - When unset: falls back to `*` so local development keeps working; production
 *   deployments should set this.
 *
 * Requests that carry no Origin header (the Electron admin app's main-process
 * fetch, server-to-server calls, curl) are not subject to CORS at all — CORS is
 * a browser-only mechanism — so they are unaffected. The real auth gate remains
 * the per-route requireAdmin() check on X-Api-Key.
 */
function getAllowedOrigins(): string[] {
  const raw = process.env.ALLOWED_ORIGINS;
  if (!raw) return [];
  return raw.split(',').map(s => s.trim()).filter(Boolean);
}

/**
 * Resolve the Access-Control-Allow-Origin value for a given request origin.
 * Returns the origin string if allowlisted, `*` if no allowlist is configured
 * (permissive fallback), or null if the origin is not allowed (browser will
 * block the response).
 */
export function resolveAllowedOrigin(origin: string | null): string | null {
  const allowed = getAllowedOrigins();
  if (allowed.length === 0) return '*';
  if (origin && allowed.includes(origin)) return origin;
  return null;
}
