import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ query: vi.fn() }))
vi.mock('@/db', () => ({ query: mocks.query }))

import sitemap from './sitemap'

const ORIGIN = 'https://mitsa.dpdns.org'

beforeEach(() => { mocks.query.mockReset() })

describe('sitemap()', () => {
  it('lists both locales for home, every section and every published post', async () => {
    mocks.query.mockResolvedValue([{ slug: 'hello-www', published_at: '2026-01-02T08:00:00Z' }])
    const urls = await sitemap()

    expect(urls).toHaveLength(16)
    expect(urls).toContainEqual({ url: `${ORIGIN}/en`, changeFrequency: 'monthly', priority: 1 })
    expect(urls).toContainEqual({ url: `${ORIGIN}/zh-TW/portfolio`, changeFrequency: 'weekly', priority: 0.9 })
    expect(urls).toContainEqual({ url: `${ORIGIN}/en/contact`, changeFrequency: 'monthly', priority: 0.6 })
    expect(urls).toContainEqual({
      url: `${ORIGIN}/zh-TW/blog/hello-www`, changeFrequency: 'weekly', priority: 0.7, lastModified: '2026-01-02',
    })
  })

  it('still returns the static pages when the post query fails', async () => {
    mocks.query.mockRejectedValue(new Error('db down'))
    const urls = await sitemap()
    expect(urls).toHaveLength(14)
    expect(urls.some(u => u.url.includes('/blog/'))).toBe(false)
  })
})
