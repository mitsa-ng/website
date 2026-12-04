import { useSiteSettings } from './useSiteSettings'
import type { HeroBanner } from './heroBanner'

export interface AboutContent extends HeroBanner {
  avatarUrl: string
  nameZh: string
  nameEn: string
  subtitleZh: string
  subtitleEn: string
  bioZh: string
  bioEn: string
  heroBgColor: string
  heroBgImage: string
  heroTextColor: string
  stats: { id: string; num: string; labelZh: string; labelEn: string }[]
  skillsZh: string[]
  skillsEn: string[]
  experience: { id: string; period: string; titleZh: string; titleEn: string; orgZh: string; orgEn: string }[]
  education: { id: string; period: string; degreeZh: string; degreeEn: string; schoolZh: string; schoolEn: string }[]
  certifications: { id: string; year: string; nameZh: string; nameEn: string; issuerZh: string; issuerEn: string }[]
}

export function useAboutContent(): AboutContent | null {
  return (useSiteSettings().about_content as AboutContent | undefined) ?? null
}
