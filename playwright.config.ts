import 'dotenv/config';
import { rmSync } from 'node:fs';
import { defineConfig, devices, type ReporterDescription } from '@playwright/test';

/**
 * Playwright configuration.
 * Docs: https://playwright.dev/docs/test-configuration
 */

const PORT = Number(process.env.PORT ?? 3000);
const BASE_URL = process.env.BASE_URL ?? `http://localhost:${PORT}`;

const uiTests = ['tests/e2e/**/*.spec.ts', 'tests/a11y/**/*.spec.ts', 'tests/performance/**/*.spec.ts'];

// Allure adds to its results folder on every run, so each run starts with an empty one.
// Workers load this file too, and must not clear it while tests run.
if (!process.env.TEST_WORKER_INDEX) {
  for (const dir of ['allure-results', 'allure-report']) rmSync(dir, { recursive: true, force: true });
}

const extraReporters: ReporterDescription[] = [
  ['allure-playwright', { resultsDir: 'allure-results' }],
  [
    'monocart-reporter',
    {
      name: 'TechStore test report',
      outputFile: './monocart-report/index.html',
      // Used with COVERAGE=1: only the app's own files, mapped back to the sources.
      // 'raw' lets reports from several CI shards be merged into one.
      coverage: {
        entryFilter: (entry: { url: string }) => entry.url.includes('/_nuxt/') && !entry.url.includes('node_modules'),
        sourceFilter: (sourcePath: string) => /(^|\/)(app|shared)\//.test(sourcePath),
        reports: ['v8', 'console-summary', 'raw'],
      },
    },
  ],
];

export default defineConfig({
  testDir: './playwright',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: {
    timeout: process.env.CI ? 5_000 : 10_000,
  },
  // CI writes a blob per job, which the workflow merges into one HTML report
  reporter: process.env.CI
    ? [['list'], ['blob'], ...extraReporters]
    : [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }], ...extraReporters],
  use: {
    baseURL: BASE_URL,
    testIdAttribute: 'data-testid',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Recording every test slows WebKit in CI, so video is kept for retries only
    video: 'on-first-retry',
    // Vuetify turns its transitions off for reduced motion, so elements are stable at once.
    // On Linux CI WebKit draws slowly and every slide or fade cost seconds of waiting.
    reducedMotion: 'reduce',
  },
  projects: [
    { name: 'reset', testMatch: 'setup/reset.setup.ts' },
    { name: 'setup', testMatch: 'setup/global.setup.ts', dependencies: ['reset'] },
    {
      name: 'desktop',
      testMatch: uiTests,
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
    {
      name: 'mobile',
      testMatch: uiTests,
      use: { ...devices['iPhone 17'] },
      dependencies: ['setup'],
    },
    {
      name: 'api',
      testMatch: 'tests/api/**/*.spec.ts',
      dependencies: ['setup'],
    },
  ],
  webServer: {
    // CI tests the production build. Locally the dev server is reused or started.
    command: process.env.CI ? 'npm run build && node .output/server/index.mjs' : 'npm run dev',
    url: `${BASE_URL}/api/health`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
