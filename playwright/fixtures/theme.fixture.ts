import { test as base } from '@playwright/test';

export type ColorTheme = 'light' | 'dark';

/**
 * The colour theme the app opens with. Use test.use({ colorTheme: 'dark' }).
 * It wraps `context`, so API tests, which never open a page, start no browser.
 */
export const themeTest = base.extend<{ colorTheme: ColorTheme }>({
  colorTheme: ['light', { option: true }],
  context: async ({ context, colorTheme }, use) => {
    // The app keeps the chosen theme in localStorage
    if (colorTheme === 'dark') await context.addInitScript(() => localStorage.setItem('ts-theme', 'dark'));
    await use(context);
  },
});
