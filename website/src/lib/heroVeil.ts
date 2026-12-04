// Veil color for the hero photo when the admin set no background color:
// dark text gets a light veil, anything else the dark one.
export function heroVeilBase(textColor?: string): string {
  const m = textColor?.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (!m) return '#121614'
  const hex = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1]
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return 0.299 * r + 0.587 * g + 0.114 * b < 128 ? '#FAF8F4' : '#121614'
}
