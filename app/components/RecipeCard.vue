<script setup lang="ts">
import { categoryLabel, type CategoryId, type Quantity } from '#shared/recipe'

const props = defineProps<{
  path: string
  title: string
  category: CategoryId
  image?: string
  yield?: Quantity
  hasIngredients: boolean
}>()

const meta = computed(() => {
  const parts = [categoryLabel(props.category)]
  if (props.yield) {
    parts.push(formatQuantity(props.yield))
  }
  else if (!props.hasIngredients) {
    parts.push('ссылка')
  }
  return parts.join(' · ')
})
</script>

<template>
  <NuxtLink
    :to="path"
    class="group block rounded-2xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-accent"
  >
    <RecipeCover
      :title="title"
      :category="category"
      :image="image"
      class="rounded-2xl transition-transform duration-200 group-active:scale-[0.98]"
    />
    <h2 class="mt-2.5 text-[0.9375rem] font-medium leading-snug sm:text-base">
      {{ title }}
    </h2>
    <p class="mt-0.5 text-[0.8125rem] text-muted">
      {{ meta }}
    </p>
  </NuxtLink>
</template>
