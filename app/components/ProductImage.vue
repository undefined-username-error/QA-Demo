<script setup lang="ts">
import type { Category } from '#shared/types'

// Products have no photos: each one gets a coloured gradient with its category icon,
// which keeps the app offline-friendly.
const props = withDefaults(
  defineProps<{ category: Category; color: string; height?: number | string; iconSize?: number }>(),
  {
    height: 180,
    iconSize: 72,
  },
)
const background = computed(
  () => `linear-gradient(135deg, ${props.color} 0%, ${props.color}99 60%, ${props.color}55 100%)`,
)
</script>

<template>
  <v-sheet
    :height="height"
    class="d-flex align-center justify-center position-relative"
    :style="{ background }"
    data-testid="product-image"
  >
    <v-icon :icon="categoryIcons[category]" :size="iconSize" color="white" style="opacity: 0.92" />
    <slot />
  </v-sheet>
</template>
