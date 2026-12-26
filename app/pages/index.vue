<script setup lang="ts">
import { CATEGORIES, type CategoryId } from '#shared/recipe'

const { data: recipes } = await useAsyncData('recipes', () =>
  queryCollection('recipes')
    .select('path', 'title', 'category', 'image', 'yield', 'ingredientGroups')
    .order('title', 'ASC')
    .all(),
)

// useState, чтобы фильтр переживал переход в рецепт и обратно
const search = useState('catalog-search', () => '')
const activeCategory = useState<CategoryId | null>('catalog-category', () => null)

const cards = computed(() =>
  (recipes.value ?? []).map((recipe) => {
    const ingredientNames = (recipe.ingredientGroups ?? [])
      .flatMap((group) => group.items.map((item) => item.name))
    return {
      path: recipe.path,
      title: recipe.title,
      category: recipe.category,
      image: recipe.image,
      yield: recipe.yield,
      hasIngredients: ingredientNames.length > 0,
      searchText: normalize([recipe.title, ...ingredientNames].join(' ')),
    }
  }),
)

const availableCategories = computed(() =>
  CATEGORIES.filter((category) => cards.value.some((card) => card.category === category.id)),
)

const visibleCards = computed(() => {
  const words = normalize(search.value).split(' ').filter(Boolean)
  return cards.value.filter((card) => {
    if (activeCategory.value && card.category !== activeCategory.value) {
      return false
    }
    return words.every((word) => card.searchText.includes(word))
  })
})

function normalize(text: string): string {
  return text.toLowerCase().replaceAll('ё', 'е').replace(/\s+/g, ' ').trim()
}

function resetFilters() {
  search.value = ''
  activeCategory.value = null
}

useSeoMeta({
  title: 'Рецепты',
  description: 'Домашняя кулинарная книга: проверенные рецепты с пересчетом ингредиентов.',
})
</script>

<template>
  <main class="mx-auto max-w-5xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
    <header class="flex items-baseline justify-between gap-4">
      <h1 class="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
        Рецепты
      </h1>
      <p class="text-sm text-muted tabular-nums">
        {{ visibleCards.length }} из {{ cards.length }}
      </p>
    </header>

    <div class="sticky top-0 z-10 -mx-4 mt-5 bg-bg/90 px-4 pt-2 pb-3 backdrop-blur sm:-mx-6 sm:px-6">
      <label class="relative block">
        <span class="sr-only">Поиск по названию и ингредиентам</span>
        <svg
          viewBox="0 0 20 20"
          class="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          aria-hidden="true"
        ><circle
          cx="9"
          cy="9"
          r="5.5"
        /><path d="M13.5 13.5L17 17" /></svg>
        <input
          v-model="search"
          type="search"
          inputmode="search"
          enterkeyhint="search"
          placeholder="Название или ингредиент"
          class="h-12 w-full rounded-full border border-line bg-surface pr-4 pl-12 text-base outline-none placeholder:text-muted focus:border-accent"
        >
      </label>

      <div class="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        <button
          type="button"
          class="h-9 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors"
          :class="activeCategory === null ? 'border-ink bg-ink text-bg' : 'border-line bg-surface'"
          :aria-pressed="activeCategory === null"
          @click="activeCategory = null"
        >
          Все
        </button>
        <button
          v-for="category in availableCategories"
          :key="category.id"
          type="button"
          class="h-9 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors"
          :class="activeCategory === category.id ? 'border-ink bg-ink text-bg' : 'border-line bg-surface'"
          :aria-pressed="activeCategory === category.id"
          @click="activeCategory = activeCategory === category.id ? null : category.id"
        >
          {{ category.label }}
        </button>
      </div>
    </div>

    <ul
      v-if="visibleCards.length > 0"
      class="mt-3 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4"
    >
      <li
        v-for="card in visibleCards"
        :key="card.path"
      >
        <RecipeCard
          :path="card.path"
          :title="card.title"
          :category="card.category"
          :image="card.image"
          :yield="card.yield"
          :has-ingredients="card.hasIngredients"
        />
      </li>
    </ul>

    <div
      v-else
      class="mt-16 text-center"
    >
      <p class="font-serif text-xl font-semibold">
        Ничего не нашлось
      </p>
      <p class="mt-1 text-muted">
        Попробуйте другое слово или сбросьте фильтр.
      </p>
      <button
        type="button"
        class="mt-5 h-11 rounded-full bg-ink px-6 font-medium text-bg"
        @click="resetFilters"
      >
        Показать все
      </button>
    </div>
  </main>
</template>
