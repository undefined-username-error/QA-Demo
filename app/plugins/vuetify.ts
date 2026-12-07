import { createVuetify } from 'vuetify'

export default defineNuxtPlugin((nuxtApp) => {
  const vuetify = createVuetify({
    ssr: true,
    theme: {
      defaultTheme: 'light',
      themes: {
        light: {
          dark: false,
          colors: {
            primary: '#3F51B5',
            secondary: '#00796B',
            accent: '#C2410C',
            error: '#D32F2F',
            warning: '#F9A825',
            info: '#0277BD',
            success: '#2E7D32',
            background: '#F5F6FA',
          },
          // Vuetify's default of 0.6 is too light for WCAG AA
          variables: { 'medium-emphasis-opacity': 0.75 },
        },
        dark: {
          dark: true,
          colors: {
            primary: '#8C9EFF',
            secondary: '#4DB6AC',
            accent: '#FFB74D',
            background: '#121318',
            surface: '#1C1D24',
            error: '#CF6679',
            info: '#2196F3',
            success: '#4CAF50',
            warning: '#FB8C00',
            // The colours are light here, so text on them is dark (WCAG AA)
            'on-primary': '#121318',
            'on-secondary': '#121318',
            'on-accent': '#121318',
            'on-error': '#121318',
            'on-info': '#121318',
            'on-success': '#121318',
            'on-warning': '#121318',
          },
        },
      },
    },
    defaults: {
      // A closed tooltip should not be in the page: it has a role but no text
      VTooltip: { eager: false },
      VTextField: { variant: 'outlined', density: 'comfortable' },
      VSelect: { variant: 'outlined', density: 'comfortable' },
      VAutocomplete: { variant: 'outlined', density: 'comfortable' },
      VTextarea: { variant: 'outlined', density: 'comfortable' },
      VNumberInput: { variant: 'outlined', density: 'comfortable' },
      VDateInput: { variant: 'outlined', density: 'comfortable' },
      VCard: { rounded: 'lg' },
      VBtn: { style: 'text-transform: none; letter-spacing: normal' },
    },
  })

  nuxtApp.vueApp.use(vuetify)
})
