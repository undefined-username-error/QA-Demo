import { test as base } from '@playwright/test';
import { addCoverageReport } from 'monocart-reporter';

/**
 * With COVERAGE=1, collects V8 code coverage of the app in Chromium and adds it to the Monocart report.
 * It wraps `page`, so API tests, which never open a page, start no browser.
 */
export const coverageTest = base.extend({
  page: async ({ page, browserName }, use, testInfo) => {
    const enabled = !!process.env.COVERAGE && browserName === 'chromium';
    if (enabled) await page.coverage.startJSCoverage({ resetOnNavigation: false });
    await use(page);
    if (enabled) await addCoverageReport(await page.coverage.stopJSCoverage(), testInfo);
  },
});
