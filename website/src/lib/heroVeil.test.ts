import { describe, expect, it } from 'vitest'
import { heroVeilBase } from './heroVeil'

describe('heroVeilBase', () => {
  it('uses a light veil for dark text', () => {
    expect(heroVeilBase('#342d2d')).toBe('#FAF8F4')
    expect(heroVeilBase('#000')).toBe('#FAF8F4')
  })
  it('uses the dark veil for light, missing or non-hex text', () => {
    expect(heroVeilBase('#ffffff')).toBe('#121614')
    expect(heroVeilBase(undefined)).toBe('#121614')
    expect(heroVeilBase('rgb(0,0,0)')).toBe('#121614')
  })
})
