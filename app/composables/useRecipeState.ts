interface StoredRecipeState {
  multiplier?: number
  checkedKeys?: string[]
}

export const MIN_MULTIPLIER = 0.5
export const MAX_MULTIPLIER = 10

export function useRecipeState(slug: string) {
  const storageKey = `cook:recipe:${slug}`
  const multiplier = ref(1)
  const checkedKeys = ref<string[]>([])
  const isRestored = ref(false)

  onMounted(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) ?? '{}') as StoredRecipeState
      if (typeof stored.multiplier === 'number' && stored.multiplier >= MIN_MULTIPLIER && stored.multiplier <= MAX_MULTIPLIER) {
        multiplier.value = stored.multiplier
      }
      if (Array.isArray(stored.checkedKeys)) {
        checkedKeys.value = stored.checkedKeys.filter((key) => typeof key === 'string')
      }
    }
    catch {
      localStorage.removeItem(storageKey)
    }
    isRestored.value = true
  })

  watch([multiplier, checkedKeys], () => {
    if (!isRestored.value) {
      return
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify({ multiplier: multiplier.value, checkedKeys: checkedKeys.value }))
    }
    catch {
      // Приватный режим или переполненное хранилище: состояние просто не сохранится
    }
  }, { deep: true })

  function toggleChecked(key: string) {
    checkedKeys.value = checkedKeys.value.includes(key)
      ? checkedKeys.value.filter((checkedKey) => checkedKey !== key)
      : [...checkedKeys.value, key]
  }

  function resetChecked() {
    checkedKeys.value = []
  }

  return { multiplier, checkedKeys, toggleChecked, resetChecked }
}
