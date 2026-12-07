<script setup lang="ts">
import type { Category, Product } from '#shared/types'

const props = defineProps<{ product: Product | null }>()
const open = defineModel<boolean>({ required: true })
const emit = defineEmits<{ saved: [Product] }>()
const notify = useNotify()

const categories: { title: string; value: Category }[] = [
  { title: 'Laptops', value: 'laptops' },
  { title: 'Desktops', value: 'desktops' },
  { title: 'Monitors', value: 'monitors' },
  { title: 'Components', value: 'components' },
  { title: 'Peripherals', value: 'peripherals' },
  { title: 'Gaming', value: 'gaming' },
  { title: 'Audio', value: 'audio' },
]

const blank = () => ({
  name: '',
  brand: '',
  category: 'laptops' as Category,
  price: 0,
  discount: 0,
  stock: 0,
  description: '',
  tags: [] as string[],
  color: '#3F51B5',
  featured: false,
})

const form = ref()
const model = reactive(blank())
const saving = ref(false)
const serverErrors = ref<Record<string, string>>({})

watch(open, (isOpen) => {
  if (!isOpen) return
  serverErrors.value = {}
  Object.assign(
    model,
    blank(),
    props.product
      ? {
          name: props.product.name,
          brand: props.product.brand,
          category: props.product.category,
          price: props.product.price,
          discount: props.product.discount,
          stock: props.product.stock,
          description: props.product.description,
          tags: [...props.product.tags],
          color: props.product.color,
          featured: props.product.featured,
        }
      : {},
  )
})

const save = async () => {
  serverErrors.value = {}
  const { valid } = await form.value.validate()
  if (!valid) return
  saving.value = true
  try {
    const saved = props.product
      ? await $fetch<Product>(`/api/products/${props.product.id}`, { method: 'PUT', body: { ...model } })
      : await $fetch<Product>('/api/products', { method: 'POST', body: { ...model } })
    notify.success(props.product ? 'Product updated' : 'Product created')
    emit('saved', saved)
    open.value = false
  } catch (e) {
    serverErrors.value = apiFieldErrors(e)
    notify.error(apiErrorMessage(e))
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <v-dialog v-model="open" max-width="720" scrollable persistent>
    <v-card
      :title="product ? `Edit ${product.name}` : 'Add product'"
      :prepend-icon="product ? 'mdi-pencil' : 'mdi-plus'"
      data-testid="product-dialog"
    >
      <v-divider />
      <v-card-text>
        <v-form ref="form" data-testid="product-form" @submit.prevent="save">
          <v-row density="compact">
            <v-col cols="12" sm="8"
              ><v-text-field
                v-model="model.name"
                label="Name"
                counter="80"
                :rules="[required('Name'), minLength(3, 'Name')]"
                :error-messages="serverErrors.name"
                data-testid="product-form-name"
            /></v-col>
            <v-col cols="12" sm="4"
              ><v-text-field
                v-model="model.brand"
                label="Brand"
                :rules="[required('Brand')]"
                :error-messages="serverErrors.brand"
                data-testid="product-form-brand"
            /></v-col>
            <v-col cols="12" sm="6"
              ><v-select
                v-model="model.category"
                :items="categories"
                label="Category"
                data-testid="product-form-category"
            /></v-col>
            <v-col cols="12" sm="6">
              <v-combobox
                v-model="model.tags"
                label="Tags"
                multiple
                chips
                closable-chips
                hint="Press Enter to add a tag"
                data-testid="product-form-tags"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-number-input
                v-model="model.price"
                label="Price"
                prefix="$"
                :min="0"
                :precision="2"
                :step="10"
                control-variant="stacked"
                :rules="[(v: number) => v > 0 || 'Price must be greater than 0']"
                :error-messages="serverErrors.price"
                data-testid="product-form-price"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-number-input
                v-model="model.stock"
                label="Stock"
                :min="0"
                control-variant="stacked"
                :rules="[(v: number) => v >= 0 || 'Stock cannot be negative']"
                :error-messages="serverErrors.stock"
                data-testid="product-form-stock"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <div class="text-body-small text-medium-emphasis">Discount: {{ model.discount }}%</div>
              <v-slider
                v-model="model.discount"
                name="Discount"
                :min="0"
                :max="90"
                :step="5"
                color="error"
                thumb-label
                hide-details
                data-testid="product-form-discount"
              />
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model="model.description"
                label="Description"
                rows="3"
                auto-grow
                :rules="[required('Description'), minLength(10, 'Description')]"
                :error-messages="serverErrors.description"
                data-testid="product-form-description"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <div class="text-body-small text-medium-emphasis mb-1">Card colour</div>
              <v-color-picker
                v-model="model.color"
                mode="hex"
                :modes="['hex']"
                hide-inputs
                show-swatches
                swatches-max-height="120"
                width="100%"
                elevation="0"
                data-testid="product-form-color"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <div class="text-body-small text-medium-emphasis mb-1">Preview</div>
              <v-card variant="outlined">
                <ProductImage :category="model.category" :color="model.color" :height="140" :icon-size="56" />
                <v-card-text class="font-weight-medium">{{ model.name || 'Product name' }}</v-card-text>
              </v-card>
              <v-checkbox
                v-model="model.featured"
                label="Featured on the home page"
                hide-details
                data-testid="product-form-featured"
              />
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      <v-divider />
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" data-testid="product-form-cancel" @click="open = false">Cancel</v-btn>
        <v-btn color="primary" variant="flat" :loading="saving" data-testid="product-form-save" @click="save"
          >Save</v-btn
        >
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
