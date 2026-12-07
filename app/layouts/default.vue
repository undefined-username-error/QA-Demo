<script setup lang="ts">
import { useDisplay, useTheme } from 'vuetify'

const { user, isAdmin, logout } = useAuth()
const { cart, load } = useCart()
const { wishlist, load: loadWishlist } = useWishlist()
const notify = useNotify()
const theme = useTheme()
const route = useRoute()
const router = useRouter()
const { mdAndUp, xs } = useDisplay()

const drawer = ref(false)
const search = ref(typeof route.query.search === 'string' ? route.query.search : '')

const isDark = computed({
  get: () => theme.global.current.value.dark,
  set: (dark: boolean) => {
    theme.change(dark ? 'dark' : 'light')
    localStorage.setItem('ts-theme', dark ? 'dark' : 'light')
  },
})

// The queue shows a message when one is added. Messages sent before this layout opened,
// for example on the registration page, are added again so that they appear too.
const showPendingMessages = async () => {
  const pending = notify.queue.value.splice(0)
  await nextTick()
  notify.queue.value.push(...pending)
}

onMounted(() => {
  const saved = localStorage.getItem('ts-theme')
  if (saved) theme.change(saved)
  load().catch(() => undefined)
  loadWishlist().catch(() => undefined)
  showPendingMessages()
})

watch(
  () => route.query.search,
  (v) => (search.value = typeof v === 'string' ? v : ''),
)

const submitSearch = () => {
  router.push({
    path: '/',
    query: { ...(route.path === '/' ? route.query : {}), search: search.value || undefined, page: undefined },
  })
}

const clearSearch = () => {
  search.value = ''
  submitSearch()
}

const submitMobileSearch = () => {
  submitSearch()
  drawer.value = false
}

// Both menu items open the same page, and the router does not compare the query
const onProfile = computed(() => route.path === '/profile')
const onOrders = computed(() => onProfile.value && route.query.tab === 'orders')

const initials = computed(() => (user.value ? `${user.value.firstName[0]}${user.value.lastName[0]}` : ''))

const navItems = computed(() => [
  { title: 'Shop', icon: 'mdi-storefront-outline', to: '/', testid: 'nav-shop' },
  { title: 'Wishlist', icon: 'mdi-heart-outline', to: '/wishlist', testid: 'nav-wishlist' },
  { title: 'Cart', icon: 'mdi-cart-outline', to: '/cart', testid: 'nav-cart' },
  { title: 'My profile', icon: 'mdi-account-circle-outline', to: '/profile', testid: 'nav-profile' },
  ...(isAdmin.value ? [{ title: 'Admin', icon: 'mdi-shield-crown-outline', to: '/admin', testid: 'nav-admin' }] : []),
])
</script>

