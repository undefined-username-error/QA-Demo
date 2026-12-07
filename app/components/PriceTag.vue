<script setup lang="ts">
withDefaults(defineProps<{ price: number; discount: number; size?: 'small' | 'large' }>(), { size: 'small' })
</script>

<template>
  <div class="d-flex align-baseline ga-2 flex-wrap" data-testid="price-tag">
    <span
      :class="size === 'large' ? 'text-headline-medium' : 'text-title-large'"
      class="font-weight-bold text-primary"
      data-testid="price-current"
    >
      {{ formatPrice(discountedPrice({ price, discount })) }}
    </span>
    <template v-if="discount > 0">
      <span class="text-body-medium text-medium-emphasis text-decoration-line-through" data-testid="price-original">{{
        formatPrice(price)
      }}</span>
      <v-chip color="error" size="x-small" label variant="flat" data-testid="price-discount">-{{ discount }}%</v-chip>
    </template>
  </div>
</template>
