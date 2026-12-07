<script setup lang="ts">
import { useDisplay } from 'vuetify'

const { smAndDown } = useDisplay()
useHead({ title: 'Cart | TechStore' })

const { cart, load, update, remove, clear, loading, error } = useCart()
const notify = useNotify()
const confirmClear = ref(false)

// The page opens at once and shows placeholders until the cart has loaded
const loaded = ref(false)
const loadCart = () =>
  load()
    .catch(() => undefined)
    .finally(() => (loaded.value = true))
loadCart()

const shippingEstimate = computed(() => shippingCost('standard', cart.value.subtotal))
const freeShippingProgress = computed(() => Math.min(100, (cart.value.subtotal / 100) * 100))

const changeQuantity = async (productId: number, quantity: number) => {
  if (!quantity || quantity < 1) return
  try {
    await update(productId, quantity)
  } catch (e) {
    notify.error(apiErrorMessage(e))
    await load()
  }
}

const removeItem = async (productId: number, name: string) => {
  try {
    await remove(productId)
    notify.info(`${name} removed from cart`)
  } catch (e) {
    notify.error(apiErrorMessage(e))
  }
}

const clearCart = async () => {
  await clear()
  confirmClear.value = false
  notify.info('Your cart is empty')
}
</script>

<template>
  <v-container class="py-6" style="max-width: 1200px">
    <h1 class="text-headline-medium font-weight-bold mb-6" data-testid="cart-title">Shopping cart</h1>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4" data-testid="cart-error">
      Could not load your cart.
      <v-btn variant="text" size="small" :loading="loading" data-testid="cart-retry" @click="loadCart">Retry</v-btn>
    </v-alert>

    <v-skeleton-loader
      v-if="!loaded || (loading && !cart.items.length && !error)"
      type="table-row@2, actions"
      data-testid="cart-skeleton"
    />

    <v-empty-state
      v-else-if="!cart.items.length && !error"
      icon="mdi-cart-off"
      headline="Your cart is empty"
      text="Browse the shop and add something you like."
      action-text="Continue shopping"
      data-testid="cart-empty"
      @click:action="navigateTo('/')"
    />

    <v-row v-else-if="cart.items.length">
      <v-col cols="12" md="8">
        <v-card>
          <!-- Phones: one card row per item -->
          <v-list v-if="smAndDown" lines="three" class="py-0" data-testid="cart-table">
            <template v-for="(item, i) in cart.items" :key="item.productId">
              <v-list-item :data-testid="`cart-item-${item.productId}`" class="py-3">
                <template #prepend>
                  <v-avatar :color="item.color" rounded="lg" size="48">
                    <v-icon :icon="categoryIcons[item.category]" color="white" />
                  </v-avatar>
                </template>
                <v-list-item-title class="text-wrap">
                  <NuxtLink
                    :to="`/products/${item.productId}`"
                    class="text-high-emphasis text-decoration-none font-weight-medium"
                    data-testid="cart-item-name"
                    >{{ item.name }}</NuxtLink
                  >
                </v-list-item-title>
                <v-list-item-subtitle data-testid="cart-item-price"
                  >{{ formatPrice(item.price) }} each</v-list-item-subtitle
                >
                <div class="d-flex align-center justify-space-between ga-2 mt-2">
                  <v-number-input
                    :model-value="item.quantity"
                    :min="1"
                    :max="Math.min(10, item.stock)"
                    control-variant="split"
                    density="compact"
                    hide-details
                    max-width="140"
                    :disabled="loading"
                    :aria-label="`Quantity of ${item.name}`"
                    data-testid="cart-item-quantity"
                    @update:model-value="(v: number) => changeQuantity(item.productId, v)"
                  />
                  <span class="font-weight-bold" data-testid="cart-item-total">{{ formatPrice(item.lineTotal) }}</span>
                </div>
                <template #append>
                  <v-btn
                    icon="mdi-delete-outline"
                    variant="text"
                    color="error"
                    size="small"
                    :aria-label="`Remove ${item.name}`"
                    data-testid="cart-item-remove"
                    @click="removeItem(item.productId, item.name)"
                  />
                </template>
              </v-list-item>
              <v-divider v-if="i < cart.items.length - 1" />
            </template>
          </v-list>

          <v-table v-else data-testid="cart-table">
            <thead>
              <tr>
                <th>Product</th>
                <th class="text-right">Price</th>
                <th class="text-center" style="width: 170px">Quantity</th>
                <th class="text-right">Total</th>
                <th />
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in cart.items" :key="item.productId" :data-testid="`cart-item-${item.productId}`">
                <td class="py-3">
                  <div class="d-flex align-center ga-3">
                    <v-avatar :color="item.color" rounded="lg" size="48">
                      <v-icon :icon="categoryIcons[item.category]" color="white" />
                    </v-avatar>
                    <NuxtLink
                      :to="`/products/${item.productId}`"
                      class="text-high-emphasis text-decoration-none font-weight-medium"
                      data-testid="cart-item-name"
                      >{{ item.name }}</NuxtLink
                    >
                  </div>
                </td>
                <td class="text-right" data-testid="cart-item-price">{{ formatPrice(item.price) }}</td>
                <td>
                  <v-number-input
                    :model-value="item.quantity"
                    :min="1"
                    :max="Math.min(10, item.stock)"
                    control-variant="split"
                    density="compact"
                    hide-details
                    :disabled="loading"
                    :aria-label="`Quantity of ${item.name}`"
                    data-testid="cart-item-quantity"
                    @update:model-value="(v: number) => changeQuantity(item.productId, v)"
                  />
                </td>
                <td class="text-right font-weight-bold" data-testid="cart-item-total">
                  {{ formatPrice(item.lineTotal) }}
                </td>
                <td>
                  <v-btn
                    icon="mdi-delete-outline"
                    variant="text"
                    color="error"
                    size="small"
                    :aria-label="`Remove ${item.name}`"
                    data-testid="cart-item-remove"
                    @click="removeItem(item.productId, item.name)"
                  />
                </td>
              </tr>
            </tbody>
          </v-table>
          <v-divider />
          <v-card-actions>
            <v-btn to="/" prepend-icon="mdi-arrow-left" variant="text" data-testid="continue-shopping"
              >Continue shopping</v-btn
            >
            <v-spacer />
            <v-btn
              color="error"
              variant="text"
              prepend-icon="mdi-cart-remove"
              data-testid="clear-cart"
              @click="confirmClear = true"
              >Clear cart</v-btn
            >
          </v-card-actions>
        </v-card>
      </v-col>

      <v-col cols="12" md="4">
        <v-card data-testid="cart-summary">
          <v-card-title>Order summary</v-card-title>
          <v-card-text>
            <div class="d-flex justify-space-between mb-2">
              <span>Items ({{ cart.itemCount }})</span>
              <span data-testid="summary-subtotal">{{ formatPrice(cart.subtotal) }}</span>
            </div>
            <div class="d-flex justify-space-between mb-4">
              <span>Estimated shipping</span>
              <span data-testid="summary-shipping">{{
                shippingEstimate === 0 ? 'Free' : formatPrice(shippingEstimate)
              }}</span>
            </div>
            <v-alert
              v-if="cart.subtotal < 100"
              type="info"
              variant="tonal"
              density="compact"
              class="mb-2"
              data-testid="free-shipping-hint"
            >
              Add {{ formatPrice(100 - cart.subtotal) }} more for free standard shipping.
            </v-alert>
            <v-progress-linear
              :model-value="freeShippingProgress"
              aria-label="Progress to free shipping"
              color="success"
              height="6"
              rounded
              class="mb-4"
            />
            <v-divider class="mb-4" />
            <div class="d-flex justify-space-between text-title-large font-weight-bold">
              <span>Total</span>
              <span data-testid="summary-total">{{ formatPrice(cart.subtotal + shippingEstimate) }}</span>
            </div>
            <div class="text-body-small text-medium-emphasis mt-1">Coupons can be applied at checkout.</div>
          </v-card-text>
          <v-card-actions class="px-4 pb-4">
            <v-btn
              to="/checkout"
              color="primary"
              size="large"
              block
              variant="flat"
              append-icon="mdi-arrow-right"
              data-testid="checkout-button"
              >Go to checkout</v-btn
            >
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="confirmClear" max-width="400">
      <v-card title="Clear cart?" text="All items will be removed from your cart." data-testid="clear-cart-dialog">
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" data-testid="clear-cart-cancel" @click="confirmClear = false">Cancel</v-btn>
          <v-btn color="error" variant="flat" data-testid="clear-cart-confirm" @click="clearCart">Clear</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>
