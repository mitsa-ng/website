import type { Locale } from './i18n'

const LOCALES: readonly Locale[] = ['zh-TW', 'en']

export function sectionFromPath(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean)
  if (LOCALES.includes(parts[0] as Locale)) parts.shift()
  return parts[0] ?? 'about'
}
