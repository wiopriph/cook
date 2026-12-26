<script setup lang="ts">
import { IMAGE_WIDTHS, imageUrl, type CategoryId } from '#shared/recipe'

const props = defineProps<{
  title: string
  category: CategoryId
  image?: string
  isLarge?: boolean
}>()

const CATEGORY_HUES: Record<CategoryId, number> = {
  'desserts': 350,
  'baking': 75,
  'mains': 40,
  'soups': 150,
  'sauces': 105,
  'meat-fish': 20,
  'preserves': 205,
}

const srcset = computed(() =>
  props.image ? IMAGE_WIDTHS.map((width) => `${imageUrl(props.image!, width)} ${width}w`).join(', ') : undefined,
)
const sizes = computed(() =>
  props.isLarge
    ? '(min-width: 672px) 624px, 100vw'
    : '(min-width: 1024px) 240px, (min-width: 640px) 33vw, 50vw',
)

const letter = computed(() => props.title.trim().charAt(0).toUpperCase())
</script>

<template>
  <div
    class="cover relative aspect-[4/3] overflow-hidden"
    :style="{ '--cover-hue': CATEGORY_HUES[category] }"
  >
    <img
      v-if="image"
      :src="imageUrl(image, 640)"
      :srcset="srcset"
      :sizes="sizes"
      :alt="title"
      width="640"
      height="480"
      decoding="async"
      class="absolute inset-0 size-full object-cover"
      :loading="isLarge ? 'eager' : 'lazy'"
    >
    <span
      v-else
      aria-hidden="true"
      class="absolute inset-0 grid place-items-center font-serif font-semibold leading-none select-none"
      :class="isLarge ? 'text-[7rem]' : 'text-6xl'"
    >{{ letter }}</span>
  </div>
</template>
