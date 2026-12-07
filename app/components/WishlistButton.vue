<script setup lang="ts">
import type { Product } from '#shared/types'

const props = defineProps<{ product: Product }>()
const { has, toggle } = useWishlist()
const notify = useNotify()
const saving = ref(false)

const saved = computed(() => has(props.product.id))
const label = computed(() =>
  saved.value ? `Remove ${props.product.name} from wishlist` : `Add ${props.product.name} to wishlist`,
)

const onClick = async () => {
  saving.value = true
  try {
    const added = await toggle(props.product.id)
    notify.info(`${props.product.name} ${added ? 'added to' : 'removed from'} wishlist`)
  } catch (e) {
    notify.error(apiErrorMessage(e))
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <v-btn
    :icon="saved ? 'mdi-heart' : 'mdi-heart-outline'"
    :color="saved ? 'error' : undefined"
    :loading="saving"
    :aria-label="label"
    data-testid="wishlist-toggle"
    @click="onClick"
  />
</template>
