import { query } from '@/db';
import { requireAdmin } from '@/lib/auth';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await params;
  const result = await query<any>('SELECT * FROM contacts WHERE id = $1', [Number(id)]);
  if (result.length === 0) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json({ data: result[0] });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const authError = await requireAdmin(req);
  if (authError) return authError;
  const { id } = await params;
  await query('DELETE FROM contacts WHERE id = $1', [Number(id)]);
  return Response.json({ ok: true });
}

const CONTACT_COLUMNS = ['name', 'email', 'message'];

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const authError = await requireAdmin(req);
  if (authError) return authError;
  const { id } = await params;
  const body = await req.json();
  const columns = CONTACT_COLUMNS.filter(col => body[col] !== undefined);
  if (columns.length === 0) return Response.json({ ok: true });
  const sets = columns.map((col, i) => `${col} = $${i + 2}`).join(', ');
  await query(`UPDATE contacts SET ${sets} WHERE id = $1`, [Number(id), ...columns.map(col => body[col])]);
  return Response.json({ ok: true });
}
