<script setup lang="ts">
const props = defineProps<{ stock: number }>()
const state = computed(() => {
  if (props.stock <= 0) return { text: 'Out of stock', color: 'error', icon: 'mdi-close-circle-outline' }
  if (props.stock <= 3) return { text: `Only ${props.stock} left`, color: 'warning', icon: 'mdi-alert-outline' }
  return { text: 'In stock', color: 'success', icon: 'mdi-check-circle-outline' }
})
</script>

<template>
  <v-chip :color="state.color" :prepend-icon="state.icon" size="small" variant="tonal" data-testid="stock-status">{{
    state.text
  }}</v-chip>
</template>
