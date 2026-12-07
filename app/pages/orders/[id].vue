<script setup lang="ts">
import type { Order, OrderStatus } from '#shared/types'

const route = useRoute()
const notify = useNotify()
const { data: order, error, refresh } = await useFetch<Order>(() => `/api/orders/${route.params.id}`)
useHead({ title: () => `Order ${route.params.id} | TechStore` })

const justPlaced = computed(() => route.query.placed === '1')
const canCancel = computed(() => order.value && ['pending', 'paid'].includes(order.value.status))
const confirmCancel = ref(false)
const cancelling = ref(false)

const steps: OrderStatus[] = ['pending', 'paid', 'shipped', 'delivered']
const timeline = computed(() =>
  (order.value?.status === 'cancelled' ? order.value.history.map((h) => h.status) : steps).map((s) => ({
    status: s,
    event: order.value?.history.find((h) => h.status === s),
  })),
)

const cancelOrder = async () => {
  cancelling.value = true
  try {
    await $fetch(`/api/orders/${route.params.id}/cancel`, { method: 'POST' })
    notify.info('Order cancelled')
    confirmCancel.value = false
    await refresh()
  } catch (e) {
    notify.error(apiErrorMessage(e))
  } finally {
    cancelling.value = false
  }
}
</script>

<template>
  <v-container class="py-6" style="max-width: 1000px">
    <v-empty-state
      v-if="error"
      icon="mdi-receipt-text-remove-outline"
      headline="Order not found"
      :text="apiErrorMessage(error)"
      action-text="Go to my orders"
      data-testid="order-not-found"
      @click:action="navigateTo('/profile?tab=orders')"
    />

    <template v-else-if="order">
      <v-banner
        v-if="justPlaced"
        color="success"
        icon="mdi-check-decagram"
        lines="two"
        class="mb-6 rounded-lg"
        data-testid="order-success-banner"
      >
        <v-banner-text>
          <div class="text-title-medium font-weight-bold">Thank you for your order!</div>
          A confirmation has been sent to {{ order.customerEmail }}.
        </v-banner-text>
        <template #actions>
          <v-btn to="/" data-testid="order-continue-shopping">Continue shopping</v-btn>
        </template>
      </v-banner>

      <div class="d-flex flex-wrap align-center ga-3 mb-6">
        <h1 class="text-headline-medium font-weight-bold" data-testid="order-id">Order {{ order.id }}</h1>
        <OrderStatusChip :status="order.status" />
        <v-spacer />
        <span class="text-body-medium text-medium-emphasis" data-testid="order-date"
          >Placed on {{ formatDateTime(order.createdAt) }}</span
        >
      </div>

      <v-row>
        <v-col cols="12" md="7">
          <v-card class="mb-4">
            <v-card-title>Items</v-card-title>
            <v-list role="group" aria-label="Items" data-testid="order-items">
              <v-list-item
                v-for="item in order.items"
                :key="item.productId"
                :title="item.name"
                :subtitle="`${item.quantity} × ${formatPrice(item.price)}`"
                :to="`/products/${item.productId}`"
                data-testid="order-item"
              >
                <template #prepend>
                  <v-avatar :color="item.color" rounded
                    ><v-icon :icon="categoryIcons[item.category]" color="white"
                  /></v-avatar>
                </template>
                <template #append
                  ><span class="font-weight-medium">{{ formatPrice(item.lineTotal) }}</span></template
                >
              </v-list-item>
            </v-list>
            <v-divider />
            <v-card-text>
              <div class="d-flex justify-space-between">
                <span>Subtotal</span><span data-testid="order-subtotal">{{ formatPrice(order.subtotal) }}</span>
              </div>
              <div v-if="order.discount" class="d-flex justify-space-between text-success">
                <span>Coupon {{ order.couponCode }}</span
                ><span data-testid="order-discount">-{{ formatPrice(order.discount) }}</span>
              </div>
              <div class="d-flex justify-space-between">
                <span>Shipping</span
                ><span data-testid="order-shipping">{{
                  order.shippingCost ? formatPrice(order.shippingCost) : 'Free'
                }}</span>
              </div>
              <v-divider class="my-2" />
              <div class="d-flex justify-space-between text-title-large font-weight-bold">
                <span>Total</span><span data-testid="order-total">{{ formatPrice(order.total) }}</span>
              </div>
            </v-card-text>
          </v-card>

          <v-card>
            <v-card-title>Shipping details</v-card-title>
            <v-card-text data-testid="order-address">
              {{ order.shippingAddress.fullName }}, {{ order.shippingAddress.street }}, {{ order.shippingAddress.zip }}
              {{ order.shippingAddress.city }}, {{ order.shippingAddress.country }}<br />
              {{ deliveryOptions.find((o) => o.value === order!.deliveryMethod)?.title }} · Card ending in
              {{ order.paymentLast4 }}
              <div v-if="order.notes" class="mt-2 text-medium-emphasis">Notes: {{ order.notes }}</div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" md="5">
          <v-card>
            <v-card-title>Order status</v-card-title>
            <v-card-text>
              <v-timeline side="end" density="compact" align="start" truncate-line="both" data-testid="order-timeline">
                <v-timeline-item
                  v-for="t in timeline"
                  :key="t.status"
                  :dot-color="t.event ? statusColors[t.status] : 'grey-lighten-1'"
                  :icon="statusIcons[t.status]"
                  size="small"
                  :data-testid="`timeline-${t.status}`"
                >
                  <div class="text-capitalize font-weight-medium" :class="{ 'text-medium-emphasis': !t.event }">
                    {{ t.status }}
                  </div>
                  <div class="text-body-small text-medium-emphasis">
                    {{ t.event ? formatDateTime(t.event.date) : 'Waiting' }}
                  </div>
                </v-timeline-item>
              </v-timeline>
            </v-card-text>
            <v-card-actions v-if="canCancel">
              <v-btn
                color="error"
                variant="tonal"
                block
                prepend-icon="mdi-close"
                data-testid="cancel-order"
                @click="confirmCancel = true"
                >Cancel order</v-btn
              >
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>

      <v-dialog v-model="confirmCancel" max-width="420">
        <v-card
          title="Cancel this order?"
          text="The items go back in stock and you will not be charged."
          data-testid="cancel-order-dialog"
        >
          <v-card-actions>
            <v-spacer />
            <v-btn variant="text" data-testid="cancel-order-dismiss" @click="confirmCancel = false">Keep order</v-btn>
            <v-btn
              color="error"
              variant="flat"
              :loading="cancelling"
              data-testid="cancel-order-confirm"
              @click="cancelOrder"
              >Cancel order</v-btn
            >
          </v-card-actions>
        </v-card>
      </v-dialog>
    </template>
  </v-container>
</template>
