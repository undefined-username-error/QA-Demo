<script setup lang="ts">
import { useDisplay } from 'vuetify'
import type { Address, Coupon, DeliveryMethod, Order } from '#shared/types'

useHead({ title: 'Checkout | TechStore' })

const { smAndDown } = useDisplay()

const { user, logout } = useAuth()
const { cart, load } = useCart()
const notify = useNotify()

await load().catch(() => undefined)
if (!cart.value.items.length) await navigateTo('/cart')

const step = ref(1)
const addressForm = ref()
const paymentForm = ref()

const address = reactive<Address>({
  fullName: user.value?.address?.fullName ?? `${user.value?.firstName ?? ''} ${user.value?.lastName ?? ''}`.trim(),
  street: user.value?.address?.street ?? '',
  city: user.value?.address?.city ?? '',
  zip: user.value?.address?.zip ?? '',
  country: user.value?.address?.country ?? 'United States',
  phone: user.value?.address?.phone ?? user.value?.phone ?? '',
})
const countries = [
  'United States',
  'Canada',
  'United Kingdom',
  'Germany',
  'France',
  'Poland',
  'Ukraine',
  'Spain',
  'Italy',
  'Netherlands',
]

const deliveryMethod = ref<DeliveryMethod>('standard')
const payment = reactive({ cardholder: '', cardNumber: '', expiry: '', cvc: '' })
const notes = ref('')
const acceptTerms = ref(false)

// Coupon
const couponInput = ref('')
const coupon = ref<Coupon | null>(null)
const couponError = ref('')
const checkingCoupon = ref(false)

/** The session can end while the page is open. Then the user logs in again and comes back here. */
const logInAgain = (e: unknown) => {
  const expired = isUnauthorized(e)
  if (expired) logout('/checkout')
  return expired
}

const applyCoupon = async () => {
  couponError.value = ''
  if (!couponInput.value.trim()) return
  checkingCoupon.value = true
  try {
    coupon.value = await $fetch<Coupon>('/api/coupons/validate', { method: 'POST', body: { code: couponInput.value } })
    notify.success(`Coupon ${coupon.value.code} applied`)
  } catch (e) {
    if (logInAgain(e)) return
    coupon.value = null
    couponError.value = apiErrorMessage(e)
  } finally {
    checkingCoupon.value = false
  }
}
const removeCoupon = () => {
  coupon.value = null
  couponInput.value = ''
}

const discount = computed(() => couponDiscount(cart.value.subtotal, coupon.value))
const shipping = computed(() => shippingCost(deliveryMethod.value, cart.value.subtotal - discount.value))
const total = computed(() => orderTotal(cart.value.subtotal, discount.value, shipping.value))

const next = async (form: { validate: () => Promise<{ valid: boolean }> } | undefined) => {
  if (form) {
    const { valid } = await form.validate()
    if (!valid) return
  }
  step.value++
}

const placing = ref(false)
const orderError = ref('')

const placeOrder = async () => {
  orderError.value = ''
  placing.value = true
  try {
    const order = await $fetch<Order>('/api/orders', {
      method: 'POST',
      body: {
        shippingAddress: { ...address },
        deliveryMethod: deliveryMethod.value,
        payment: { ...payment },
        couponCode: coupon.value?.code,
        notes: notes.value,
      },
    })
    await load()
    notify.success(`Order ${order.id} placed!`)
    await navigateTo(`/orders/${order.id}?placed=1`)
  } catch (e) {
    if (logInAgain(e)) return
    orderError.value = apiErrorMessage(e)
  } finally {
    placing.value = false
  }
}
</script>

