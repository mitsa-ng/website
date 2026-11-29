'use client'

import { useApp } from '../AppContext'
import { useAboutContent } from '@/lib/about'
import { useImageLoaded } from '@/lib/useImageLoaded'
import Reveal from './Reveal'

export default function HeroSection() {
  const { dict, locale } = useApp()
  const a = useAboutContent()
  const avatarLoaded = useImageLoaded(a?.avatarUrl)
  const bgLoaded = useImageLoaded(a?.heroBgImage)

  const bgStyle: React.CSSProperties | undefined =
    a?.heroBgImage || a?.heroBgColor
      ? {
          background: bgLoaded && a?.heroBgImage
            ? `url(${a.heroBgImage}) center/cover ${a?.heroBgColor || '#000'}`
            : a?.heroBgColor || '#000',
        }
      : undefined

  const textColor = a?.heroTextColor || undefined

  return (
    <div className="hero-dark" style={{ ...bgStyle, color: textColor }}>
      <Reveal>
        <div
          className={`avatar-img${a?.avatarUrl ? (avatarLoaded ? ' img-fade-in' : ' img-shimmer') : ' img-shimmer'}`}
          style={a?.avatarUrl && avatarLoaded ? { backgroundImage: `url(${a.avatarUrl})` } : undefined}
        />
      </Reveal>
      <Reveal delay={1}>
        <h1>{a ? (locale === 'zh-TW' ? a.nameZh : a.nameEn) : dict.hero.name}</h1>
      </Reveal>
      <Reveal delay={2}>
        <p className="subtitle">{a ? (locale === 'zh-TW' ? a.subtitleZh : a.subtitleEn) : dict.hero.subtitle}</p>
      </Reveal>
      <Reveal delay={3}>
        <p className="bio">{a ? (locale === 'zh-TW' ? a.bioZh : a.bioEn) : dict.hero.bio}</p>
      </Reveal>
    </div>
  )
}
