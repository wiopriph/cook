<script setup lang="ts">
import { parseForms, resolveQty } from '#shared/qty'

const props = defineProps<{
  of?: string
  group?: string
  amount?: string | number
  amountMax?: string | number
  unit?: string
  forms?: string
}>()

const context = inject(recipeQtyKey, undefined)

const text = computed(() => {
  const resolved = resolveQty(context?.ingredientGroups.value ?? [], props)
  if ('error' in resolved) {
    return ''
  }
  const multiplier = resolved.isScalable ? (context?.multiplier.value ?? 1) : 1
  const wordForms = parseForms(props.forms)
  if (!wordForms) {
    return formatQuantity(resolved, multiplier)
  }
  const number = formatQuantity({ amount: resolved.amount, amountMax: resolved.amountMax, unit: 'шт.' }, multiplier).replace(' шт.', '')
  const lastValue = (resolved.amountMax ?? resolved.amount) * multiplier
  return `${number} ${pickWordForm(lastValue, wordForms)}`
})
</script>

<template>
  <span
    v-if="text"
    class="qty"
  >{{ text }}</span>
</template>
