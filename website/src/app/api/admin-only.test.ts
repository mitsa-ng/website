import { describe, expect, it, vi } from 'vitest'

vi.mock('@/db', () => ({ query: vi.fn(async () => { throw new Error('handler reached the database') }) }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

import * as contact from './contact/route'
import * as contactId from './contact/[id]/route'
import * as posts from './posts/route'
import * as postSlug from './posts/[slug]/route'
import * as projects from './projects/route'
import * as projectId from './projects/[id]/route'
import * as reorder from './projects/reorder/route'
import * as services from './services/route'
import * as serviceId from './services/[id]/route'
import * as settings from './settings/route'
import * as stats from './stats/route'

type Handler = (req: Request, ctx: { params: Promise<{ id: string; slug: string }> }) => Promise<Response>

const adminOnly: [string, Handler][] = [
  ['GET /api/contact', contact.GET],
  ['GET /api/contact/1', contactId.GET],
  ['PATCH /api/contact/1', contactId.PATCH],
  ['DELETE /api/contact/1', contactId.DELETE],
  ['POST /api/posts', posts.POST],
  ['PUT /api/posts/x', postSlug.PUT],
  ['DELETE /api/posts/x', postSlug.DELETE],
  ['POST /api/projects', projects.POST],
  ['PUT /api/projects/1', projectId.PUT],
  ['DELETE /api/projects/1', projectId.DELETE],
  ['PUT /api/projects/reorder', reorder.PUT],
  ['POST /api/services', services.POST],
  ['PUT /api/services/1', serviceId.PUT],
  ['DELETE /api/services/1', serviceId.DELETE],
  ['PUT /api/settings', settings.PUT],
  ['GET /api/stats', stats.GET],
]

describe('admin-only API handlers', () => {
  it.each(adminOnly)('%s rejects a request without X-Api-Key', async (_, handler) => {
    const res = await handler(new Request('http://x/api'), { params: Promise.resolve({ id: '1', slug: 'x' }) })
    expect(res.status).toBe(401)
  })
})
