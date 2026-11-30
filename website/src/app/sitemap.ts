import type { MetadataRoute } from 'next'
import { query } from '@/db'
import { SITE_ORIGIN } from '@/lib/seo'

export const dynamic = 'force-dynamic'

const LOCALES = ['en', 'zh-TW'] as const
const SECTIONS = ['about', 'portfolio', 'blog', 'services', 'resume', 'contact'] as const

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls: MetadataRoute.Sitemap = []

  for (const locale of LOCALES) {
    urls.push({ url: `${SITE_ORIGIN}/${locale}`, changeFrequency: 'monthly', priority: 1.0 })
    for (const section of SECTIONS) {
      urls.push({
        url: `${SITE_ORIGIN}/${locale}/${section}`,
        changeFrequency: section === 'portfolio' || section === 'blog' ? 'weekly' : 'monthly',
        priority: section === 'portfolio' ? 0.9 : section === 'about' || section === 'blog' ? 0.8 : 0.6,
      })
    }
  }

  try {
    const rows = await query<{ slug: string; published_at: string | null }>(
      `SELECT slug, published_at FROM posts WHERE published = true AND draft = false`,
    )
    for (const r of rows) {
      for (const locale of LOCALES) {
        urls.push({
          url: `${SITE_ORIGIN}/${locale}/blog/${r.slug}`,
          changeFrequency: 'weekly',
          priority: 0.7,
          lastModified: r.published_at ? new Date(r.published_at).toISOString().slice(0, 10) : undefined,
        })
      }
    }
  } catch {}

  return urls
}
