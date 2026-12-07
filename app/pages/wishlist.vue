<script setup lang="ts">
useHead({ title: 'Wishlist | TechStore' })

const { wishlist, load } = useWishlist()

await load().catch(() => undefined)
</script>

<template>
  <v-container class="py-6" style="max-width: 1280px">
    <div class="d-flex align-center ga-3 mb-6">
      <h1 class="text-headline-medium font-weight-bold" data-testid="wishlist-title">Wishlist</h1>
      <v-chip v-if="wishlist.itemCount" size="small" data-testid="wishlist-count"
        >{{ wishlist.itemCount }} {{ wishlist.itemCount === 1 ? 'product' : 'products' }}</v-chip
      >
    </div>

    <v-empty-state
      v-if="!wishlist.items.length"
      icon="mdi-heart-outline"
      headline="Your wishlist is empty"
      text="Press the heart on a product to save it for later."
      action-text="Browse the shop"
      data-testid="wishlist-empty"
      @click:action="navigateTo('/')"
    />

    <v-row v-else data-testid="wishlist-grid">
      <v-col v-for="product in wishlist.items" :key="product.id" cols="12" sm="6" md="4" lg="3">
        <ProductCard :product="product" />
      </v-col>
    </v-row>
  </v-container>
</template>
