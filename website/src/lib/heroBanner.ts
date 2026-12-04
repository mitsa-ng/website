// Hero banner framing set in the admin: focal point (%), zoom (%) and veil opacity (%).
// Missing or out-of-range values fall back to the pre-setting look (centered, cover, 75% veil).
export interface HeroBanner {
  heroBgPosX?: number
  heroBgPosY?: number
  heroBgZoom?: number
  heroVeil?: number
}

const clamp = (v: unknown, min: number, max: number, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback

export function heroBannerLayer(image: string, base: string, b: HeroBanner): React.CSSProperties {
  const x = clamp(b.heroBgPosX, 0, 100, 50)
  const y = clamp(b.heroBgPosY, 0, 100, 50)
  const zoom = clamp(b.heroBgZoom, 100, 300, 100)
  const veil = clamp(b.heroVeil, 0, 100, 75)
  const scrim = `color-mix(in srgb, ${base} ${veil}%, transparent)`
  return {
    background: `linear-gradient(${scrim}, ${scrim}), url(${image}) ${x}% ${y}% / cover no-repeat`,
    // Zooming around the focal point keeps that point fixed while the edges crop away.
    transform: zoom === 100 ? undefined : `scale(${zoom / 100})`,
    transformOrigin: `${x}% ${y}%`,
  }
}
