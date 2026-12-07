import { fileURLToPath } from 'node:url'
import { defineVitestProject } from '@nuxt/test-utils/config'
import { defineConfig } from 'vitest/config'

const shared = fileURLToPath(new URL('./shared', import.meta.url))

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      // Pages and layouts are covered by the Playwright tests
      include: [
        'server/**/*.ts',
        'shared/utils/**/*.ts',
        'app/{utils,composables,middleware}/**/*.ts',
        'app/components/**/*.vue',
      ],
      thresholds: {
        'server/**': { statements: 95, branches: 95, functions: 95, lines: 95 },
        'shared/utils/**': { statements: 95, branches: 95, functions: 95, lines: 95 },
        'app/utils/**': { statements: 95, branches: 95, functions: 95, lines: 95 },
        'app/{composables,middleware}/**': { statements: 90, branches: 90, functions: 90, lines: 90 },
        'app/components/**': { statements: 80, branches: 80, functions: 80, lines: 80 },
      },
    },
    projects: [
      {
        // Pure functions and the API. Runs in plain Node.js, without a server.
        resolve: { alias: { '#shared': shared } },
        test: {
          name: 'unit',
          environment: 'node',
          include: ['server/**/*.test.ts', 'shared/**/*.test.ts', 'app/utils/**/*.test.ts'],
          setupFiles: ['test-utils/server/nitro-globals.ts'],
        },
      },
      await defineVitestProject({
        // Components, composables and middleware. Runs inside a Nuxt app with a simulated DOM.
        test: {
          name: 'nuxt',
          environment: 'nuxt',
          include: ['app/{components,composables,middleware}/**/*.test.ts'],
          setupFiles: ['test-utils/nuxt/dom.ts'],
          environmentOptions: { nuxt: { domEnvironment: 'happy-dom' } },
          server: { deps: { inline: ['vuetify'] } },
        },
      }),
    ],
  },
})
