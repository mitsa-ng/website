import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ query: vi.fn(), requireAdmin: vi.fn() }))

vi.mock('@/db', () => ({ query: mocks.query }))
vi.mock('@/lib/auth', () => ({ requireAdmin: mocks.requireAdmin }))
vi.mock('@/lib/cors', () => ({
  corsResponse: (body: unknown, init?: ResponseInit) => new Response(JSON.stringify(body), init),
}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

import { GET } from './route'

const draft = { slug: 'secret', published: false, draft: true, content_zh: 'unreleased' }
const live = { slug: 'hello', published: true, draft: false, content_zh: 'hi' }
const get = (slug: string) => GET(new Request(`http://x/api/posts/${slug}`), { params: Promise.resolve({ slug }) })
const unauthorized = new Response('{}', { status: 401 })

beforeEach(() => {
  mocks.query.mockReset().mockImplementation(async (_sql: string, [slug]: string[]) =>
    [draft, live].filter(p => p.slug === slug))
  mocks.requireAdmin.mockReset().mockResolvedValue(unauthorized)
})

describe('GET /api/posts/[slug]', () => {
  it('serves a published post to anyone', async () => {
    expect((await get('hello')).status).toBe(200)
  })

  it('hides a draft from an anonymous caller', async () => {
    const res = await get('secret')
    expect(res.status).toBe(404)
    expect(await res.text()).not.toContain('unreleased')
  })

  it('serves a draft to an admin', async () => {
    mocks.requireAdmin.mockResolvedValue(null)
    expect((await get('secret')).status).toBe(200)
  })
})
