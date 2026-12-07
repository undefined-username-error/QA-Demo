<script setup lang="ts">
import { useDisplay } from 'vuetify'
import type { Order, OrderStatus, Product, PublicUser } from '#shared/types'

definePageMeta({ middleware: 'admin' })
const { smAndDown } = useDisplay()
useHead({ title: 'Admin | TechStore' })

const notify = useNotify()
const tab = ref('products')

interface Stats {
  revenue: number
  orderCount: number
  productCount: number
  customerCount: number
  outOfStock: number
  lowStock: { id: number; name: string; stock: number }[]
  revenueByDay: { day: string; revenue: number }[]
}

const { data: stats, refresh: refreshStats } = await useFetch<Stats>('/api/admin/stats')
const {
  data: productPage,
  refresh: refreshProducts,
  status: productsStatus,
} = await useFetch('/api/products', { query: { limit: 100, sort: 'newest' } })
const { data: orders, refresh: refreshOrders } = await useFetch<Order[]>('/api/orders', { default: () => [] })
const { data: users, refresh: refreshUsers } = await useFetch<(PublicUser & { orderCount: number })[]>(
  '/api/admin/users',
  { default: () => [] },
)

const products = computed(() => (productPage.value?.items ?? []) as Product[])

const statCards = computed(() => [
  {
    title: 'Revenue',
    value: formatPrice(stats.value?.revenue ?? 0),
    icon: 'mdi-cash-multiple',
    color: 'success',
    testid: 'stat-revenue',
  },
  {
    title: 'Orders',
    value: stats.value?.orderCount ?? 0,
    icon: 'mdi-receipt-text-outline',
    color: 'primary',
    testid: 'stat-orders',
  },
  {
    title: 'Products',
    value: stats.value?.productCount ?? 0,
    icon: 'mdi-package-variant',
    color: 'secondary',
    testid: 'stat-products',
  },
  {
    title: 'Customers',
    value: stats.value?.customerCount ?? 0,
    icon: 'mdi-account-group-outline',
    color: 'accent',
    testid: 'stat-customers',
  },
])

const refreshAll = () => Promise.all([refreshStats(), refreshProducts(), refreshOrders(), refreshUsers()])

// Products
const productSearch = ref('')
const selected = ref<number[]>([])
const productHeaders = [
  { title: 'Product', key: 'name' },
  { title: 'Category', key: 'category' },
  { title: 'Price', key: 'price', align: 'end' as const },
  { title: 'Discount', key: 'discount', align: 'end' as const },
  { title: 'Stock', key: 'stock', align: 'end' as const },
  { title: 'Rating', key: 'rating' },
  { title: 'Actions', key: 'actions', sortable: false, align: 'end' as const },
]
const dialogOpen = ref(false)
const editing = ref<Product | null>(null)
const openCreate = () => {
  editing.value = null
  dialogOpen.value = true
}
const openEdit = (p: Product) => {
  editing.value = p
  dialogOpen.value = true
}

const deleteTarget = ref<Product[] | null>(null)
const deleting = ref(false)
const confirmDelete = async () => {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    for (const p of deleteTarget.value) await $fetch(`/api/products/${p.id}`, { method: 'DELETE' })
    notify.success(
      deleteTarget.value.length === 1
        ? `${deleteTarget.value[0]!.name} deleted`
        : `${deleteTarget.value.length} products deleted`,
    )
    selected.value = []
    deleteTarget.value = null
    await refreshAll()
  } catch (e) {
    notify.error(apiErrorMessage(e))
  } finally {
    deleting.value = false
  }
}

// Orders
const statusFilter = ref<OrderStatus | null>(null)
const orderStatuses: OrderStatus[] = ['pending', 'paid', 'shipped', 'delivered', 'cancelled']
const orderHeaders = [
  { title: 'Order', key: 'id' },
  { title: 'Customer', key: 'customerEmail' },
  { title: 'Date', key: 'createdAt' },
  { title: 'Total', key: 'total', align: 'end' as const },
  { title: 'Status', key: 'status', width: 200 },
]
const filteredOrders = computed(() =>
  orders.value.filter((o) => !statusFilter.value || o.status === statusFilter.value),
)
const changeStatus = async (order: Order, status: OrderStatus) => {
  try {
    await $fetch(`/api/orders/${order.id}/status`, { method: 'PATCH', body: { status } })
    notify.success(`Order ${order.id} is now ${status}`)
    await Promise.all([refreshOrders(), refreshStats()])
  } catch (e) {
    notify.error(apiErrorMessage(e))
  }
}