<template>
  <v-container class="py-6" style="max-width: 1200px">
    <h1 class="text-headline-medium font-weight-bold mb-6" data-testid="checkout-title">Checkout</h1>

    <v-row>
      <v-col cols="12" md="8">
        <v-stepper
          v-model="step"
          :items="['Shipping', 'Delivery', 'Payment', 'Review']"
          :mobile="smAndDown"
          hide-actions
          alt-labels
          data-testid="checkout-stepper"
        >
          <!-- Step 1: address -->
          <template #item.1>
            <v-form ref="addressForm" data-testid="address-form" @submit.prevent="next(addressForm)">
              <div class="text-title-medium mb-4">Shipping address</div>
              <v-row density="compact">
                <v-col cols="12">
                  <v-text-field
                    v-model="address.fullName"
                    label="Full name"
                    prepend-inner-icon="mdi-account-outline"
                    :rules="[required('Full name'), minLength(2, 'Full name')]"
                    data-testid="address-full-name"
                  />
                </v-col>
                <v-col cols="12">
                  <v-text-field
                    v-model="address.street"
                    label="Street address"
                    prepend-inner-icon="mdi-home-outline"
                    :rules="[required('Street'), minLength(3, 'Street')]"
                    data-testid="address-street"
                  />
                </v-col>
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="address.city"
                    label="City"
                    :rules="[required('City'), minLength(2, 'City')]"
                    data-testid="address-city"
                  />
                </v-col>
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="address.zip"
                    label="ZIP / postal code"
                    :rules="[required('ZIP code'), zip]"
                    data-testid="address-zip"
                  />
                </v-col>
                <v-col cols="12" sm="6">
                  <v-autocomplete
                    v-model="address.country"
                    :items="countries"
                    label="Country"
                    :rules="[required('Country')]"
                    data-testid="address-country"
                  />
                </v-col>
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="address.phone"
                    label="Phone"
                    prepend-inner-icon="mdi-phone-outline"
                    :rules="[required('Phone'), phone]"
                    data-testid="address-phone"
                  />
                </v-col>
              </v-row>
              <div class="d-flex justify-end mt-2">
                <v-btn type="submit" color="primary" append-icon="mdi-arrow-right" data-testid="address-next"
                  >Continue</v-btn
                >
              </div>
            </v-form>
          </template>

          <!-- Step 2: delivery -->
          <template #item.2>
            <div class="text-title-medium mb-4">Delivery method</div>
            <v-radio-group v-model="deliveryMethod" data-testid="delivery-method">
              <v-card
                v-for="o in deliveryOptions"
                :key="o.value"
                variant="outlined"
                class="mb-2"
                :color="deliveryMethod === o.value ? 'primary' : undefined"
                @click="deliveryMethod = o.value"
              >
                <v-card-text class="d-flex align-center ga-3 py-2">
                  <v-radio :value="o.value" :aria-label="o.title" :data-testid="`delivery-${o.value}`" />
                  <v-icon :icon="o.icon" />
                  <div class="flex-grow-1">
                    <div class="font-weight-medium text-high-emphasis">{{ o.title }}</div>
                    <div class="text-body-small text-medium-emphasis">{{ o.subtitle }}</div>
                  </div>
                  <span class="font-weight-bold text-high-emphasis">{{
                    shippingCost(o.value, cart.subtotal - discount) === 0
                      ? 'Free'
                      : formatPrice(shippingCost(o.value, cart.subtotal - discount))
                  }}</span>
                </v-card-text>
              </v-card>
            </v-radio-group>
            <v-textarea
              v-model="notes"
              label="Delivery notes (optional)"
              rows="2"
              counter="300"
              :rules="[(v: string) => v.length <= 300 || 'Notes must be at most 300 characters']"
              data-testid="delivery-notes"
            />
            <div class="d-flex justify-space-between mt-2">
              <v-btn variant="text" prepend-icon="mdi-arrow-left" data-testid="delivery-back" @click="step--"
                >Back</v-btn
              >
              <v-btn color="primary" append-icon="mdi-arrow-right" data-testid="delivery-next" @click="step++"
                >Continue</v-btn
              >
            </div>
          </template>

          <!-- Step 3: payment -->
          <template #item.3>
            <v-form ref="paymentForm" data-testid="payment-form" @submit.prevent="next(paymentForm)">
              <div class="text-title-medium mb-2">Payment</div>
              <v-alert
                type="info"
                variant="tonal"
                density="compact"
                class="mb-4"
                icon="mdi-information-outline"
                data-testid="test-cards-hint"
              >
                Demo only, no real payment. Use <code>4242 4242 4242 4242</code> to pay, or
                <code>4000 0000 0000 0002</code> to see a declined card.
              </v-alert>
              <v-text-field
                v-model="payment.cardholder"
                label="Name on card"
                prepend-inner-icon="mdi-account-outline"
                :rules="[required('Name on card')]"
                data-testid="payment-cardholder"
              />
              <v-text-field
                :model-value="payment.cardNumber"
                label="Card number"
                prepend-inner-icon="mdi-credit-card-outline"
                inputmode="numeric"
                maxlength="23"
                :rules="[cardNumber]"
                data-testid="payment-card-number"
                @update:model-value="(v: string) => (payment.cardNumber = formatCardNumber(v))"
              />
              <v-row density="compact">
                <v-col cols="6">
                  <v-text-field
                    :model-value="payment.expiry"
                    label="Expiry (MM/YY)"
                    placeholder="MM/YY"
                    inputmode="numeric"
                    maxlength="5"
                    :rules="[expiry]"
                    data-testid="payment-expiry"
                    @update:model-value="(v: string) => (payment.expiry = formatExpiry(v))"
                  />
                </v-col>
                <v-col cols="6">
                  <v-text-field
                    v-model="payment.cvc"
                    label="CVC"
                    type="password"
                    inputmode="numeric"
                    maxlength="4"
                    :rules="[cvc]"
                    data-testid="payment-cvc"
                  />
                </v-col>
              </v-row>
              <div class="d-flex justify-space-between mt-2">
                <v-btn variant="text" prepend-icon="mdi-arrow-left" data-testid="payment-back" @click="step--"
                  >Back</v-btn
                >
                <v-btn type="submit" color="primary" append-icon="mdi-arrow-right" data-testid="payment-next"
                  >Review order</v-btn
                >
              </div>
            </v-form>
          </template>

          <!-- Step 4: review -->
          <template #item.4>
            <div class="text-title-medium mb-4">Review your order</div>
            <v-alert v-if="orderError" type="error" variant="tonal" class="mb-4" data-testid="order-error">{{
              orderError
            }}</v-alert>
            <v-row>
              <v-col cols="12" sm="6">
                <v-card variant="tonal" data-testid="review-address">
                  <v-card-item prepend-icon="mdi-map-marker-outline" title="Ship to" />
                  <v-card-text>
                    {{ address.fullName }}<br />{{ address.street }}<br />{{ address.zip }} {{ address.city }}<br />{{
                      address.country
                    }}<br />{{ address.phone }}
                  </v-card-text>
                  <v-card-actions
                    ><v-btn size="small" variant="text" data-testid="edit-address" @click="step = 1"
                      >Edit</v-btn
                    ></v-card-actions
                  >
                </v-card>
              </v-col>
              <v-col cols="12" sm="6">
                <v-card variant="tonal" data-testid="review-payment">
                  <v-card-item prepend-icon="mdi-credit-card-outline" title="Payment and delivery" />
                  <v-card-text>
                    Card ending in {{ payment.cardNumber.replace(/\s/g, '').slice(-4) }}<br />
                    {{ deliveryOptions.find((o) => o.value === deliveryMethod)?.title }}
                  </v-card-text>
                  <v-card-actions
                    ><v-btn size="small" variant="text" data-testid="edit-payment" @click="step = 3"
                      >Edit</v-btn
                    ></v-card-actions
                  >
                </v-card>
              </v-col>
            </v-row>
            <v-list density="compact" class="mt-4" data-testid="review-items">
              <v-list-item
                v-for="item in cart.items"
                :key="item.productId"
                :title="item.name"
                :subtitle="`${item.quantity} × ${formatPrice(item.price)}`"
              >
                <template #prepend>
                  <v-avatar :color="item.color" rounded size="36"
                    ><v-icon :icon="categoryIcons[item.category]" size="20" color="white"
                  /></v-avatar>
                </template>
                <template #append
                  ><span class="font-weight-medium">{{ formatPrice(item.lineTotal) }}</span></template
                >
              </v-list-item>
            </v-list>
            <v-checkbox
              v-model="acceptTerms"
              label="I agree to the terms of sale"
              hide-details
              data-testid="accept-terms"
            />
            <div class="d-flex flex-wrap-reverse justify-space-between ga-2 mt-4">
              <v-btn variant="text" prepend-icon="mdi-arrow-left" data-testid="review-back" @click="step--">Back</v-btn>
              <v-btn
                color="success"
                size="large"
                :block="smAndDown"
                prepend-icon="mdi-lock-check"
                :disabled="!acceptTerms"
                :loading="placing"
                data-testid="place-order"
                @click="placeOrder"
              >
                Place order · {{ formatPrice(total) }}
              </v-btn>
            </div>
          </template>
        </v-stepper>
      </v-col>

      <v-col cols="12" md="4">
        <v-card data-testid="checkout-summary">
          <v-card-title>Summary</v-card-title>
          <v-card-text>
            <div class="d-flex justify-space-between mb-2">
              <span>Subtotal ({{ cart.itemCount }} items)</span
              ><span data-testid="checkout-subtotal">{{ formatPrice(cart.subtotal) }}</span>
            </div>
            <div v-if="coupon" class="d-flex justify-space-between mb-2 text-success">
              <span>Coupon {{ coupon.code }} (-{{ coupon.percent }}%)</span
              ><span data-testid="checkout-discount">-{{ formatPrice(discount) }}</span>
            </div>
            <div class="d-flex justify-space-between mb-4">
              <span>Shipping</span
              ><span data-testid="checkout-shipping">{{ shipping === 0 ? 'Free' : formatPrice(shipping) }}</span>
            </div>

            <div v-if="!coupon" class="d-flex ga-2 align-start">
              <v-text-field
                v-model="couponInput"
                label="Coupon code"
                density="compact"
                :error-messages="couponError"
                data-testid="coupon-input"
                @keyup.enter="applyCoupon"
              />
              <v-btn
                variant="tonal"
                color="primary"
                height="40"
                :loading="checkingCoupon"
                data-testid="coupon-apply"
                @click="applyCoupon"
                >Apply</v-btn
              >
            </div>
            <v-chip
              v-else
              color="success"
              closable
              prepend-icon="mdi-ticket-percent-outline"
              class="mb-2"
              data-testid="coupon-applied"
              @click:close="removeCoupon"
              >{{ coupon.code }}: {{ coupon.description }}</v-chip
            >

            <v-divider class="my-4" />
            <div class="d-flex justify-space-between text-title-large font-weight-bold">
              <span>Total</span><span data-testid="checkout-total">{{ formatPrice(total) }}</span>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
