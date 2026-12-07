<script setup lang="ts">
import type { CategoryInfo, Paginated, Product } from '#shared/types'

useHead({ title: 'Shop | TechStore' })

const route = useRoute()
const router = useRouter()

type ProductsResponse = Paginated<Product> & { brands: string[] }

const sortOptions = [
  { title: 'Featured', value: 'featured' },
  { title: 'Price: low to high', value: 'price-asc' },
  { title: 'Price: high to low', value: 'price-desc' },
  { title: 'Top rated', value: 'rating' },
  { title: 'Name A to Z', value: 'name' },
]

const q = (key: string) => queryValue(route.query, key)

// All filter state lives in the URL, so every view can be opened by a direct link
const category = computed({
  get: () => q('category') ?? 'all',
  set: (v) => updateQuery({ category: v === 'all' ? undefined : v }),
})
const sort = computed({
  get: () => q('sort') ?? 'featured',
  set: (v) => updateQuery({ sort: v === 'featured' ? undefined : v }),
})
const page = computed({
  get: () => Number(q('page') ?? 1),
  set: (v) => updateQuery({ page: v > 1 ? String(v) : undefined }, false),
})
const limit = computed({
  get: () => Number(q('limit') ?? 12),
  set: (v) => updateQuery({ limit: v === 12 ? undefined : String(v) }),
})
const view = ref<'grid' | 'list'>('grid')

const filters = ref<Filters>(readFilters(route.query))

function updateQuery(patch: Record<string, string | undefined>, resetPage = true) {
  router.push({ query: mergeQuery(route.query, patch, resetPage) })
}

let filterTimer: ReturnType<typeof setTimeout> | undefined
watch(
  filters,
  (f) => {
    clearTimeout(filterTimer)
    filterTimer = setTimeout(() => updateQuery(filtersToQuery(f)), 300)
  },
  { deep: true },
)

const resetFilters = async () => {
  filters.value = emptyFilters()
  // The watcher above now waits to write the filters to the URL. It would bring back the old URL
  // if this navigation took longer, so it is stopped.
  await nextTick()
  clearTimeout(filterTimer)
  await router.push({ query: q('search') ? { search: q('search') } : {} })
}

const { data: categories } = await useFetch<(CategoryInfo & { productCount: number })[]>('/api/categories', {
  default: () => [],
})
const { data: featured, status: featuredStatus } = useFetch<ProductsResponse>('/api/products', {
  query: { featured: 'true', limit: 5 },
  lazy: true,
})

const apiQuery = computed(() => ({ ...route.query }))
// Lazy, so the page opens at once and shows placeholders while the products load
const { data, status, error, refresh } = useFetch<ProductsResponse>('/api/products', {
  query: apiQuery,
  watch: [apiQuery],
  lazy: true,
})

const loading = computed(() => status.value === 'pending')
const activeFilterCount = computed(() => countActiveFilters(filters.value))
const showFilters = ref(false)
</script>

