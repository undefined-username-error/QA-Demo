import type { Page } from '@playwright/test';

export interface PageMetrics {
  /** Time to first byte of the document, in ms */
  ttfb: number;
  domContentLoaded: number;
  load: number;
  /** Largest contentful paint, in ms. Chromium only. */
  lcp: number;
  /** Cumulative layout shift, no unit */
  cls: number;
}

/** Reads navigation timing and Web Vitals of the page that is open now. */
export const measurePage = (page: Page): Promise<PageMetrics> =>
  page.evaluate(async () => {
    const entries = (type: string) =>
      new Promise<PerformanceEntry[]>((resolve) => {
        const list: PerformanceEntry[] = [];
        new PerformanceObserver((found) => list.push(...found.getEntries())).observe({ type, buffered: true });
        // Buffered entries arrive in the first callback; a short wait collects them
        setTimeout(() => resolve(list), 500);
      });
    const [lcp, shifts] = await Promise.all([entries('largest-contentful-paint'), entries('layout-shift')]);
    const [nav] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    return {
      ttfb: nav!.responseStart - nav!.requestStart,
      domContentLoaded: nav!.domContentLoadedEventEnd - nav!.startTime,
      load: nav!.loadEventEnd - nav!.startTime,
      lcp: lcp.at(-1)?.startTime ?? 0,
      cls: (shifts as (PerformanceEntry & { value: number; hadRecentInput: boolean })[])
        .filter((s) => !s.hadRecentInput)
        .reduce((sum, s) => sum + s.value, 0),
    };
  });
