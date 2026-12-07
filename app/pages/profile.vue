<script setup lang="ts">
import { useDisplay } from 'vuetify'
import type { Order, PublicUser } from '#shared/types'

const { smAndDown } = useDisplay()
useHead({ title: 'My profile | TechStore' })

const { user } = useAuth()
const notify = useNotify()
const route = useRoute()
const router = useRouter()

const tab = computed({
  get: () => (typeof route.query.tab === 'string' ? route.query.tab : 'details'),
  set: (v) => router.replace({ query: { tab: v === 'details' ? undefined : v } }),
})

// Personal details
const detailsForm = ref()
const details = reactive({
  firstName: user.value?.firstName ?? '',
  lastName: user.value?.lastName ?? '',
  phone: user.value?.phone ?? '',
  birthDate: user.value?.birthDate ? new Date(user.value.birthDate) : (null as Date | null),
  newsletter: user.value?.newsletter ?? false,
})
const hasAddress = ref(!!user.value?.address)
const address = reactive({
  fullName: user.value?.address?.fullName ?? '',
  street: user.value?.address?.street ?? '',
  city: user.value?.address?.city ?? '',
  zip: user.value?.address?.zip ?? '',
  country: user.value?.address?.country ?? '',
  phone: user.value?.address?.phone ?? '',
})
// The menu puts these on a div without a role, where they are not allowed
const plainActivator = {
  'aria-expanded': undefined,
  'aria-haspopup': undefined,
  'aria-controls': undefined,
  'aria-owns': undefined,
}
const savingDetails = ref(false)

