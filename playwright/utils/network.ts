import type { Page } from '@playwright/test';

/** Answers matching API calls with an error, as the real API does. */
export const failApi = async (page: Page, url: string | RegExp, status = 500, method = 'GET') => {
  await page.route(url, (route) =>
    route.request().method() === method
      ? route.fulfill({ status, json: { statusCode: status, message: 'Server error.' } })
      : route.fallback(),
  );
};

/**
 * Holds matching API calls until `release` is called, so a test can look at the page while it waits.
 * Waiting on the test instead of a timer keeps it fast and stable.
 */
export const holdApi = async (page: Page, url: string | RegExp, method = 'GET') => {
  let release!: () => void;
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route(url, async (route) => {
    if (route.request().method() !== method) return route.fallback();
    await released;
    await route.fallback();
  });
  return { release };
};
