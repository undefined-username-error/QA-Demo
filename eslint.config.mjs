// ESLint flat config.
// @nuxt/eslint generates the Vue + TypeScript base config in .nuxt/eslint.config.mjs (created by `nuxt prepare`).
import playwright from 'eslint-plugin-playwright'
import prettier from 'eslint-config-prettier/flat'
import vitest from '@vitest/eslint-plugin'
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  // Playwright rules only apply to the e2e and API tests
  {
    ...playwright.configs['flat/recommended'],
    files: ['playwright/**/*.ts'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'playwright/no-focused-test': 'error',
      'playwright/expect-expect': ['warn', { assertFunctionNames: ['expectApiError', 'expectAccessible'] }],
      'playwright/no-skipped-test': ['warn', { allowConditional: true }],
      'playwright/missing-playwright-await': 'error',
      'playwright/no-wait-for-timeout': 'error',
      'playwright/prefer-web-first-assertions': 'error',
    },
  },
  // Specs talk to page objects and components, never to the page directly
  {
    files: ['playwright/tests/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'CallExpression[callee.property.name=/^(locator|getBy(Role|TestId|Text|Label|Placeholder|AltText|Title)|\\$\\$?|frameLocator)$/]',
          message: 'Find elements in a page object or component, not in the spec.',
        },
      ],
    },
  },
  // Vitest rules only apply to the unit tests
  {
    ...vitest.configs.recommended,
    files: ['**/*.test.ts'],
    rules: {
      ...vitest.configs.recommended.rules,
      'vitest/no-focused-tests': 'error',
      // Helpers such as expectUnchanged() count as assertions
      'vitest/expect-expect': ['error', { assertFunctionNames: ['expect', 'expect*'] }],
      // Allow the failure message: expect(value, 'message')
      'vitest/valid-expect': ['error', { maxArgs: 2 }],
      'vitest/no-disabled-tests': 'warn',
    },
  },
  {
    ignores: [
      'monocart-report/**',
      'allure-results/**',
      'allure-report/**',
      'playwright-report/**',
      'test-results/**',
      'blob-report/**',
    ],
  },
  {
    rules: {
      // Vuetify slot syntax uses dotted names, e.g. #item.price
      'vue/valid-v-slot': ['error', { allowModifiers: true }],
    },
  },
  // Must be last: turns off rules that clash with Prettier
  prettier,
)
