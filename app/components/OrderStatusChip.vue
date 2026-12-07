<script setup lang="ts">
import type { OrderStatus } from '#shared/types'
defineProps<{ status: OrderStatus }>()
</script>

<template>
  <v-chip
    :color="statusColors[status]"
    :prepend-icon="statusIcons[status]"
    size="small"
    variant="flat"
    class="text-capitalize"
    data-testid="order-status"
  >
    {{ status }}
  </v-chip>
</template>
