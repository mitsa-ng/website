import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ query: vi.fn() }))
vi.mock('@/db', () => ({ query: mocks.query }))
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn(async () => null) }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

import { invalidateSettingsCache } from '@/lib/settings'
import { POST } from './route'
import { PUT } from './[slug]/route'

const SHA256_OF_HI = '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4'

let settings: Record<string, unknown> = {}
let write = { sql: '', params: [] as unknown[] }

// Value the INSERT or UPDATE wrote to a column.
function stored(column: string) {
  const set = write.sql.match(new RegExp(`${column} = \\$(\\d+)`))
  if (set) return write.params[Number(set[1]) - 1]
  const columns = write.sql.match(/\(([^)]*)\)\s*VALUES/)![1].split(',').map(c => c.trim())
  return write.params[columns.indexOf(column)]
}

beforeEach(() => {
  invalidateSettingsCache()
  mocks.query.mockReset().mockImplementation(async (sql: string, params: unknown[] = []) => {
    if (sql.includes('FROM site_settings')) {
      return Object.entries(settings).map(([key, value]) => ({ key, value: JSON.stringify(value) }))
    }
    write = { sql, params }
    return [{}]
  })
})

const create = () => POST(new Request('http://x/api/posts', {
  method: 'POST',
  body: JSON.stringify({ slug: 's', titleZh: 't', titleEn: 't', contentZh: 'hi', contentEn: 'hi' }),
}))
const update = () => PUT(
  new Request('http://x/api/posts/s', { method: 'PUT', body: JSON.stringify({ contentZh: 'hi', contentEn: 'hi' }) }),
  { params: Promise.resolve({ slug: 's' }) },
)

describe.each([['POST /api/posts', create], ['PUT /api/posts/[slug]', update]])('%s fingerprints', (_, save) => {
  it('stores the SHA-256 of the content in hash mode', async () => {
    settings = { fingerprint_enabled: true, fingerprint_method: 'hash' }
    await save()
    expect(stored('fingerprint_zh')).toBe(SHA256_OF_HI)
    expect(stored('fingerprint_en')).toBe(SHA256_OF_HI)
  })

  it.each([
    ['signature mode', { fingerprint_enabled: true, fingerprint_method: 'signature' }],
    ['fingerprints off', { fingerprint_enabled: false, fingerprint_method: 'hash' }],
  ])('stores no fingerprint with %s', async (_, s) => {
    settings = s
    await save()
    expect(stored('fingerprint_zh')).toBeNull()
    expect(stored('fingerprint_en')).toBeNull()
  })
})
