import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ query: vi.fn() }))
vi.mock('@/db', () => ({ query: mocks.query }))
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn(async () => null) }))

import { PATCH } from './route'

const patch = (body: object) => PATCH(
  new Request('http://x/api/contact/3', { method: 'PATCH', body: JSON.stringify(body) }),
  { params: Promise.resolve({ id: '3' }) },
)

beforeEach(() => { mocks.query.mockReset().mockResolvedValue([]) })

describe('PATCH /api/contact/[id]', () => {
  it('updates only the editable fields it was given', async () => {
    await patch({ email: 'a@b.c', message: 'hi', id: 9, 'name = name; --': 'x' })
    expect(mocks.query).toHaveBeenCalledWith('UPDATE contacts SET email = $2, message = $3 WHERE id = $1', [3, 'a@b.c', 'hi'])
  })

  it('writes nothing when no editable field is given', async () => {
    expect((await patch({ created_at: 'now' })).status).toBe(200)
    expect(mocks.query).not.toHaveBeenCalled()
  })
})
