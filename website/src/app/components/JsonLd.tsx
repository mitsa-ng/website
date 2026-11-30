'use client'

import { useAboutContent } from '@/lib/about'
import { useSiteSettings } from '@/lib/useSiteSettings'
import { websiteJsonLd, personJsonLd } from '@/lib/seo'

interface Props {
  type: 'website' | 'person'
}

export default function JsonLd({ type }: Props) {
  const about = useAboutContent()
  const seoSettings = useSiteSettings() as { author_name?: string; author_url?: string; site_description?: string }

  let json: Record<string, unknown>

  switch (type) {
    case 'website':
      json = websiteJsonLd({
        name: seoSettings?.author_name
          ? `${seoSettings.author_name}'s Web`
          : undefined,
        description: seoSettings?.site_description,
      })
      break
    case 'person':
      json = personJsonLd({
        name: seoSettings?.author_name || about?.nameEn,
        image: about?.avatarUrl,
        url: seoSettings?.author_url,
      })
      break
    default:
      return null
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  )
}