<template>
  <v-app>
    <v-app-bar color="primary" elevation="2" data-testid="app-bar">
      <template #prepend>
        <v-app-bar-nav-icon
          v-if="!mdAndUp"
          data-testid="menu-toggle"
          aria-label="Open menu"
          @click="drawer = !drawer"
        />
      </template>

      <NuxtLink
        to="/"
        class="d-flex align-center ga-2 text-decoration-none ml-2"
        style="color: inherit"
        data-testid="logo"
      >
        <v-icon icon="mdi-monitor-dashboard" />
        <span class="font-weight-bold" :class="xs ? 'text-title-medium' : 'text-title-large'">TechStore</span>
      </NuxtLink>

      <v-spacer />

      <v-text-field
        v-if="mdAndUp"
        v-model="search"
        placeholder="Search laptops, monitors, headsets..."
        prepend-inner-icon="mdi-magnify"
        variant="solo-filled"
        density="compact"
        flat
        hide-details
        clearable
        rounded="pill"
        max-width="460"
        class="mx-4"
        data-testid="search-input"
        aria-label="Search products"
        @keyup.enter="submitSearch"
        @click:clear="clearSearch"
      />

      <v-spacer />

      <template #append>
        <template v-if="mdAndUp">
          <v-btn
            v-for="item in navItems.filter((i) => !['/wishlist', '/cart', '/profile'].includes(i.to))"
            :key="item.to"
            :to="item.to"
            :prepend-icon="item.icon"
            :data-testid="item.testid"
            variant="text"
          >
            {{ item.title }}
          </v-btn>
        </template>

        <v-tooltip v-if="!xs" text="Toggle dark mode" location="bottom">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              :icon="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
              data-testid="theme-toggle"
              aria-label="Toggle dark mode"
              @click="isDark = !isDark"
            />
          </template>
        </v-tooltip>

        <v-btn
          icon
          to="/wishlist"
          data-testid="wishlist-button"
          :aria-label="wishlist.itemCount ? `Wishlist, ${wishlist.itemCount}` : 'Wishlist'"
        >
          <v-badge
            :content="wishlist.itemCount"
            :model-value="wishlist.itemCount > 0"
            color="accent"
            data-testid="wishlist-badge"
          >
            <v-icon icon="mdi-heart-outline" />
          </v-badge>
        </v-btn>

        <v-btn
          icon
          to="/cart"
          data-testid="cart-button"
          :aria-label="cart.itemCount ? `Cart, ${cart.itemCount}` : 'Cart'"
        >
          <v-badge :content="cart.itemCount" :model-value="cart.itemCount > 0" color="accent" data-testid="cart-badge">
            <v-icon icon="mdi-cart-outline" />
          </v-badge>
        </v-btn>

        <v-menu location="bottom end" offset="8">
          <template #activator="{ props }">
            <v-btn v-bind="props" icon data-testid="account-menu" :aria-label="`Account menu ${initials}`">
              <v-avatar color="secondary" size="34">
                <span class="text-label-large">{{ initials }}</span>
              </v-avatar>
            </v-btn>
          </template>
          <v-card min-width="240">
            <v-list>
              <v-list-item
                :title="`${user?.firstName} ${user?.lastName}`"
                :subtitle="user?.email"
                data-testid="account-menu-user"
              >
                <template #append>
                  <v-chip size="small" :color="isAdmin ? 'accent' : 'secondary'" label data-testid="account-role">{{
                    user?.role
                  }}</v-chip>
                </template>
              </v-list-item>
            </v-list>
            <v-divider />
            <v-list density="compact" nav role="group" aria-label="Account">
              <v-list-item
                to="/profile"
                :active="onProfile && !onOrders"
                prepend-icon="mdi-account-circle-outline"
                title="My profile"
                data-testid="menu-profile"
              />
              <v-list-item
                to="/wishlist"
                prepend-icon="mdi-heart-outline"
                title="My wishlist"
                data-testid="menu-wishlist"
              />
              <v-list-item
                to="/profile?tab=orders"
                :active="onOrders"
                prepend-icon="mdi-receipt-text-outline"
                title="My orders"
                data-testid="menu-orders"
              />
              <v-list-item
                v-if="isAdmin"
                to="/admin"
                prepend-icon="mdi-shield-crown-outline"
                title="Admin dashboard"
                data-testid="menu-admin"
              />
              <v-list-item
                prepend-icon="mdi-logout"
                title="Log out"
                role="button"
                base-color="error"
                data-testid="logout-button"
                @click="logout()"
              />
            </v-list>
          </v-card>
        </v-menu>
      </template>
    </v-app-bar>

    <v-navigation-drawer v-if="!mdAndUp" v-model="drawer" temporary data-testid="mobile-drawer">
      <v-list nav role="group" aria-label="Menu">
        <v-list-item class="mb-2" role="none">
          <v-text-field
            v-model="search"
            placeholder="Search"
            aria-label="Search products"
            prepend-inner-icon="mdi-magnify"
            hide-details
            density="compact"
            data-testid="mobile-search-input"
            @keyup.enter="submitMobileSearch"
          />
        </v-list-item>
        <v-list-item
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :prepend-icon="item.icon"
          :title="item.title"
          :data-testid="`mobile-${item.testid}`"
          @click="drawer = false"
        />
        <v-divider class="my-2" />
        <v-list-item
          :prepend-icon="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
          title="Dark mode"
          role="button"
          :aria-pressed="isDark"
          data-testid="mobile-theme-toggle"
          @click="isDark = !isDark"
        >
          <template #append>
            <v-icon :icon="isDark ? 'mdi-toggle-switch' : 'mdi-toggle-switch-off-outline'" size="large" />
          </template>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <v-main class="bg-background">
      <slot />
    </v-main>

    <v-footer
      class="d-flex flex-column flex-md-row justify-space-between ga-2 py-4 px-6 text-body-small text-medium-emphasis"
      border="t"
      data-testid="footer"
    >
      <span
        >© {{ new Date().getFullYear() }} TechStore. A demo store for QA automation practice. No real payments are
        made.</span
      >
      <div class="d-flex ga-1">
        <v-btn icon="mdi-github" size="small" variant="text" aria-label="GitHub" />
        <v-btn icon="mdi-linkedin" size="small" variant="text" aria-label="LinkedIn" />
      </div>
    </v-footer>

    <v-snackbar-queue v-model="notify.queue.value" location="bottom right" closable data-testid="toast" />
  </v-app>
</template>
