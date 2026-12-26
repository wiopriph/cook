import { z } from 'zod'

export const CATEGORIES = [
  { id: 'desserts', label: 'Десерты' },
  { id: 'baking', label: 'Выпечка' },
  { id: 'mains', label: 'Основные блюда' },
  { id: 'soups', label: 'Супы' },
  { id: 'sauces', label: 'Соусы' },
  { id: 'meat-fish', label: 'Мясо и рыба' },
  { id: 'preserves', label: 'Заготовки' },
] as const

export type CategoryId = (typeof CATEGORIES)[number]['id']

const categoryIds = CATEGORIES.map((category) => category.id) as [CategoryId, ...CategoryId[]]

export const quantitySchema = z.object({
  amount: z.number().positive(),
  amountMax: z.number().positive().optional(),
  unit: z.string().min(1),
}).strict()

export const imageCreditSchema = z.object({
  author: z.string().min(1),
  license: z.string().min(1),
  url: z.url(),
}).strict()

export const ingredientSchema = z.object({
  name: z.string().min(1),
  amount: z.number().positive().optional(),
  amountMax: z.number().positive().optional(),
  unit: z.string().optional(),
  note: z.string().optional(),
  isScalable: z.boolean().optional(),
}).strict()

export const ingredientGroupSchema = z.object({
  title: z.string().optional(),
  items: z.array(ingredientSchema).min(1),
}).strict()

// Поля, которые рецепт задает во frontmatter; title и description приходят из page-коллекции.
export const recipeFields = {
  category: z.enum(categoryIds),
  // Путь без размера и расширения: "/recipes/syrniki" -> /recipes/syrniki-640.webp, -1280.webp
  image: z.string().startsWith('/').optional(),
  imageCredit: imageCreditSchema.optional(),
  yield: quantitySchema.optional(),
  timeActive: z.string().optional(),
  timeTotal: z.string().optional(),
  ingredientGroups: z.array(ingredientGroupSchema).optional(),
  tips: z.array(z.string().min(1)).optional(),
  sources: z.array(z.url()).optional(),
  related: z.array(z.string().min(1)).optional(),
}

export const recipeSchema = z.object(recipeFields)

export const recipeFrontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  ...recipeFields,
})

export type Quantity = z.infer<typeof quantitySchema>
export type Ingredient = z.infer<typeof ingredientSchema>
export type IngredientGroup = z.infer<typeof ingredientGroupSchema>

export const SITE_URL = 'https://cook.korotaev.es'

export const IMAGE_WIDTHS = [640, 1280] as const

export function imageUrl(image: string, width: (typeof IMAGE_WIDTHS)[number]): string {
  return `${image}-${width}.webp`
}

export function categoryLabel(id: string): string {
  return CATEGORIES.find((category) => category.id === id)?.label ?? id
}
