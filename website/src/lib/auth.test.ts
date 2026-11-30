import { beforeEach, describe, expect, it, vi } from 'vitest'
import { generateApiKey } from './api-key'

const mocks = vi.hoisted(() => ({ query: vi.fn() }))
vi.mock('@/db', () => ({ query: mocks.query }))

import { requireAdmin } from './auth'
import { POST as verify } from '@/app/api/admin/verify/route'

const active = generateApiKey('laptop')
const unknown = generateApiKey('other')
let touched: unknown[][] = []

beforeEach(() => {
  touched = []
  mocks.query.mockReset().mockImplementation(async (sql: string, params: unknown[]) => {
    if (sql.startsWith('SELECT')) return [{ id: 7, key_hash: active.hash, label: 'laptop' }]
    touched.push(params)
    return []
  })
})

const adminReq = (key: string) => new Request('http://x/api', { headers: { 'X-Api-Key': key } })
const verifyReq = (key: unknown) => new Request('http://x/api/admin/verify', { method: 'POST', body: JSON.stringify({ key }) })

describe('requireAdmin', () => {
  it('lets an active key through', async () => {
    expect(await requireAdmin(adminReq(active.raw))).toBeNull()
  })

  it('rejects a well-formed key that matches no active key', async () => {
    expect((await requireAdmin(adminReq(unknown.raw)))?.status).toBe(401)
  })
})

describe('POST /api/admin/verify', () => {
  it('returns the label of an active key and records its use', async () => {
    const res = await verify(verifyReq(active.raw))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ valid: true, label: 'laptop' })
    expect(touched).toEqual([[7]])
  })

  it.each([['an unknown key', unknown.raw], ['a malformed key', 'pw_short_1'], ['no key', undefined]])(
    'rejects %s without recording a use',
    async (_, key) => {
      const res = await verify(verifyReq(key))
      expect(res.status).toBe(401)
      expect(touched).toEqual([])
    },
  )
})
