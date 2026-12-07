<script setup lang="ts">
defineProps<{ brands: string[] }>()
const model = defineModel<Filters>({ required: true })
const emit = defineEmits<{ reset: [] }>()
</script>

<template>
  <v-card data-testid="filters">
    <v-toolbar density="compact" color="transparent">
      <v-toolbar-title class="text-title-medium">
        <v-icon icon="mdi-filter-variant" class="mr-1" />Filters
      </v-toolbar-title>
      <v-btn size="small" variant="text" color="primary" data-testid="filters-reset" @click="emit('reset')"
        >Reset</v-btn
      >
    </v-toolbar>
    <v-divider />

    <v-expansion-panels
      :model-value="['price', 'brand', 'rating', 'availability']"
      multiple
      variant="accordion"
      flat
      static
    >
      <v-expansion-panel value="price" title="Price" data-testid="filter-price-panel">
        <v-expansion-panel-text>
          <v-range-slider
            v-model="model.price"
            :min="0"
            :max="MAX_PRICE"
            :step="50"
            color="primary"
            hide-details
            strict
            thumb-label
            data-testid="filter-price"
          />
          <div
            class="d-flex justify-space-between text-body-small text-medium-emphasis"
            data-testid="filter-price-label"
          >
            <span>{{ formatPrice(model.price[0]) }}</span>
            <span>{{ formatPrice(model.price[1]) }}{{ model.price[1] >= MAX_PRICE ? '+' : '' }}</span>
          </div>
        </v-expansion-panel-text>
      </v-expansion-panel>

      <v-expansion-panel value="brand" title="Brand">
        <v-expansion-panel-text>
          <v-checkbox
            v-for="brand in brands"
            :key="brand"
            v-model="model.brands"
            :label="brand"
            :value="brand"
            density="compact"
            hide-details
            :data-testid="`filter-brand-${brand.toLowerCase()}`"
          />
        </v-expansion-panel-text>
      </v-expansion-panel>

      <v-expansion-panel value="rating" title="Minimum rating">
        <v-expansion-panel-text>
          <div class="d-flex align-center ga-2">
            <v-rating
              v-model="model.minRating"
              hover
              clearable
              density="compact"
              color="amber"
              data-testid="filter-rating"
            />
            <span class="text-body-small text-medium-emphasis">{{
              model.minRating ? `${model.minRating}+ stars` : 'Any'
            }}</span>
          </div>
        </v-expansion-panel-text>
      </v-expansion-panel>

      <v-expansion-panel value="availability" title="Availability">
        <v-expansion-panel-text>
          <v-switch
            v-model="model.inStock"
            label="In stock only"
            color="primary"
            density="compact"
            hide-details
            data-testid="filter-in-stock"
          />
          <v-switch
            v-model="model.onSale"
            label="On sale"
            color="error"
            density="compact"
            hide-details
            data-testid="filter-on-sale"
          />
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </v-card>
</template>