// Users
const userHeaders = [
  { title: 'Name', key: 'name' },
  { title: 'Email', key: 'email' },
  { title: 'Role', key: 'role' },
  { title: 'Orders', key: 'orderCount', align: 'end' as const },
  { title: 'Locked', key: 'locked', align: 'end' as const },
]
const toggleLock = async (u: PublicUser, locked: boolean) => {
  try {
    await $fetch(`/api/admin/users/${u.id}/lock`, { method: 'PATCH', body: { locked } })
    notify.success(`${u.email} ${locked ? 'locked' : 'unlocked'}`)
  } catch (e) {
    notify.error(apiErrorMessage(e))
  }
  await refreshUsers()
}

// Reset demo data
const resetDialog = ref(false)
const resetData = async () => {
  await $fetch('/api/test/reset', { method: 'POST' })
  resetDialog.value = false
  notify.info('Demo data was reset. Please log in again.')
  useAuth().user.value = null
  useCart().reset()
  await navigateTo('/login')
}
</script>

<template>
  <v-container class="py-6" fluid style="max-width: 1440px">
    <div class="d-flex flex-wrap align-center ga-3 mb-6">
      <h1 class="text-headline-medium font-weight-bold" data-testid="admin-title">Admin dashboard</h1>
      <v-spacer />
      <v-btn variant="tonal" prepend-icon="mdi-refresh" data-testid="admin-refresh" @click="refreshAll">Refresh</v-btn>
      <v-btn
        color="error"
        variant="tonal"
        prepend-icon="mdi-database-refresh-outline"
        data-testid="admin-reset-data"
        @click="resetDialog = true"
        >Reset demo data</v-btn
      >
    </div>

    <!-- Stats -->
    <v-row class="mb-2">
      <v-col v-for="s in statCards" :key="s.title" cols="12" sm="6" lg="3">
        <v-card :data-testid="s.testid">
          <v-card-text class="d-flex align-center ga-4">
            <v-avatar :color="s.color" variant="tonal" size="52" rounded="lg"><v-icon :icon="s.icon" /></v-avatar>
            <div>
              <div class="text-body-medium text-medium-emphasis">{{ s.title }}</div>
              <div class="text-headline-small font-weight-bold" data-testid="stat-value">{{ s.value }}</div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mb-4">
      <v-col cols="12" md="8">
        <v-card height="100%" data-testid="revenue-chart">
          <v-card-item title="Revenue, last 7 days" prepend-icon="mdi-chart-line" />
          <v-card-text>
            <v-sparkline
              :model-value="stats?.revenueByDay.map((d) => d.revenue) ?? []"
              :labels="smAndDown ? [] : (stats?.revenueByDay.map((d) => d.day.slice(5)) ?? [])"
              color="primary"
              line-width="2"
              padding="16"
              smooth
              auto-draw
              fill
              :gradient="['#3F51B5', '#3F51B533']"
              height="90"
              label-size="4"
            />
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" md="4">
        <v-card height="100%" data-testid="stock-alerts">
          <v-card-item title="Stock alerts" prepend-icon="mdi-alert-outline" />
          <v-card-text>
            <v-alert v-if="stats?.outOfStock" type="error" variant="tonal" density="compact" class="mb-2"
              >{{ stats.outOfStock }} products are out of stock</v-alert
            >
            <v-list density="compact" class="py-0" role="group" aria-label="Low stock">
              <v-list-item v-for="p in stats?.lowStock" :key="p.id" :title="p.name" :to="`/products/${p.id}`">
                <template #append
                  ><v-chip color="warning" size="small">{{ p.stock }} left</v-chip></template
                >
              </v-list-item>
            </v-list>
            <div v-if="!stats?.lowStock.length && !stats?.outOfStock" class="text-medium-emphasis">
              All products are well stocked.
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-card>
      <v-tabs v-model="tab" color="primary" data-testid="admin-tabs">
        <v-tab value="products" prepend-icon="mdi-package-variant" data-testid="admin-tab-products">Products</v-tab>
        <v-tab value="orders" prepend-icon="mdi-receipt-text-outline" data-testid="admin-tab-orders">
          Orders <v-badge v-if="orders.length" :content="orders.length" inline color="primary" />
        </v-tab>
        <v-tab value="users" prepend-icon="mdi-account-group-outline" data-testid="admin-tab-users">Users</v-tab>
      </v-tabs>
      <v-divider />

      <v-tabs-window v-model="tab">
        <!-- Products -->
        <v-tabs-window-item value="products">
          <v-toolbar color="transparent" density="comfortable" class="px-4" :height="smAndDown ? 'auto' : undefined">
            <v-text-field
              v-model="productSearch"
              min-width="180"
              placeholder="Search products"
              prepend-inner-icon="mdi-magnify"
              hide-details
              density="compact"
              clearable
              max-width="320"
              data-testid="admin-product-search"
            />
            <v-spacer />
            <v-btn
              v-if="selected.length"
              color="error"
              variant="tonal"
              prepend-icon="mdi-delete-outline"
              class="mr-2"
              data-testid="admin-bulk-delete"
              @click="deleteTarget = products.filter((p) => selected.includes(p.id))"
            >
              Delete {{ selected.length }}
            </v-btn>
            <v-btn
              color="primary"
              variant="flat"
              prepend-icon="mdi-plus"
              data-testid="admin-add-product"
              @click="openCreate"
              >Add product</v-btn
            >
          </v-toolbar>
          <v-data-table
            v-model="selected"
            :mobile="smAndDown"
            :headers="productHeaders"
            :items="products"
            :search="productSearch"
            :loading="productsStatus === 'pending'"
            item-value="id"
            show-select
            hover
            items-per-page="10"
            data-testid="admin-products-table"
          >
            <template #item.name="{ item }">
              <div class="d-flex align-center ga-3 py-2">
                <v-avatar :color="item.color" rounded size="36"
                  ><v-icon :icon="categoryIcons[item.category]" color="white" size="20"
                /></v-avatar>
                <div>
                  <div class="font-weight-medium" data-testid="admin-product-name">{{ item.name }}</div>
                  <div class="text-body-small text-medium-emphasis">{{ item.brand }} · {{ item.sku }}</div>
                </div>
                <v-icon v-if="item.featured" icon="mdi-star" color="amber" size="small" />
              </div>
            </template>
            <template #item.category="{ item }"
              ><v-chip size="small" class="text-capitalize" :prepend-icon="categoryIcons[item.category]">{{
                item.category
              }}</v-chip></template
            >
            <template #item.price="{ item }">{{ formatPrice(item.price) }}</template>
            <template #item.discount="{ item }"
              ><span :class="{ 'text-error': item.discount }">{{
                item.discount ? `-${item.discount}%` : '—'
              }}</span></template
            >
            <template #item.stock="{ item }"
              ><v-chip
                :color="item.stock === 0 ? 'error' : item.stock <= 3 ? 'warning' : 'success'"
                size="small"
                variant="tonal"
                >{{ item.stock }}</v-chip
              ></template
            >
            <template #item.rating="{ item }"
              ><v-rating
                :model-value="item.rating"
                readonly
                half-increments
                density="compact"
                size="x-small"
                color="amber"
            /></template>
            <template #item.actions="{ item }">
              <v-tooltip text="Edit" location="top">
                <template #activator="{ props }"
                  ><v-btn
                    v-bind="props"
                    icon="mdi-pencil-outline"
                    size="small"
                    variant="text"
                    :aria-label="`Edit ${item.name}`"
                    data-testid="admin-edit-product"
                    @click="openEdit(item)"
                /></template>
              </v-tooltip>
              <v-tooltip text="Delete" location="top">
                <template #activator="{ props }"
                  ><v-btn
                    v-bind="props"
                    icon="mdi-delete-outline"
                    size="small"
                    variant="text"
                    color="error"
                    :aria-label="`Delete ${item.name}`"
                    data-testid="admin-delete-product"
                    @click="deleteTarget = [item]"
                /></template>
              </v-tooltip>
            </template>
          </v-data-table>
        </v-tabs-window-item>

        <!-- Orders -->
        <v-tabs-window-item value="orders">
          <v-toolbar color="transparent" density="comfortable" class="px-4">
            <v-chip-group v-model="statusFilter" selected-class="text-primary" data-testid="admin-order-status-filter">
              <v-chip
                v-for="s in orderStatuses"
                :key="s"
                :value="s"
                filter
                variant="outlined"
                class="text-capitalize"
                >{{ s }}</v-chip
              >
            </v-chip-group>
          </v-toolbar>
          <v-data-table
            :mobile="smAndDown"
            :headers="orderHeaders"
            :items="filteredOrders"
            :sort-by="[{ key: 'createdAt', order: 'desc' }]"
            no-data-text="No orders yet. Place one as the customer."
            hover
            data-testid="admin-orders-table"
          >
            <template #item.id="{ item }"
              ><NuxtLink :to="`/orders/${item.id}`" class="text-primary font-weight-medium">{{
                item.id
              }}</NuxtLink></template
            >
            <template #item.createdAt="{ item }">{{ formatDateTime(item.createdAt) }}</template>
            <template #item.total="{ item }">{{ formatPrice(item.total) }}</template>
            <template #item.status="{ item }">
              <v-select
                :model-value="item.status"
                :items="[item.status, ...orderTransitions[item.status]]"
                density="compact"
                variant="plain"
                hide-details
                class="text-capitalize"
                data-testid="admin-order-status"
                @update:model-value="(s: OrderStatus) => changeStatus(item, s)"
              >
                <template #selection><OrderStatusChip :status="item.status" /></template>
              </v-select>
            </template>
          </v-data-table>
        </v-tabs-window-item>

        <!-- Users -->
        <v-tabs-window-item value="users">
          <v-data-table :mobile="smAndDown" :headers="userHeaders" :items="users" hover data-testid="admin-users-table">
            <template #item.name="{ item }">
              <div class="d-flex align-center ga-2">
                <v-avatar size="30" :color="item.role === 'admin' ? 'accent' : 'secondary'"
                  ><span class="text-label-small">{{ item.firstName[0] }}{{ item.lastName[0] }}</span></v-avatar
                >
                {{ item.firstName }} {{ item.lastName }}
              </div>
            </template>
            <template #item.role="{ item }"
              ><v-chip size="small" class="text-capitalize" :color="item.role === 'admin' ? 'accent' : 'secondary'">{{
                item.role
              }}</v-chip></template
            >
            <template #item.locked="{ item }">
              <div class="d-flex justify-end">
                <v-switch
                  :model-value="item.locked"
                  color="error"
                  hide-details
                  density="compact"
                  :disabled="item.role === 'admin'"
                  :data-testid="`admin-lock-${item.id}`"
                  @update:model-value="(v) => toggleLock(item, !!v)"
                />
              </div>
            </template>
          </v-data-table>
        </v-tabs-window-item>
      </v-tabs-window>
    </v-card>

    <ProductFormDialog v-model="dialogOpen" :product="editing" @saved="refreshAll" />

    <v-dialog :model-value="!!deleteTarget" max-width="440" @update:model-value="(v) => !v && (deleteTarget = null)">
      <v-card
        :title="deleteTarget?.length === 1 ? 'Delete product?' : `Delete ${deleteTarget?.length} products?`"
        prepend-icon="mdi-alert-outline"
        data-testid="delete-product-dialog"
      >
        <v-card-text>
          <span v-if="deleteTarget?.length === 1"
            ><strong>{{ deleteTarget[0]!.name }}</strong> will be removed from the store and from all carts.</span
          >
          <span v-else>The selected products will be removed from the store and from all carts.</span>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" data-testid="delete-product-cancel" @click="deleteTarget = null">Cancel</v-btn>
          <v-btn
            color="error"
            variant="flat"
            :loading="deleting"
            data-testid="delete-product-confirm"
            @click="confirmDelete"
            >Delete</v-btn
          >
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="resetDialog" max-width="440">
      <v-card
        title="Reset demo data?"
        prepend-icon="mdi-database-refresh-outline"
        text="All products, orders, carts and users go back to the seed data, and everyone is logged out."
        data-testid="reset-dialog"
      >
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="resetDialog = false">Cancel</v-btn>
          <v-btn color="error" variant="flat" data-testid="reset-confirm" @click="resetData">Reset</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>