const toIsoDate = (d: Date | null) => {
  if (!d) return null
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

const saveDetails = async () => {
  const { valid } = await detailsForm.value.validate()
  if (!valid) return
  savingDetails.value = true
  try {
    user.value = await $fetch<PublicUser>('/api/profile', {
      method: 'PUT',
      body: {
        firstName: details.firstName,
        lastName: details.lastName,
        phone: details.phone,
        birthDate: toIsoDate(details.birthDate),
        newsletter: details.newsletter,
        address: hasAddress.value ? { ...address } : null,
      },
    })
    notify.success('Profile saved')
  } catch (e) {
    notify.error(apiErrorMessage(e))
  } finally {
    savingDetails.value = false
  }
}

// Password
const passwordForm = ref()
const passwords = reactive({ currentPassword: '', newPassword: '', confirm: '' })
const savingPassword = ref(false)
const passwordError = ref('')

const changePassword = async () => {
  passwordError.value = ''
  const { valid } = await passwordForm.value.validate()
  if (!valid) return
  savingPassword.value = true
  try {
    await $fetch('/api/profile/password', {
      method: 'PUT',
      body: { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword },
    })
    notify.success('Password changed')
    passwordForm.value.reset()
  } catch (e) {
    passwordError.value = apiErrorMessage(e)
  } finally {
    savingPassword.value = false
  }
}

// Orders
const { data: orders, status: ordersStatus } = await useFetch<Order[]>('/api/orders', { default: () => [] })
const myOrders = computed(() => orders.value.filter((o) => o.userId === user.value?.id))
const orderSearch = ref('')
const orderHeaders = [
  { title: 'Order', key: 'id' },
  { title: 'Date', key: 'createdAt' },
  { title: 'Items', key: 'itemCount', sortable: false },
  { title: 'Total', key: 'total', align: 'end' as const },
  { title: 'Status', key: 'status' },
  { title: '', key: 'actions', sortable: false, align: 'end' as const },
]
const totalSpent = computed(() =>
  myOrders.value.filter((o) => o.status !== 'cancelled').reduce((n, o) => n + o.total, 0),
)
</script>

<template>
  <v-container class="py-6" style="max-width: 1100px">
    <v-card class="mb-6" data-testid="profile-header">
      <v-card-text class="d-flex flex-wrap align-center ga-4">
        <v-avatar color="secondary" size="72">
          <span class="text-headline-small">{{ user?.firstName[0] }}{{ user?.lastName[0] }}</span>
        </v-avatar>
        <div>
          <div class="text-headline-small font-weight-bold" data-testid="profile-name">
            {{ user?.firstName }} {{ user?.lastName }}
          </div>
          <div class="text-body-medium text-medium-emphasis" data-testid="profile-email">{{ user?.email }}</div>
          <v-chip
            size="small"
            class="mt-1 text-capitalize"
            :color="user?.role === 'admin' ? 'accent' : 'secondary'"
            data-testid="profile-role"
            >{{ user?.role }}</v-chip
          >
        </div>
        <v-spacer />
        <div class="d-flex ga-6 text-center">
          <div>
            <div class="text-headline-small font-weight-bold" data-testid="profile-order-count">
              {{ myOrders.length }}
            </div>
            <div class="text-body-small text-medium-emphasis">Orders</div>
          </div>
          <div>
            <div class="text-headline-small font-weight-bold" data-testid="profile-total-spent">
              {{ formatPrice(totalSpent) }}
            </div>
            <div class="text-body-small text-medium-emphasis">Total spent</div>
          </div>
        </div>
      </v-card-text>
    </v-card>

    <v-card>
      <v-tabs v-model="tab" color="primary" data-testid="profile-tabs">
        <v-tab value="details" prepend-icon="mdi-account-edit-outline" data-testid="tab-details">Details</v-tab>
        <v-tab value="orders" prepend-icon="mdi-receipt-text-outline" data-testid="tab-orders">Orders</v-tab>
        <v-tab value="security" prepend-icon="mdi-shield-lock-outline" data-testid="tab-security">Security</v-tab>
      </v-tabs>
      <v-divider />

      <v-tabs-window v-model="tab">
        <!-- Details -->
        <v-tabs-window-item value="details" class="pa-6">
          <v-form ref="detailsForm" data-testid="profile-form" @submit.prevent="saveDetails">
            <div class="text-title-medium mb-4">Personal information</div>
            <v-row density="compact">
              <v-col cols="12" sm="6"
                ><v-text-field
                  v-model="details.firstName"
                  label="First name"
                  :rules="[required('First name'), minLength(2, 'First name')]"
                  data-testid="profile-first-name"
              /></v-col>
              <v-col cols="12" sm="6"
                ><v-text-field
                  v-model="details.lastName"
                  label="Last name"
                  :rules="[required('Last name'), minLength(2, 'Last name')]"
                  data-testid="profile-last-name"
              /></v-col>
              <v-col cols="12" sm="6"
                ><v-text-field
                  :model-value="user?.email"
                  label="Email"
                  disabled
                  hint="Email cannot be changed"
                  persistent-hint
                  data-testid="profile-email-input"
              /></v-col>
              <v-col cols="12" sm="6"
                ><v-text-field v-model="details.phone" label="Phone" :rules="[phone]" data-testid="profile-phone"
              /></v-col>
              <v-col cols="12" sm="6">
                <v-date-input
                  v-model="details.birthDate"
                  label="Birth date"
                  prepend-icon=""
                  prepend-inner-icon="mdi-calendar"
                  :max="new Date()"
                  :menu-props="{ activatorProps: plainActivator }"
                  clearable
                  data-testid="profile-birth-date"
                />
              </v-col>
              <v-col cols="12" sm="6" class="d-flex align-center">
                <v-switch
                  v-model="details.newsletter"
                  label="Send me deals and news"
                  color="primary"
                  hide-details
                  data-testid="profile-newsletter"
                />
              </v-col>
            </v-row>

            <v-divider class="my-4" />
            <div class="d-flex align-center mb-4">
              <div class="text-title-medium">Default shipping address</div>
              <v-spacer />
              <v-switch
                v-model="hasAddress"
                label="Save an address"
                color="primary"
                hide-details
                density="compact"
                data-testid="profile-has-address"
              />
            </div>
            <v-expand-transition>
              <v-row v-if="hasAddress" density="compact" data-testid="profile-address">
                <v-col cols="12" sm="6"
                  ><v-text-field
                    v-model="address.fullName"
                    label="Full name"
                    :rules="[required('Full name')]"
                    data-testid="profile-address-name"
                /></v-col>
                <v-col cols="12" sm="6"
                  ><v-text-field
                    v-model="address.phone"
                    label="Phone"
                    :rules="[required('Phone'), phone]"
                    data-testid="profile-address-phone"
                /></v-col>
                <v-col cols="12"
                  ><v-text-field
                    v-model="address.street"
                    label="Street"
                    :rules="[required('Street'), minLength(3, 'Street')]"
                    data-testid="profile-address-street"
                /></v-col>
                <v-col cols="12" sm="4"
                  ><v-text-field
                    v-model="address.city"
                    label="City"
                    :rules="[required('City')]"
                    data-testid="profile-address-city"
                /></v-col>
                <v-col cols="12" sm="4"
                  ><v-text-field
                    v-model="address.zip"
                    label="ZIP"
                    :rules="[required('ZIP'), zip]"
                    data-testid="profile-address-zip"
                /></v-col>
                <v-col cols="12" sm="4"
                  ><v-text-field
                    v-model="address.country"
                    label="Country"
                    :rules="[required('Country')]"
                    data-testid="profile-address-country"
                /></v-col>
              </v-row>
            </v-expand-transition>
            <div class="d-flex justify-end mt-4">
              <v-btn
                type="submit"
                color="primary"
                prepend-icon="mdi-content-save-outline"
                :loading="savingDetails"
                data-testid="profile-save"
                >Save changes</v-btn
              >
            </div>
          </v-form>
        </v-tabs-window-item>

        <!-- Orders -->
        <v-tabs-window-item value="orders" class="pa-6">
          <v-text-field
            v-model="orderSearch"
            label="Search orders"
            prepend-inner-icon="mdi-magnify"
            hide-details
            clearable
            class="mb-4"
            max-width="320"
            data-testid="orders-search"
          />
          <v-data-table
            :mobile="smAndDown"
            :headers="orderHeaders"
            :items="myOrders"
            :search="orderSearch"
            :loading="ordersStatus === 'pending'"
            :sort-by="[{ key: 'createdAt', order: 'desc' }]"
            items-per-page="5"
            no-data-text="You have not placed any orders yet."
            hover
            data-testid="orders-table"
          >
            <template #item.id="{ item }"
              ><NuxtLink
                :to="`/orders/${item.id}`"
                class="text-primary font-weight-medium"
                data-testid="orders-table-link"
                >{{ item.id }}</NuxtLink
              ></template
            >
            <template #item.createdAt="{ item }">{{ formatDate(item.createdAt) }}</template>
            <template #item.itemCount="{ item }">{{ item.items.reduce((n, i) => n + i.quantity, 0) }}</template>
            <template #item.total="{ item }">{{ formatPrice(item.total) }}</template>
            <template #item.status="{ item }"><OrderStatusChip :status="item.status" /></template>
            <template #item.actions="{ item }"
              ><v-btn :to="`/orders/${item.id}`" variant="text" append-icon="mdi-chevron-right">View</v-btn></template
            >
          </v-data-table>
        </v-tabs-window-item>

        <!-- Security -->
        <v-tabs-window-item value="security" class="pa-6">
          <div class="text-title-medium mb-4">Change password</div>
          <v-alert v-if="passwordError" type="error" variant="tonal" class="mb-4" data-testid="password-error">{{
            passwordError
          }}</v-alert>
          <v-form
            ref="passwordForm"
            style="max-width: 480px"
            data-testid="password-form"
            @submit.prevent="changePassword"
          >
            <v-text-field
              v-model="passwords.currentPassword"
              label="Current password"
              type="password"
              :rules="[required('Current password')]"
              data-testid="current-password"
            />
            <v-text-field
              v-model="passwords.newPassword"
              label="New password"
              type="password"
              :rules="[strongPassword]"
              data-testid="new-password"
            />
            <v-text-field
              v-model="passwords.confirm"
              label="Confirm new password"
              type="password"
              :rules="[(v: string) => v === passwords.newPassword || 'Passwords do not match']"
              data-testid="confirm-new-password"
            />
            <v-btn type="submit" color="primary" :loading="savingPassword" data-testid="change-password"
              >Change password</v-btn
            >
          </v-form>
        </v-tabs-window-item>
      </v-tabs-window>
    </v-card>
  </v-container>
</template>
