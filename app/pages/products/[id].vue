<script setup lang="ts">
import type { Product, Review } from '#shared/types'

type ProductDetail = Product & { related: Product[] }

const route = useRoute()
const { add } = useCart()
const notify = useNotify()

const { data: product, error, refresh } = await useFetch<ProductDetail>(() => `/api/products/${route.params.id}`)
useHead({ title: () => (product.value ? `${product.value.name} | TechStore` : 'Product | TechStore') })

const quantity = ref(1)
const tab = ref('description')
const adding = ref(false)
const breadcrumbs = computed(() => [
  { title: 'Shop', to: '/' },
  { title: product.value?.category ?? '', to: { path: '/', query: { category: product.value?.category } } },
  { title: product.value?.name ?? '', disabled: true },
])

const maxQuantity = computed(() => Math.min(10, product.value?.stock ?? 0))

const addToCart = async () => {
  if (!product.value) return
  adding.value = true
  try {
    await add(product.value.id, quantity.value)
    notify.success(`${quantity.value} × ${product.value.name} added to cart`)
  } catch (e) {
    notify.error(apiErrorMessage(e))
  } finally {
    adding.value = false
  }
}

// Review form
const reviewDialog = ref(false)
const reviewForm = ref()
const review = reactive({ rating: 0, comment: '' })
const savingReview = ref(false)

const submitReview = async () => {
  const { valid } = await reviewForm.value.validate()
  if (!valid || !product.value) return
  savingReview.value = true
  try {
    await $fetch<Review>(`/api/products/${product.value.id}/reviews`, { method: 'POST', body: { ...review } })
    notify.success('Thanks for your review!')
    reviewDialog.value = false
    review.rating = 0
    review.comment = ''
    await refresh()
    tab.value = 'reviews'
  } catch (e) {
    notify.error(apiErrorMessage(e))
  } finally {
    savingReview.value = false
  }
}

const ratingBreakdown = computed(() => {
  const reviews = product.value?.reviews ?? []
  return [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => r.rating === stars).length
    return { stars, count, percent: reviews.length ? (count / reviews.length) * 100 : 0 }
  })
})
</script>

