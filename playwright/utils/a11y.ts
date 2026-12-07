import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

const WCAG_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** Checks the page with axe against WCAG 2.1 A and AA. No rules or elements are left out. */
export const expectAccessible = async (page: Page) => {
  // Colours are wrong while something fades in. Vue adds *-enter-active a frame before
  // the CSS transition starts, so wait for those classes to go first.
  await page.waitForFunction(() => !document.querySelector('[class*="-enter-active"], [class*="-leave-active"]'));
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_AA).analyze();
  const summary = violations.flatMap((v) =>
    v.nodes.map((n) => `${v.id} (${v.impact}): ${n.target.join(' ')}\n${n.failureSummary}\n`),
  );
  expect(summary.join('\n'), 'accessibility problems').toBe('');
};
