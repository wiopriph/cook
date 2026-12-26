<script setup lang="ts">
import type { IngredientGroup } from '#shared/recipe'

defineProps<{
  groups: IngredientGroup[]
  multiplier: number
  checkedKeys: string[]
}>()

const emit = defineEmits<{
  toggle: [key: string]
}>()
</script>

<template>
  <div class="grid gap-5">
    <section
      v-for="(group, groupIndex) in groups"
      :key="groupIndex"
    >
      <h3
        v-if="group.title"
        class="mb-1 text-sm font-medium text-muted"
      >
        {{ group.title }}
      </h3>
      <ul class="overflow-hidden rounded-2xl border border-line bg-surface">
        <li
          v-for="(item, itemIndex) in group.items"
          :key="itemIndex"
          class="border-line not-last:border-b"
        >
          <label class="flex min-h-13 cursor-pointer items-center gap-3 px-4 py-2.5">
            <input
              type="checkbox"
              class="peer sr-only"
              :checked="checkedKeys.includes(`${groupIndex}-${itemIndex}`)"
              @change="emit('toggle', `${groupIndex}-${itemIndex}`)"
            >
            <span class="grid size-5.5 shrink-0 place-items-center rounded-full border-[1.5px] border-line text-transparent transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-accent-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
              <svg
                viewBox="0 0 16 16"
                class="size-3.5"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              ><path d="M3.5 8.5l3 3 6-7" /></svg>
            </span>
            <span class="min-w-0 flex-1 transition-opacity peer-checked:line-through peer-checked:opacity-40">
              <span class="block leading-snug">{{ item.name }}</span>
              <span
                v-if="item.note"
                class="block text-sm leading-snug text-muted"
              >{{ item.note }}</span>
            </span>
            <span
              v-if="item.amount !== undefined"
              class="shrink-0 font-medium whitespace-nowrap tabular-nums transition-opacity peer-checked:opacity-40"
            >{{ formatQuantity(item, item.isScalable === false ? 1 : multiplier) }}</span>
          </label>
        </li>
      </ul>
    </section>
  </div>
</template>
