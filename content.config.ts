import { defineCollection, defineContentConfig } from '@nuxt/content'
import { recipeSchema } from './shared/recipe'

export default defineContentConfig({
  collections: {
    recipes: defineCollection({
      type: 'page',
      source: 'recipes/*.md',
      schema: recipeSchema,
    }),
  },
})
