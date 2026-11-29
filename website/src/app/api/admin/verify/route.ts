import { query } from '@/db';
import { verifyApiKey, validateApiKeyFormat } from '@/lib/api-key';

export async function OPTIONS() {
  return Response.json({}, { status: 204 });
}

export async function POST(req: Request) {
  try {
    const { key } = await req.json();
    if (!key || !validateApiKeyFormat(key)) {
      return Response.json({ valid: false }, { status: 401 });
    }

    // Filter by prefix so scrypt verification only runs against matching rows.
    const prefix = key.split('_')[0];
    const result = await query<{
      id: number;
      key_hash: string;
      label: string;
    }>(
      'SELECT id, key_hash, label FROM api_keys WHERE revoked = false AND key_prefix = $1',
      [prefix]
    );

    for (const row of result) {
      if (verifyApiKey(key, row.key_hash)) {
        await query(
          'UPDATE api_keys SET last_used_at = NOW() WHERE id = $1',
          [row.id]
        );
        return Response.json({ valid: true, label: row.label });
      }
    }

    return Response.json({ valid: false }, { status: 401 });
  } catch (e) {
    console.error('Verify error:', e);
    return Response.json({ error: String(e) }, { status: 500 });
  }
}