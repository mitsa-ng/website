import type { MetadataRoute } from 'next'
import { fetchSettings } from '@/lib/settings'

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const s = await fetchSettings().catch(() => ({} as Record<string, string>))
  const title = s.site_title || "Nati's Web"
  const themeColor = s.theme_color || '#f5f5f7'

  return {
    name: title,
    short_name: title,
    description: s.site_description || "Nati's personal portfolio & blog",
    start_url: '/',
    display: 'standalone',
    background_color: themeColor,
    theme_color: themeColor,
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/icon.svg', sizes: '192x192', type: 'image/svg+xml' },
      { src: '/icon.svg', sizes: '512x512', type: 'image/svg+xml' },
    ],
  }
}
