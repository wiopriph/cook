import tailwindcss from '@tailwindcss/vite'
import { findQtyErrors } from './shared/qty'
import { recipeFrontmatterSchema } from './shared/recipe'

const invalidRecipes: string[] = []

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@nuxt/content', '@nuxt/fonts'],
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'Рецепты',
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#faf6f0', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#161311', media: '(prefers-color-scheme: dark)' },
      ],
    },
  },
  content: {
    experimental: { sqliteConnector: 'native' },
    renderer: { anchorLinks: false },
  },
  fonts: {
    families: [
      { name: 'Onest', provider: 'google', weights: [400, 500, 600], subsets: ['cyrillic', 'latin'] },
      { name: 'Lora', provider: 'google', weights: [500, 600], subsets: ['cyrillic', 'latin'] },
    ],
  },
  nitro: {
    prerender: { crawlLinks: true, routes: ['/'] },
  },
  hooks: {
    // Nuxt Content frontmatter не валидирует, а ошибку из хука глотает и пропускает файл,
    // поэтому копим ошибки и роняем сборку в build:before.
    'content:file:afterParse': ({ file, content, collection }) => {
      if (collection.name !== 'recipes') {
        return
      }
      const result = recipeFrontmatterSchema.safeParse(content)
      const details = result.success
        ? findQtyErrors(String(file.body ?? ''), result.data.ingredientGroups ?? [])
        : result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      if (details.length > 0) {
        const message = `Некорректный рецепт ${file.path}:\n${details.map((detail) => `  ${detail}`).join('\n')}`
        invalidRecipes.push(message)
        throw new Error(message)
      }
    },
    'build:before': () => {
      if (invalidRecipes.length > 0 && process.env.NODE_ENV !== 'development') {
        throw new Error(invalidRecipes.join('\n\n'))
      }
    },
  },
})
