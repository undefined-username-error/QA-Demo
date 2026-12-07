<template>
  <v-app>
    <v-main class="d-flex align-center justify-center bg-background">
      <v-container class="py-8" style="max-width: 520px">
        <div class="d-flex align-center justify-center mb-6 ga-2">
          <v-avatar color="primary" rounded="lg" size="44">
            <v-icon icon="mdi-monitor-dashboard" />
          </v-avatar>
          <span class="text-headline-small font-weight-bold" data-testid="brand-title">TechStore</span>
        </div>
        <slot />
      </v-container>
    </v-main>
  </v-app>
</template>
