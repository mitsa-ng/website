import { describe, expect, it } from 'vitest'
import { sectionFromPath } from './section'

describe('sectionFromPath', () => {
  it('reads the section after a locale prefix', () => {
    expect(sectionFromPath('/en/blog')).toBe('blog')
    expect(sectionFromPath('/zh-TW/portfolio')).toBe('portfolio')
  })

  it('reads the section without a locale prefix', () => {
    expect(sectionFromPath('/contact')).toBe('contact')
  })

  it('falls back to about on the home page', () => {
    expect(sectionFromPath('/')).toBe('about')
    expect(sectionFromPath('/en')).toBe('about')
  })
})
