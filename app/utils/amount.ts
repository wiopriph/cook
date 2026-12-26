import type { Quantity } from '#shared/recipe'

const FRACTION_UNITS = new Set(['ч. л.', 'ст. л.', 'стак.', 'шт.', 'зубч.', 'ломт.', 'кочан'])
const PRECISE_UNITS = new Set(['кг', 'л'])

const FRACTIONS = [
  { value: 0, glyph: '' },
  { value: 1 / 4, glyph: '¼' },
  { value: 1 / 3, glyph: '⅓' },
  { value: 1 / 2, glyph: '½' },
  { value: 2 / 3, glyph: '⅔' },
  { value: 3 / 4, glyph: '¾' },
  { value: 1, glyph: '' },
]

function formatDecimal(value: number, digits: number): string {
  return String(Number(value.toFixed(digits))).replace('.', ',')
}

function formatFraction(value: number): string {
  if (value >= 10) {
    return String(Math.round(value))
  }
  const whole = Math.floor(value)
  const rest = value - whole
  let nearest = FRACTIONS[0]!
  for (const fraction of FRACTIONS) {
    if (Math.abs(fraction.value - rest) < Math.abs(nearest.value - rest)) {
      nearest = fraction
    }
  }
  if (nearest.value === 1) {
    return String(whole + 1)
  }
  if (whole === 0) {
    // Меньше четверти не показываем нулем
    return nearest.glyph || '¼'
  }
  return `${whole}${nearest.glyph}`
}

export function formatAmount(value: number, unit?: string): string {
  if (unit && FRACTION_UNITS.has(unit)) {
    return formatFraction(value)
  }
  if (unit && PRECISE_UNITS.has(unit)) {
    return formatDecimal(value, 2)
  }
  return formatDecimal(value, value < 10 ? 1 : 0)
}

export function formatQuantity(quantity: Partial<Quantity>, multiplier = 1): string {
  if (quantity.amount === undefined) {
    return ''
  }
  let text = formatAmount(quantity.amount * multiplier, quantity.unit)
  if (quantity.amountMax !== undefined) {
    const maxText = formatAmount(quantity.amountMax * multiplier, quantity.unit)
    if (maxText !== text) {
      text = `${text}-${maxText}`
    }
  }
  return quantity.unit ? `${text} ${quantity.unit}` : text
}

export function formatMultiplier(multiplier: number): string {
  return `×${formatDecimal(multiplier, 2)}`
}
