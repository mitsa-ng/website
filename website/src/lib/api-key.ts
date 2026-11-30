import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

const PREFIX = 'pw';

// maxmem must exceed 128 * N * r bytes (32 MiB here).
const SCRYPT_KEYLEN = 64;
const SCRYPT_PARAMS = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

// Catches typos in a pasted key; not a security feature.
// Every issued key embeds it, so changing it invalidates them.
function customChecksum(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = (h * 0x01000193) >>> 0;
    h = ((h << 5) | (h >>> 27)) ^ 0x5a5a5a5a;
  }
  return h.toString(36).padStart(5, '0').slice(-5);
}

/**
 * Hash a raw API key with scrypt + per-key random salt.
 * Stored format: `scrypt$<params>$<saltHex>$<hashHex>` so the algorithm
 * and parameters travel with the hash for forward-compatible upgrades.
 */
export function hashApiKey(raw: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(raw, salt, SCRYPT_KEYLEN, SCRYPT_PARAMS);
  const { N, r, p } = SCRYPT_PARAMS;
  return `scrypt$${N}$${r}$${p}$${salt.toString('hex')}$${hash.toString('hex')}`;
}

// Only the scrypt$ format verifies, in constant time. Keys stored with the
// legacy hash fail and must be regenerated.
export function verifyApiKeyHash(raw: string, stored: string): boolean {
  // A corrupt stored hash returns false instead of a 500.
  try {
    if (typeof stored !== 'string') return false;
    const parts = stored.split('$');
    if (parts.length !== 6 || parts[0] !== 'scrypt') return false;

    const N = Number(parts[1]);
    const r = Number(parts[2]);
    const p = Number(parts[3]);
    const salt = Buffer.from(parts[4], 'hex');
    const expectedHash = Buffer.from(parts[5], 'hex');
    if (!Number.isInteger(N) || !Number.isInteger(r) || !Number.isInteger(p)) return false;
    if (N <= 0 || r <= 0 || p <= 0) return false;
    if (salt.length === 0 || expectedHash.length === 0) return false;

    // maxmem must cover 128 * N * r; use a generous bound so legacy/changed
    // params in stored hashes still verify.
    const computed = scryptSync(raw, salt, expectedHash.length, { N, r, p, maxmem: Math.max(64 * 1024 * 1024, 128 * N * r * 2) });
    return computed.length === expectedHash.length && timingSafeEqual(computed, expectedHash);
  } catch {
    return false;
  }
}

export function generateApiKey(label: string) {
  const randomId = randomBytes(16).toString('hex');
  const checksum = customChecksum(randomId);
  const raw = `${PREFIX}_${randomId}_${checksum}`;
  const hash = hashApiKey(raw);
  return { raw, hash, prefix: PREFIX };
}

// Expects a key that already passed validateApiKeyFormat.
export function verifyApiKey(rawKey: string, storedHash: string): boolean {
  const parts = rawKey.split('_');
  if (customChecksum(parts[1]) !== parts[2]) return false;
  return verifyApiKeyHash(rawKey, storedHash);
}

export function validateApiKeyFormat(key: string): boolean {
  const parts = key.split('_');
  if (parts.length !== 3) return false;
  if (parts[0] !== PREFIX) return false;
  if (parts[1].length !== 32) return false;
  if (parts[2].length !== 5) return false;
  return true;
}
