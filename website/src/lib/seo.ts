import type { Metadata } from 'next'

export const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mitsa.dpdns.org').replace(/\/+$/, '')

export function canonicalUrl(path: string): string {
  return `${SITE_ORIGIN}${path}`
}

export function websiteJsonLd(overrides?: { name?: string; description?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: overrides?.name || "Nati's Web",
    url: SITE_ORIGIN,
    description: overrides?.description || undefined,
  }
}

export function personJsonLd(overrides?: { name?: string; image?: string; url?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: overrides?.name || 'Nati',
    image: overrides?.image || undefined,
    url: overrides?.url || SITE_ORIGIN,
  }
}

export function articleJsonLd({
  title,
  description,
  url,
  publishedAt,
  authorName,
  image,
}: {
  title: string
  description: string
  url: string
  publishedAt: string
  authorName?: string
  image?: string | null
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    url,
    datePublished: publishedAt,
    image: image || undefined,
    author: {
      '@type': 'Person',
      name: authorName || 'Nati',
    },
  }
}

type SeoSettings = { site_title?: string; site_description?: string; default_og_image?: string }

// A page's openGraph replaces the layout's whole object, so repeat the site-wide fields here.
export function localizedMetadata(locale: string | null, [zh, en]: [string, string], s: SeoSettings): Metadata {
  const title = locale === 'zh-TW' ? zh : en
  const siteName = s.site_title || "Nati's Web"
  const description = s.site_description || undefined
  return {
    title,
    description,
    openGraph: {
      title: `${title} | ${siteName}`,
      description,
      siteName,
      locale: locale === 'zh-TW' ? 'zh_TW' : 'en_US',
      type: 'website',
      images: s.default_og_image ? [{ url: s.default_og_image, width: 1200, height: 630 }] : undefined,
    },
  }
}