<template>
  <v-container class="py-6" style="max-width: 1280px">
    <v-empty-state
      v-if="error"
      icon="mdi-package-variant-remove"
      headline="Product not found"
      :text="apiErrorMessage(error, 'This product does not exist.')"
      action-text="Back to shop"
      to="/"
      data-testid="product-not-found"
      @click:action="navigateTo('/')"
    />

    <template v-else-if="product">
      <v-breadcrumbs :items="breadcrumbs" class="px-0 text-capitalize" data-testid="breadcrumbs">
        <template #divider><v-icon icon="mdi-chevron-right" /></template>
      </v-breadcrumbs>

      <v-row>
        <v-col cols="12" md="6">
          <v-card>
            <ProductImage :category="product.category" :color="product.color" :height="400" :icon-size="160">
              <v-chip
                v-if="product.discount"
                color="error"
                variant="flat"
                class="position-absolute"
                style="top: 16px; left: 16px"
                data-testid="detail-discount"
              >
                Save {{ product.discount }}%
              </v-chip>
            </ProductImage>
          </v-card>
        </v-col>

        <v-col cols="12" md="6">
          <div class="text-label-large text-uppercase text-medium-emphasis" data-testid="detail-brand">
            {{ product.brand }}
          </div>
          <h1 class="text-headline-medium font-weight-bold mb-2" data-testid="detail-name">{{ product.name }}</h1>
          <div class="d-flex flex-wrap align-center ga-2 mb-4">
            <v-rating
              :model-value="product.rating"
              half-increments
              readonly
              density="compact"
              color="amber"
              data-testid="detail-rating"
            />
            <span class="text-body-medium">{{ product.rating.toFixed(1) }}</span>
            <span class="text-body-medium text-medium-emphasis">({{ product.reviewCount }} reviews)</span>
            <v-chip size="x-small" variant="outlined" class="ml-2" data-testid="detail-sku"
              >SKU {{ product.sku }}</v-chip
            >
          </div>

          <PriceTag :price="product.price" :discount="product.discount" size="large" class="mb-4" />
          <StockChip :stock="product.stock" class="mb-4" />

          <p class="text-body-large mb-6" data-testid="detail-description">{{ product.description }}</p>

          <div class="d-flex flex-wrap align-center ga-3 mb-4">
            <v-number-input
              v-model="quantity"
              :min="1"
              :max="Math.max(1, maxQuantity)"
              :disabled="product.stock <= 0"
              control-variant="split"
              label="Quantity"
              hide-details
              max-width="180"
              data-testid="detail-quantity"
            />
            <v-btn
              color="primary"
              size="x-large"
              prepend-icon="mdi-cart-plus"
              :disabled="product.stock <= 0"
              :loading="adding"
              data-testid="detail-add-to-cart"
              @click="addToCart"
            >
              Add to cart
            </v-btn>
            <WishlistButton :product="product" variant="tonal" data-testid="detail-wishlist" />
          </div>

          <v-expansion-panels variant="accordion" data-testid="detail-info-panels">
            <v-expansion-panel title="Shipping" data-testid="panel-shipping">
              <v-expansion-panel-text>
                <v-list density="compact" class="py-0">
                  <v-list-item
                    v-for="o in deliveryOptions"
                    :key="o.value"
                    :prepend-icon="o.icon"
                    :title="o.title"
                    :subtitle="o.subtitle"
                  />
                </v-list>
              </v-expansion-panel-text>
            </v-expansion-panel>
            <v-expansion-panel title="Returns and warranty" data-testid="panel-returns">
              <v-expansion-panel-text
                >Free returns within 30 days. Every product has a 2-year warranty.</v-expansion-panel-text
              >
            </v-expansion-panel>
          </v-expansion-panels>
        </v-col>
      </v-row>

      <!-- Tabs: description, specs, reviews -->
      <v-card class="mt-8">
        <v-tabs v-model="tab" color="primary" data-testid="detail-tabs">
          <v-tab value="description" data-testid="tab-description">Description</v-tab>
          <v-tab value="specs" data-testid="tab-specs">Specifications</v-tab>
          <v-tab value="reviews" data-testid="tab-reviews">Reviews ({{ product.reviewCount }})</v-tab>
        </v-tabs>
        <v-divider />
        <v-tabs-window v-model="tab">
          <v-tabs-window-item value="description" class="pa-6">
            <p class="text-body-large mb-4">{{ product.description }}</p>
            <div class="d-flex flex-wrap ga-2">
              <v-chip
                v-for="t in product.tags"
                :key="t"
                size="small"
                prepend-icon="mdi-tag-outline"
                data-testid="detail-tag"
                >{{ t }}</v-chip
              >
            </div>
          </v-tabs-window-item>

          <v-tabs-window-item value="specs" class="pa-6">
            <v-table density="comfortable" data-testid="specs-table">
              <tbody>
                <tr v-for="(value, key) in product.specs" :key="key">
                  <th class="font-weight-medium" style="width: 40%">{{ key }}</th>
                  <td>{{ value }}</td>
                </tr>
              </tbody>
            </v-table>
          </v-tabs-window-item>

          <v-tabs-window-item value="reviews" class="pa-6">
            <v-row>
              <v-col cols="12" md="4">
                <div class="text-display-small font-weight-bold" data-testid="reviews-average">
                  {{ product.rating.toFixed(1) }}
                </div>
                <v-rating :model-value="product.rating" half-increments readonly color="amber" density="compact" />
                <div class="text-body-medium text-medium-emphasis mb-4">{{ product.reviewCount }} reviews</div>
                <div v-for="row in ratingBreakdown" :key="row.stars" class="d-flex align-center ga-2 mb-1">
                  <span class="text-body-small" style="width: 48px">{{ row.stars }} stars</span>
                  <v-progress-linear
                    :model-value="row.percent"
                    :aria-label="`${row.stars} stars`"
                    color="amber"
                    height="8"
                    rounded
                  />
                  <span class="text-body-small" style="width: 20px">{{ row.count }}</span>
                </div>
                <v-btn
                  class="mt-4"
                  color="primary"
                  variant="tonal"
                  prepend-icon="mdi-pencil"
                  data-testid="write-review"
                  @click="reviewDialog = true"
                  >Write a review</v-btn
                >
              </v-col>
              <v-col cols="12" md="8">
                <v-list lines="three" data-testid="reviews-list">
                  <template v-for="(r, i) in product.reviews" :key="i">
                    <v-list-item data-testid="review-item">
                      <template #prepend>
                        <v-avatar color="secondary" size="40">{{ r.author.charAt(0) }}</v-avatar>
                      </template>
                      <v-list-item-title class="d-flex align-center ga-2">
                        {{ r.author }}
                        <v-rating :model-value="r.rating" readonly density="compact" size="x-small" color="amber" />
                      </v-list-item-title>
                      <v-list-item-subtitle>{{ formatDate(r.date) }}</v-list-item-subtitle>
                      <p class="text-body-medium mt-1">{{ r.comment }}</p>
                    </v-list-item>
                    <v-divider v-if="i < product.reviews.length - 1" inset role="presentation" />
                  </template>
                </v-list>
              </v-col>
            </v-row>
          </v-tabs-window-item>
        </v-tabs-window>
      </v-card>

      <!-- Related products -->
      <template v-if="product.related.length">
        <h2 class="text-title-large font-weight-bold mt-10 mb-4">You may also like</h2>
        <v-row data-testid="related-products">
          <v-col v-for="p in product.related" :key="p.id" cols="12" sm="6" md="3">
            <ProductCard :product="p" />
          </v-col>
        </v-row>
      </template>

      <!-- Review dialog -->
      <v-dialog v-model="reviewDialog" max-width="520" data-testid="review-dialog">
        <v-card title="Write a review" :subtitle="product.name">
          <v-form ref="reviewForm" @submit.prevent="submitReview">
            <v-card-text>
              <v-input
                :model-value="review.rating"
                :rules="[(v: number) => v > 0 || 'Please choose a rating']"
                data-testid="review-rating-input"
              >
                <v-rating v-model="review.rating" hover color="amber" size="large" data-testid="review-rating" />
              </v-input>
              <v-textarea
                v-model="review.comment"
                label="Your review"
                counter="500"
                rows="4"
                auto-grow
                :rules="[
                  required('Review'),
                  minLength(5, 'Review'),
                  (v: string) => v.length <= 500 || 'Review must be at most 500 characters',
                ]"
                data-testid="review-comment"
              />
            </v-card-text>
            <v-card-actions>
              <v-spacer />
              <v-btn variant="text" data-testid="review-cancel" @click="reviewDialog = false">Cancel</v-btn>
              <v-btn type="submit" color="primary" variant="flat" :loading="savingReview" data-testid="review-submit"
                >Submit</v-btn
              >
            </v-card-actions>
          </v-form>
        </v-card>
      </v-dialog>
    </template>
  </v-container>
</template>
