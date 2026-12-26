import type { IngredientGroup } from './recipe'

// Количество в тексте шага: `:qty{of="Яйцо"}` берет его из списка ингредиентов,
// `:qty{amount="5" unit="ст. л."}` задает явно (когда ингредиент делится между шагами).
export interface QtyReference {
  of?: string
  group?: string
  amount?: string | number
  amountMax?: string | number
  unit?: string
  forms?: string
}

export interface ResolvedQty {
  amount: number
  amountMax?: number
  unit?: string
  isScalable: boolean
}

const QTY_PROPS = new Set(['of', 'group', 'amount', 'amountMax', 'unit', 'forms'])

function normalizeName(name: string): string {
  return name.trim().toLowerCase().replaceAll('ё', 'е')
}

function toNumber(value: string | number | undefined): number | undefined {
  if (value === undefined || value === '') {
    return undefined
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : Number.NaN
}

export function parseForms(forms: string | undefined): [string, string, string] | undefined {
  const parts = (forms ?? '').split('|').map((part) => part.trim())
  if (parts.length !== 3 || parts.some((part) => part === '')) {
    return undefined
  }
  return [parts[0]!, parts[1]!, parts[2]!]
}

export function resolveQty(groups: IngredientGroup[], reference: QtyReference): ResolvedQty | { error: string } {
  if (reference.forms !== undefined && !parseForms(reference.forms)) {
    return { error: `forms="${reference.forms}": нужны три формы через "|", например "яйцо|яйца|яиц"` }
  }

  const amount = toNumber(reference.amount)
  const amountMax = toNumber(reference.amountMax)
  if (Number.isNaN(amount) || Number.isNaN(amountMax)) {
    return { error: 'amount и amountMax должны быть положительными числами' }
  }

  if (reference.of === undefined) {
    if (amount === undefined) {
      return { error: 'нужен либо of (имя ингредиента), либо amount' }
    }
    return { amount, amountMax, unit: reference.unit, isScalable: true }
  }

  if (amount !== undefined || amountMax !== undefined || reference.unit !== undefined) {
    return { error: `of="${reference.of}": нельзя вместе с amount, amountMax или unit` }
  }

  const candidates = groups
    .filter((group) => reference.group === undefined || normalizeName(group.title ?? '') === normalizeName(reference.group))
    .flatMap((group) => group.items)
    .filter((item) => normalizeName(item.name) === normalizeName(reference.of!))

  const where = reference.group === undefined ? '' : ` в группе "${reference.group}"`
  if (candidates.length === 0) {
    return { error: `ингредиент "${reference.of}"${where} не найден` }
  }
  if (candidates.length > 1) {
    return { error: `ингредиент "${reference.of}" встречается несколько раз, уточните group` }
  }
  const item = candidates[0]!
  if (item.amount === undefined) {
    return { error: `у ингредиента "${reference.of}" нет количества` }
  }
  return { amount: item.amount, amountMax: item.amountMax, unit: item.unit, isScalable: item.isScalable !== false }
}

export function findQtyErrors(markdown: string, groups: IngredientGroup[]): string[] {
  const errors: string[] = []
  for (const match of markdown.matchAll(/:qty(\{[^}\n]*\})?/g)) {
    if (match[1] === undefined) {
      errors.push(':qty без параметров в фигурных скобках')
      continue
    }
    const reference: Record<string, string> = {}
    for (const prop of match[1].matchAll(/([A-Za-z]+)="([^"]*)"/g)) {
      reference[prop[1]!] = prop[2]!
    }
    const unknownProps = Object.keys(reference).filter((prop) => !QTY_PROPS.has(prop))
    const leftover = match[1].slice(1, -1).replace(/[A-Za-z]+="[^"]*"/g, '').trim()
    if (unknownProps.length > 0 || leftover !== '') {
      errors.push(`${match[0]}: параметры только вида имя="значение" из списка ${[...QTY_PROPS].join(', ')}`)
      continue
    }
    const resolved = resolveQty(groups, reference)
    if ('error' in resolved) {
      errors.push(`${match[0]}: ${resolved.error}`)
    }
  }
  return errors
}
