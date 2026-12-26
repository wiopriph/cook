import type { InjectionKey, Ref } from 'vue'
import type { IngredientGroup } from '#shared/recipe'

export interface RecipeQtyContext {
  ingredientGroups: Ref<IngredientGroup[]>
  multiplier: Ref<number>
}

export const recipeQtyKey: InjectionKey<RecipeQtyContext> = Symbol('recipeQty')

// Форма слова по числу: [один, два-четыре и дробные, пять и больше]
export function pickWordForm(value: number, forms: [string, string, string]): string {
  const rounded = Math.round(value)
  if (Math.abs(value - rounded) > 0.12) {
    return forms[1]
  }
  const lastTwo = rounded % 100
  const last = rounded % 10
  if (lastTwo >= 11 && lastTwo <= 14) {
    return forms[2]
  }
  if (last === 1) {
    return forms[0]
  }
  if (last >= 2 && last <= 4) {
    return forms[1]
  }
  return forms[2]
}
