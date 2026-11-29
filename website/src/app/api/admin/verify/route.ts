import { query } from '@/db';
import { findActiveKey } from '@/lib/auth';

export async function POST(req: Request) {
  const { key } = await req.json();
  const row = typeof key === 'string' ? await findActiveKey(key) : null;
  if (!row) return Response.json({ valid: false }, { status: 401 });

  await query('UPDATE api_keys SET last_used_at = NOW() WHERE id = $1', [row.id]);
  return Response.json({ valid: true, label: row.label });
}
