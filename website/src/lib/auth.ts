import { query } from '@/db';
import { verifyApiKey, validateApiKeyFormat } from './api-key';

type ApiKeyRow = { id: number; key_hash: string; label: string };

export async function findActiveKey(key: string): Promise<ApiKeyRow | null> {
  if (!validateApiKeyFormat(key)) return null;
  // Filter by prefix so scrypt verification only runs against matching rows.
  const rows = await query<ApiKeyRow>(
    'SELECT id, key_hash, label FROM api_keys WHERE revoked = false AND key_prefix = $1',
    [key.split('_')[0]]
  );
  return rows.find(row => verifyApiKey(key, row.key_hash)) ?? null;
}

export async function requireAdmin(req: Request): Promise<Response | null> {
  const key = req.headers.get('X-Api-Key');
  if (key && await findActiveKey(key)) return null;
  return Response.json({ error: 'unauthorized' }, { status: 401 });
}
