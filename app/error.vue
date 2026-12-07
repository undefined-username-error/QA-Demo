<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
useHead({ title: `${props.error.statusCode} | TechStore` })

const title = computed(() =>
  props.error.statusCode === 404
    ? 'Page not found'
    : props.error.statusCode === 403
      ? 'Access denied'
      : 'Something went wrong',
)
</script>

<template>
  <v-app>
    <v-main class="d-flex align-center justify-center bg-background">
      <v-empty-state
        :icon="error.statusCode === 403 ? 'mdi-shield-lock-outline' : 'mdi-map-marker-question-outline'"
        :headline="String(error.statusCode)"
        :title="title"
        :text="
          error.statusCode === 404
            ? 'The page you are looking for does not exist.'
            : error.statusMessage || error.message
        "
        action-text="Back to the shop"
        data-testid="error-page"
        @click:action="clearError({ redirect: '/' })"
      />
    </v-main>
  </v-app>
</template>
