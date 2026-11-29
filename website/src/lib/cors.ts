// ALLOWED_ORIGINS is a comma-separated allowlist; unset means `*` for local dev.
// CORS only binds browsers, so auth stays with requireAdmin's X-Api-Key check.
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
