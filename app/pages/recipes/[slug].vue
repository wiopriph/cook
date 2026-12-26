<script setup lang="ts">
import { SITE_URL, categoryLabel, imageUrl } from '#shared/recipe'

const route = useRoute()
const slug = String(route.params.slug)

const { data: recipe } = await useAsyncData(`recipe-${slug}`, () =>
  queryCollection('recipes').path(`/recipes/${slug}`).first(),
)

if (!recipe.value) {
  throw createError({ statusCode: 404, statusMessage: 'Рецепт не найден', fatal: true })
}

const relatedPaths = (recipe.value.related ?? []).map((relatedSlug) => `/recipes/${relatedSlug}`)

const { data: relatedRecipes } = await useAsyncData(`recipe-${slug}-related`, async () => {
  if (relatedPaths.length === 0) {
    return []
  }
  return queryCollection('recipes')
    .where('path', 'IN', relatedPaths)
    .select('path', 'title', 'category', 'image', 'yield', 'ingredientGroups')
    .all()
})

const { multiplier, checkedKeys, toggleChecked, resetChecked } = useRecipeState(slug)

const ingredientGroups = computed(() => recipe.value?.ingredientGroups ?? [])
const hasIngredients = computed(() => ingredientGroups.value.length > 0)
const hasScalableAmounts = computed(() =>
  ingredientGroups.value.some((group) => group.items.some((item) => item.amount !== undefined)),
)
provide(recipeQtyKey, { ingredientGroups, multiplier })

const hasSteps = computed(() => (recipe.value?.body?.value?.length ?? 0) > 0)

const metaItems = computed(() => {
  const items: { label: string, value: string }[] = []
  if (recipe.value?.yield) {
    items.push({ label: 'Выход', value: formatQuantity(recipe.value.yield) })
  }
  if (recipe.value?.timeActive) {
    items.push({ label: 'Активно', value: recipe.value.timeActive })
  }
  if (recipe.value?.timeTotal) {
    items.push({ label: 'Всего', value: recipe.value.timeTotal })
  }
  return items
})

const sourceLinks = computed(() =>
  (recipe.value?.sources ?? []).map((url) => {
    const host = new URL(url).hostname.replace(/^www\./, '')
    const isYoutube = host === 'youtube.com' || host === 'youtu.be'
    return { url, label: isYoutube ? 'Видео на YouTube' : host }
  }),
)

const fullImageUrl = recipe.value.image ? `${SITE_URL}${imageUrl(recipe.value.image, 1280)}` : undefined

useSeoMeta({
  title: `${recipe.value.title} - Рецепты`,
  description: recipe.value.description,
  ogTitle: recipe.value.title,
  ogDescription: recipe.value.description,
  ogImage: fullImageUrl,
})

useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Recipe',
      'name': recipe.value.title,
      'description': recipe.value.description,
      'image': fullImageUrl,
      'recipeCategory': categoryLabel(recipe.value.category),
      'recipeYield': recipe.value.yield ? formatQuantity(recipe.value.yield) : undefined,
      'recipeIngredient': (recipe.value.ingredientGroups ?? []).flatMap((group) =>
        group.items.map((item) => [item.name, formatQuantity(item)].filter(Boolean).join(' ')),
      ),
    }),
  }],
})
</script>

