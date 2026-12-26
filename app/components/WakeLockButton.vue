<script setup lang="ts">
const isSupported = ref(false)
const isActive = ref(false)
let sentinel: WakeLockSentinel | null = null

async function acquire() {
  try {
    sentinel = await navigator.wakeLock.request('screen')
    sentinel.addEventListener('release', () => {
      sentinel = null
    })
  }
  catch {
    // Браузер может отказать, например при низком заряде
    isActive.value = false
  }
}

async function toggle() {
  isActive.value = !isActive.value
  if (isActive.value) {
    await acquire()
  }
  else {
    await sentinel?.release()
  }
}

// Блокировка снимается при сворачивании вкладки, поэтому берем ее заново
function onVisibilityChange() {
  if (isActive.value && !sentinel && document.visibilityState === 'visible') {
    void acquire()
  }
}

onMounted(() => {
  isSupported.value = 'wakeLock' in navigator
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', onVisibilityChange)
  void sentinel?.release()
})
</script>

<template>
  <button
    v-if="isSupported"
    type="button"
    role="switch"
    :aria-checked="isActive"
    class="flex w-full items-center justify-between gap-4 rounded-2xl border border-line bg-surface px-4 py-3.5 text-left"
    @click="toggle"
  >
    <span>
      <span class="block font-medium">Не гасить экран</span>
      <span class="block text-sm text-muted">Пока открыт рецепт</span>
    </span>
    <span
      class="relative h-7 w-12 shrink-0 rounded-full transition-colors"
      :class="isActive ? 'bg-accent' : 'bg-line'"
    >
      <span
        class="absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow-sm transition-transform"
        :class="isActive ? 'translate-x-5' : ''"
      />
    </span>
  </button>
</template>
