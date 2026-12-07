import { seedProducts } from '../../data/products';
import { asCustomer, expect, test } from '../../fixtures';
import { measurePage } from '../../utils/performance';

/**
 * Budgets for the production build, close to Google's "good" Web Vitals.
 * The dev server sends hundreds of separate files, so these only run in CI or with PERF=1 against a build.
 */
const budget = { ttfb: 800, domContentLoaded: 2500, load: 4000, lcp: 2500, cls: 0.1 };

test.describe('Performance', { tag: '@performance' }, () => {
  test.skip(!process.env.CI && !process.env.PERF, 'Needs the production build: run in CI or with PERF=1');
  test.skip(({ browserName }) => browserName !== 'chromium', 'Web Vitals are measured in Chromium only');
  test.use(asCustomer);

  for (const { name, path } of [
    { name: 'catalog', path: '/' },
    { name: 'product', path: `/products/${seedProducts.laptop.id}` },
    { name: 'cart', path: '/cart' },
    { name: 'profile', path: '/profile' },
  ]) {
    test(`${name} page stays within the budget`, async ({ page, catalogPage }) => {
      await catalogPage.visitWithoutWaiting(path);
      await page.waitForLoadState('load');
      const metrics = await measurePage(page);
      test.info().annotations.push({ type: 'metrics', description: JSON.stringify(metrics) });

      expect.soft(metrics.ttfb, 'time to first byte').toBeLessThan(budget.ttfb);
      expect.soft(metrics.domContentLoaded, 'DOMContentLoaded').toBeLessThan(budget.domContentLoaded);
      expect.soft(metrics.load, 'load').toBeLessThan(budget.load);
      expect.soft(metrics.lcp, 'largest contentful paint').toBeLessThan(budget.lcp);
      expect.soft(metrics.cls, 'cumulative layout shift').toBeLessThan(budget.cls);
    });
  }
});
