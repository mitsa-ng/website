import { describe, expect, it, vi } from 'vitest'

const DB_ERROR = 'connect ECONNREFUSED db.internal:5432'

vi.mock('@/db', () => ({ query: vi.fn(async () => { throw new Error(DB_ERROR) }) }))
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn(async () => null) }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

import * as contact from './contact/route'
import * as contactId from './contact/[id]/route'
import * as projects from './projects/route'
import * as reorder from './projects/reorder/route'
import * as settings from './settings/route'
import * as verify from './admin/verify/route'

const json = (body: unknown) => new Request('http://x/api', { method: 'POST', body: JSON.stringify(body) })
const ctx = { params: Promise.resolve({ id: '1' }) }

const calls: [string, () => Promise<Response>][] = [
  ['GET /api/contact', () => contact.GET(json({}))],
  ['POST /api/contact', () => contact.POST(json({ name: 'a', email: 'a@b.c', message: 'hi' }))],
  ['GET /api/contact/1', () => contactId.GET(json({}), ctx)],
  ['PATCH /api/contact/1', () => contactId.PATCH(json({ name: 'a' }), ctx)],
  ['DELETE /api/contact/1', () => contactId.DELETE(json({}), ctx)],
  ['GET /api/projects', () => projects.GET(json({}))],
  ['POST /api/projects', () => projects.POST(json({}))],
  ['PUT /api/projects/reorder', () => reorder.PUT(json({ orders: [{ id: 1, sortOrder: 1 }] }))],
  ['GET /api/settings', () => settings.GET()],
  ['PUT /api/settings', () => settings.PUT(json({ site_title: 'x' }))],
  ['POST /api/admin/verify', () => verify.POST(json({ key: `pw_${'0'.repeat(32)}_00000` }))],
]

describe('API handlers on a database failure', () => {
  // A rejected handler is answered by Next with a bodiless 500.
  it.each(calls)('%s keeps the error out of the response body', async (_, call) => {
    const body = await call().then(res => res.text(), () => '')
    expect(body).not.toContain('ECONNREFUSED')
  })
})
