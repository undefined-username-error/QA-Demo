import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: false },

  modules: ['@nuxt/eslint'],

  // The app runs as a single-page app. The API (server/api) is still served by Nitro.
  ssr: false,

  app: {
    head: {
      title: 'TechStore',
      htmlAttrs: { lang: 'en' },
      meta: [
        {
          name: 'description',
          content: 'TechStore: a demo computer and gaming store used as a QA automation playground.',
        },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },

  css: ['@mdi/font/css/materialdesignicons.css', 'vuetify/styles', '~/assets/main.css'],

  build: { transpile: ['vuetify'] },

  // Vuetify components are auto-imported and tree-shaken by vite-plugin-vuetify
  hooks: {
    'vite:extendConfig': (config) => {
      config.plugins?.push(vuetify({ autoImport: true }))
    },
  },

  vite: {
    vue: { template: { transformAssetUrls } },
  },

  typescript: { strict: true },
})
