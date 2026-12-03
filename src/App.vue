<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { watch } from 'vue'
import { logosFull } from '@/assets/logos'
import { useTemaStore } from '@/stores/tema'

const { corDestaque } = storeToRefs(useTemaStore())

watch(
  corDestaque,
  (cor) => {
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (favicon) favicon.href = logosFull[cor]
  },
  { immediate: true },
)
</script>

<template>
  <div class="app-layout">
    <RouterView />
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  width: 100%;
}
</style>
