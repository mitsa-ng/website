import { createHash } from 'crypto'

// Signature mode has no signer yet, so it stores no fingerprint.
export function contentFingerprint(content: string, settings: Record<string, unknown>): string | null {
  if (!settings.fingerprint_enabled || settings.fingerprint_method === 'signature') return null
  return createHash('sha256').update(content || '').digest('hex')
}
