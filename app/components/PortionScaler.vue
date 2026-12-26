<script setup lang="ts">
import type { Quantity } from '#shared/recipe'

const props = defineProps<{
  yield?: Quantity
}>()

const multiplier = defineModel<number>({ required: true })

const PRESETS = [0.5, 1, 2, 3]
const STEP = 0.5

const label = computed(() => {
  if (props.yield) {
    return formatQuantity(props.yield, multiplier.value)
  }
  return formatMultiplier(multiplier.value)
})

const canDecrease = computed(() => multiplier.value > MIN_MULTIPLIER)
const canIncrease = computed(() => multiplier.value < MAX_MULTIPLIER)

function change(direction: 1 | -1) {
  const next = multiplier.value + direction * STEP
  multiplier.value = Math.min(MAX_MULTIPLIER, Math.max(MIN_MULTIPLIER, next))
}
</script>

<template>
  <div class="grid gap-2 sm:flex sm:items-center sm:justify-between sm:gap-3">
    <div class="flex items-center justify-between gap-1 rounded-full border border-line bg-surface p-1">
      <button
        type="button"
        aria-label="Меньше"
        class="grid size-10 place-items-center rounded-full text-xl leading-none disabled:opacity-30"
        :disabled="!canDecrease"
        @click="change(-1)"
      >
        &minus;
      </button>
      <output
        class="min-w-20 px-1 text-center font-medium tabular-nums"
        aria-live="polite"
      >{{ label }}</output>
      <button
        type="button"
        aria-label="Больше"
        class="grid size-10 place-items-center rounded-full text-xl leading-none disabled:opacity-30"
        :disabled="!canIncrease"
        @click="change(1)"
      >
        +
      </button>
    </div>
    <div
      class="grid grid-cols-4 gap-1 sm:flex"
      role="group"
      aria-label="Множитель"
    >
      <button
        v-for="preset in PRESETS"
        :key="preset"
        type="button"
        class="h-10 min-w-10 rounded-full px-2 text-sm font-medium tabular-nums transition-colors"
        :class="multiplier === preset ? 'bg-ink text-bg' : 'bg-surface text-muted sm:bg-transparent'"
        :aria-pressed="multiplier === preset"
        @click="multiplier = preset"
      >
        {{ formatMultiplier(preset) }}
      </button>
    </div>
  </div>
</template>