<template>
  <main
    v-if="recipe"
    class="mx-auto max-w-2xl pb-20"
  >
    <nav class="px-4 pt-4 pb-3 sm:px-6">
      <NuxtLink
        to="/"
        class="-ml-2 inline-flex h-10 items-center gap-1 rounded-full px-2 text-sm font-medium text-muted"
      >
        <svg
          viewBox="0 0 20 20"
          class="size-5"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        ><path d="M12 4l-6 6 6 6" /></svg>
        Все рецепты
      </NuxtLink>
    </nav>

    <RecipeCover
      :title="recipe.title"
      :category="recipe.category"
      :image="recipe.image"
      is-large
      class="sm:mx-6 sm:rounded-3xl"
    />

    <div class="px-4 sm:px-6">
      <header class="pt-5">
        <p class="text-sm font-medium text-accent">
          {{ categoryLabel(recipe.category) }}
        </p>
        <h1 class="mt-1 font-serif text-[2rem] leading-tight font-semibold tracking-tight sm:text-4xl">
          {{ recipe.title }}
        </h1>
        <p
          v-if="recipe.description"
          class="mt-3 text-[1.0625rem] leading-relaxed text-muted"
        >
          {{ recipe.description }}
        </p>
        <dl
          v-if="metaItems.length > 0"
          class="mt-4 flex flex-wrap gap-x-6 gap-y-2"
        >
          <div
            v-for="item in metaItems"
            :key="item.label"
          >
            <dt class="text-xs tracking-wide text-muted uppercase">
              {{ item.label }}
            </dt>
            <dd class="font-medium">
              {{ item.value }}
            </dd>
          </div>
        </dl>
      </header>

      <section
        v-if="hasIngredients"
        class="mt-9"
      >
        <div class="flex items-baseline justify-between gap-4">
          <h2 class="font-serif text-2xl font-semibold">
            Ингредиенты
          </h2>
          <button
            v-if="checkedKeys.length > 0"
            type="button"
            class="text-sm font-medium text-accent"
            @click="resetChecked"
          >
            Сбросить отметки
          </button>
        </div>

        <PortionScaler
          v-if="hasScalableAmounts"
          v-model="multiplier"
          :yield="recipe.yield"
          class="mt-4"
        />

        <IngredientList
          class="mt-5"
          :groups="ingredientGroups"
          :multiplier="multiplier"
          :checked-keys="checkedKeys"
          @toggle="toggleChecked"
        />
      </section>

      <section
        v-if="hasSteps"
        class="mt-10"
      >
        <h2 class="font-serif text-2xl font-semibold">
          Приготовление
        </h2>
        <p
          v-if="multiplier !== 1"
          class="mt-3 rounded-xl bg-accent-soft px-4 py-3 text-sm"
        >
          Выделенные количества в шагах пересчитаны. Остальные числа, время и температура указаны для исходного объема.
        </p>
        <ContentRenderer
          :value="recipe"
          class="recipe-body mt-5"
        />
      </section>

      <section
        v-if="recipe.tips?.length"
        class="mt-10"
      >
        <h2 class="font-serif text-2xl font-semibold">
          Советы
        </h2>
        <ul class="mt-4 grid gap-3">
          <li
            v-for="tip in recipe.tips"
            :key="tip"
            class="rounded-2xl bg-accent-soft px-4 py-3 leading-relaxed"
          >
            {{ tip }}
          </li>
        </ul>
      </section>

      <section
        v-if="sourceLinks.length > 0"
        class="mt-10"
      >
        <h2 class="font-serif text-2xl font-semibold">
          Источник
        </h2>
        <ul class="mt-4 grid gap-2">
          <li
            v-for="link in sourceLinks"
            :key="link.url"
          >
            <a
              :href="link.url"
              target="_blank"
              rel="noopener noreferrer"
              class="flex min-h-13 items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 font-medium"
            >
              {{ link.label }}
              <svg
                viewBox="0 0 20 20"
                class="size-5 shrink-0 text-muted"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              ><path d="M8 5h7v7M15 5L5 15" /></svg>
            </a>
          </li>
        </ul>
      </section>

      <section
        v-if="hasIngredients || hasSteps"
        class="mt-10"
      >
        <WakeLockButton />
      </section>

      <p
        v-if="recipe.imageCredit"
        class="mt-10 text-sm text-muted"
      >
        Фото:
        <a
          :href="recipe.imageCredit.url"
          target="_blank"
          rel="noopener noreferrer"
          class="underline underline-offset-2"
        >{{ recipe.imageCredit.author }}</a>,
        {{ recipe.imageCredit.license }}, Wikimedia Commons. Кадрировано, цвет скорректирован.
      </p>

      <section
        v-if="relatedRecipes?.length"
        class="mt-10"
      >
        <h2 class="font-serif text-2xl font-semibold">
          Смотрите также
        </h2>
        <ul class="mt-4 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3">
          <li
            v-for="related in relatedRecipes"
            :key="related.path"
          >
            <RecipeCard
              :path="related.path"
              :title="related.title"
              :category="related.category"
              :image="related.image"
              :yield="related.yield"
              :has-ingredients="(related.ingredientGroups?.length ?? 0) > 0"
            />
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>
