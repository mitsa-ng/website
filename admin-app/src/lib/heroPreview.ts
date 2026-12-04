// Mirrors website/src/lib/heroBanner.ts and heroVeil.ts so the Settings preview matches the site.
export const HERO_BANNER_DEFAULTS = { heroBgPosX: 50, heroBgPosY: 50, heroBgZoom: 100, heroVeil: 75 }

function veilBase(bgColor: string, textColor: string): string {
  if (bgColor) return bgColor
  const m = textColor.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (!m) return '#121614'
  const hex = m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1]
  const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16))
  return 0.299 * r + 0.587 * g + 0.114 * b < 128 ? '#FAF8F4' : '#121614'
}

export function heroPreviewStyles(a: {
  heroBgImage: string; heroBgColor: string; heroTextColor: string
  heroBgPosX: number; heroBgPosY: number; heroBgZoom: number; heroVeil: number
}): { frame: React.CSSProperties; photo: React.CSSProperties | null } {
  const base = veilBase(a.heroBgColor, a.heroTextColor)
  const frame: React.CSSProperties = { background: base, color: a.heroTextColor || '#fff' }
  if (!a.heroBgImage) return { frame, photo: null }
  const scrim = `color-mix(in srgb, ${base} ${a.heroVeil}%, transparent)`
  return {
    frame,
    photo: {
      background: `linear-gradient(${scrim}, ${scrim}), url(${a.heroBgImage}) ${a.heroBgPosX}% ${a.heroBgPosY}% / cover no-repeat`,
      transform: `scale(${a.heroBgZoom / 100})`,
      transformOrigin: `${a.heroBgPosX}% ${a.heroBgPosY}%`,
    },
  }
}
