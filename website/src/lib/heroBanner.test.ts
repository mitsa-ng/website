import { describe, expect, it } from 'vitest'
import { heroBannerLayer } from './heroBanner'

describe('heroBannerLayer', () => {
  it('keeps the old look when nothing is set', () => {
    const s = heroBannerLayer('a.png', '#FAF8F4', {})
    expect(s.background).toBe('linear-gradient(color-mix(in srgb, #FAF8F4 75%, transparent), color-mix(in srgb, #FAF8F4 75%, transparent)), url(a.png) 50% 50% / cover no-repeat')
    expect(s.transform).toBeUndefined()
  })
  it('applies focal point, zoom and veil', () => {
    const s = heroBannerLayer('a.png', '#000', { heroBgPosX: 20, heroBgPosY: 80, heroBgZoom: 150, heroVeil: 40 })
    expect(s.background).toContain('#000 40%')
    expect(s.background).toContain('url(a.png) 20% 80% / cover')
    expect(s.transform).toBe('scale(1.5)')
    expect(s.transformOrigin).toBe('20% 80%')
  })
  it('clamps out-of-range and non-numeric values', () => {
    const s = heroBannerLayer('a.png', '#000', { heroBgPosX: -5, heroBgPosY: 120, heroBgZoom: 50, heroVeil: '30' as unknown as number })
    expect(s.background).toContain('url(a.png) 0% 100%')
    expect(s.background).toContain('#000 75%')
    expect(s.transform).toBeUndefined()
  })
})
