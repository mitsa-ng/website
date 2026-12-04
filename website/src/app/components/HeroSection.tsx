'use client'

import { useApp } from '../AppContext'
import { useAboutContent } from '@/lib/about'
import { useImageLoaded } from '@/lib/useImageLoaded'
import { heroVeilBase } from '@/lib/heroVeil'
import { heroBannerLayer } from '@/lib/heroBanner'
import Reveal from './Reveal'

export default function HeroSection() {
  const { locale } = useApp()
  const a = useAboutContent()
  const zh = locale === 'zh-TW'
  const name = zh ? a?.nameZh : a?.nameEn
  const subtitle = zh ? a?.subtitleZh : a?.subtitleEn
  const bio = zh ? a?.bioZh : a?.bioEn
  const stats = a?.stats
  const avatarLoaded = useImageLoaded(a?.avatarUrl)
  const bgLoaded = useImageLoaded(a?.heroBgImage)

  const base = a?.heroBgColor || heroVeilBase(a?.heroTextColor)
  // The photo sits on its own layer so it can be zoomed without moving the text.
  // At the default 75% veil, text keeps 4.5:1 over the photo's brightest pixel,
  // assuming the admin's text/background pair contrasts; a lower veil trades that away.
  const photo = bgLoaded ? a?.heroBgImage : undefined
  const bgStyle: React.CSSProperties | undefined =
    a?.heroBgImage || a?.heroBgColor ? { background: base } : undefined

  const textColor = a?.heroTextColor || undefined

  if (!a?.avatarUrl && !name && !subtitle && !bio && !stats?.length) return null

  return (
    <div className="hero-dark" style={{ ...bgStyle, color: textColor }}>
      {photo && <div className="hero-photo" aria-hidden style={heroBannerLayer(photo, base, a ?? {})} />}
      {a?.avatarUrl && (
        <Reveal className="hero-avatar">
          <div
            className={`avatar-img${avatarLoaded ? ' img-fade-in' : ' img-shimmer'}`}
            style={avatarLoaded ? { backgroundImage: `url(${a.avatarUrl})` } : undefined}
          />
        </Reveal>
      )}
      {name && (
        <Reveal delay={1}>
          <h1>{name}</h1>
        </Reveal>
      )}
      {subtitle && (
        <Reveal delay={2}>
          <p className="subtitle">{subtitle}</p>
        </Reveal>
      )}
      {bio && (
        <Reveal delay={3}>
          <p className="bio">{bio}</p>
        </Reveal>
      )}
      {!!stats?.length && (
        <Reveal delay={4}>
          <div className="hero-facts">
            {stats.map((s, i) => (
              <div key={i} className="fact">
                <span className="num">{s.num}</span>
                <span className="label">{zh ? s.labelZh : s.labelEn}</span>
              </div>
            ))}
          </div>
        </Reveal>
      )}
    </div>
  )
}