<template>
  <v-container class="py-6" fluid style="max-width: 1440px">
    <!-- Hero carousel with featured products -->
    <v-carousel
      v-if="!q('search') && featured?.items.length"
      height="240"
      cycle
      interval="6000"
      hide-delimiter-background
      show-arrows="hover"
      class="rounded-lg mb-6 elevation-2"
      data-testid="hero-carousel"
    >
      <v-carousel-item v-for="p in featured.items" :key="p.id" :data-testid="`hero-slide-${p.id}`">
        <v-sheet
          height="100%"
          :style="{ background: `linear-gradient(110deg, ${p.color} 0%, ${p.color}bb 55%, ${p.color}55 100%)` }"
          class="d-flex align-center px-8 px-md-16"
        >
          <div class="text-white" style="max-width: 560px">
            <v-chip color="white" variant="outlined" size="small" class="mb-3" prepend-icon="mdi-fire"
              >Featured deal</v-chip
            >
            <div class="text-headline-medium font-weight-bold mb-1">{{ p.name }}</div>
            <div class="text-body-large mb-4 d-none d-sm-block">{{ p.description }}</div>
            <v-btn
              :to="`/products/${p.id}`"
              color="white"
              variant="flat"
              class="text-primary"
              append-icon="mdi-arrow-right"
              data-testid="hero-cta"
            >
              Shop now for {{ formatPrice(discountedPrice(p)) }}
            </v-btn>
          </div>
          <v-spacer />
          <v-icon
            :icon="categoryIcons[p.category]"
            size="150"
            color="white"
            class="d-none d-md-flex"
            style="opacity: 0.85"
          />
        </v-sheet>
      </v-carousel-item>
    </v-carousel>

    <!-- Keeps the banner's space while it loads, so the page does not jump -->
    <v-skeleton-loader
      v-else-if="!q('search') && featuredStatus === 'pending'"
      type="image"
      height="240"
      class="rounded-lg mb-6"
      data-testid="hero-skeleton"
    />

    <!-- Category chips -->
    <v-slide-group v-model="category" show-arrows mandatory class="mb-4" data-testid="category-tabs">
      <v-slide-group-item v-slot="{ isSelected, toggle }" value="all">
        <v-chip
          :color="isSelected ? 'primary' : undefined"
          :variant="isSelected ? 'flat' : 'tonal'"
          class="ma-1"
          prepend-icon="mdi-view-grid-outline"
          data-testid="category-all"
          @click="toggle"
          >All products</v-chip
        >
      </v-slide-group-item>
      <v-slide-group-item v-for="c in categories" :key="c.id" v-slot="{ isSelected, toggle }" :value="c.id">
        <v-chip
          :color="isSelected ? 'primary' : undefined"
          :variant="isSelected ? 'flat' : 'tonal'"
          class="ma-1"
          :prepend-icon="c.icon"
          :data-testid="`category-${c.id}`"
          @click="toggle"
        >
          {{ c.name }}
          <v-badge :content="c.productCount" inline color="grey" class="ml-1" />
        </v-chip>
      </v-slide-group-item>
    </v-slide-group>

    <v-row>
      <v-col cols="12" md="3">
        <v-btn
          class="d-md-none mb-2"
          block
          variant="tonal"
          prepend-icon="mdi-filter-variant"
          data-testid="filters-toggle"
          @click="showFilters = !showFilters"
        >
          Filters <v-badge v-if="activeFilterCount" :content="activeFilterCount" inline color="primary" />
        </v-btn>
        <div :class="{ 'd-none d-md-block': !showFilters }">
          <CatalogFilters v-model="filters" :brands="data?.brands ?? []" @reset="resetFilters" />
        </div>
      </v-col>

      <v-col cols="12" md="9">
        <!-- Toolbar: results, sort, view -->
        <div class="d-flex flex-wrap align-center ga-3 mb-4">
          <div class="text-body-large" data-testid="results-count">
            <template v-if="q('search')"
              >Results for <strong>"{{ q('search') }}"</strong>:
            </template>
            <strong>{{ data?.total ?? 0 }}</strong> {{ data?.total === 1 ? 'product' : 'products' }}
          </div>
          <v-spacer />
          <v-select
            v-model="sort"
            :items="sortOptions"
            label="Sort by"
            hide-details
            density="compact"
            max-width="220"
            data-testid="sort-select"
          />
          <v-btn-toggle v-model="view" mandatory density="compact" variant="outlined" divided data-testid="view-toggle">
            <v-btn value="grid" icon="mdi-view-grid" aria-label="Grid view" data-testid="view-grid" />
            <v-btn value="list" icon="mdi-view-list" aria-label="List view" data-testid="view-list" />
          </v-btn-toggle>
        </div>

        <v-alert v-if="error" type="error" variant="tonal" class="mb-4" data-testid="products-error">
          Could not load products.
          <v-btn variant="text" size="small" :loading="loading" data-testid="products-retry" @click="() => refresh()"
            >Retry</v-btn
          >
        </v-alert>

        <!-- Loading skeletons -->
        <v-row v-if="loading && !data && !error">
          <v-col v-for="n in 6" :key="n" cols="12" sm="6" lg="4">
            <v-skeleton-loader type="image, article, actions" data-testid="product-skeleton" />
          </v-col>
        </v-row>

        <v-empty-state
          v-else-if="data && data.items.length === 0"
          icon="mdi-magnify-close"
          headline="No products found"
          text="Try another search or remove some filters."
          action-text="Clear all filters"
          data-testid="empty-results"
          @click:action="resetFilters"
        />

        <template v-else-if="data">
          <v-row data-testid="product-grid" :class="{ 'opacity-60': loading }">
            <v-col
              v-for="product in data.items"
              :key="product.id"
              :cols="12"
              :sm="view === 'grid' ? 6 : 12"
              :lg="view === 'grid' ? 4 : 12"
            >
              <ProductCard :product="product" :view="view" />
            </v-col>
          </v-row>

          <div class="d-flex flex-wrap align-center justify-center ga-4 mt-6">
            <v-pagination
              v-if="data.totalPages > 1"
              v-model="page"
              :length="data.totalPages"
              :total-visible="5"
              rounded="circle"
              density="comfortable"
              data-testid="pagination"
            />
            <v-select
              v-model="limit"
              :items="[6, 12, 24, 48]"
              label="Per page"
              hide-details
              density="compact"
              max-width="120"
              data-testid="per-page-select"
            />
          </div>
        </template>
      </v-col>
    </v-row>
  </v-container>
</template>
