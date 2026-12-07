import { randomUUID } from 'node:crypto';
import type { Page } from '@playwright/test';

/** Short unique text, so parallel tests never share data. */
export const uniqueId = () => randomUUID().slice(0, 8);

/** "$1,169.10" to 1169.1 */
export const parsePrice = (text: string) => Number(text.replace(/[^0-9.]/g, ''));

/** 1169.1 to "$1,169.10" */
export const formatPrice = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

interface NuxtWindow {
  useNuxtApp: () => { $router: { beforeEach: (guard: () => Promise<void>) => void } };
}

/** Makes every later navigation inside the app take at least this long. */
export const slowDownNavigation = (page: Page, ms: number) =>
  page.evaluate((delay) => {
    const { $router } = (window as unknown as NuxtWindow).useNuxtApp();
    $router.beforeEach(() => new Promise((resolve) => setTimeout(resolve, delay)));
  }, ms);
