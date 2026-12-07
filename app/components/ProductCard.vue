<script setup lang="ts">
import { useDisplay } from 'vuetify'
import type { Product } from '#shared/types'

const props = defineProps<{ product: Product; view?: 'grid' | 'list' }>()
// List view needs a wide row, so phones always get the grid card
const { xs } = useDisplay()
const layout = computed(() => (props.view === 'list' && !xs.value ? 'list' : 'grid'))
const { add } = useCart()
const notify = useNotify()
const adding = ref(false)

const addToCart = async () => {
  adding.value = true
  try {
    await add(props.product.id)
    notify.success(`${props.product.name} added to cart`)
  } catch (e) {
    notify.error(apiErrorMessage(e))
  } finally {
    adding.value = false
  }
}
</script>

<template>
  <v-card
    class="product-card h-100 d-flex"
    :class="layout === 'list' ? 'flex-row' : 'flex-column'"
    hover
    :data-testid="`product-card-${product.id}`"
    data-test-name="product-card"
  >
    <NuxtLink
      :to="`/products/${product.id}`"
      class="d-block text-decoration-none"
      :style="layout === 'list' ? 'width: 220px; flex-shrink: 0' : ''"
      :aria-label="product.featured ? `Featured ${product.name}` : product.name"
    >
      <ProductImage :category="product.category" :color="product.color" :height="layout === 'list' ? '100%' : 160">
        <v-chip
          v-if="product.featured"
          color="accent"
          size="small"
          variant="flat"
          prepend-icon="mdi-star"
          class="position-absolute"
          style="top: 10px; left: 10px"
          data-testid="featured-badge"
          >Featured</v-chip
        >
      </ProductImage>
    </NuxtLink>

    <WishlistButton
      :product="product"
      size="small"
      variant="elevated"
      class="above-stretched-link position-absolute"
      style="top: 10px; right: 10px"
    />

    <div class="d-flex flex-column flex-grow-1">
      <v-card-item>
        <v-card-subtitle class="text-uppercase text-label-small" data-testid="product-brand">{{
          product.brand
        }}</v-card-subtitle>
        <v-card-title class="text-title-medium text-wrap">
          <NuxtLink
            :to="`/products/${product.id}`"
            class="stretched-link text-high-emphasis text-decoration-none"
            data-testid="product-name"
            >{{ product.name }}</NuxtLink
          >
        </v-card-title>
      </v-card-item>

      <v-card-text class="pt-0 flex-grow-1">
        <div class="d-flex align-center ga-1 mb-2">
          <v-rating
            :model-value="product.rating"
            half-increments
            readonly
            density="compact"
            size="small"
            color="amber"
            data-testid="product-rating"
          />
          <span class="text-body-small text-medium-emphasis"
            >{{ product.rating.toFixed(1) }} ({{ product.reviewCount }})</span
          >
        </div>
        <p v-if="layout === 'list'" class="text-body-medium text-medium-emphasis mb-2 line-clamp-2">
          {{ product.description }}
        </p>
        <PriceTag :price="product.price" :discount="product.discount" />
      </v-card-text>

      <v-card-actions class="px-4 pb-4 d-flex justify-space-between">
        <StockChip :stock="product.stock" />
        <v-btn
          class="above-stretched-link"
          color="primary"
          variant="flat"
          prepend-icon="mdi-cart-plus"
          :loading="adding"
          :disabled="product.stock <= 0"
          data-testid="add-to-cart"
          @click="addToCart"
        >
          Add to cart
        </v-btn>
      </v-card-actions>
    </div>
  </v-card>
</template>
