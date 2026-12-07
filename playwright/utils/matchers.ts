import { expect as baseExpect, type Locator } from '@playwright/test';
import { formatPrice } from './helpers';

/** Custom assertions, available on the `expect` exported from the fixtures. */
export const expect = baseExpect.extend({
  /** The element shows this amount in US dollars, for example 89.99 as "$89.99". Waits like toHaveText. */
  async toHavePrice(locator: Locator, amount: number, options?: { timeout?: number }) {
    const expected = formatPrice(amount);
    let pass: boolean;
    let actual: string | undefined;
    try {
      await baseExpect(locator).toHaveText(expected, { timeout: options?.timeout ?? this.timeout });
      pass = true;
    } catch {
      pass = false;
      actual = (await locator.textContent({ timeout: 1000 }).catch(() => undefined)) ?? undefined;
    }
    if (this.isNot) {
      // toHaveText already waited; for .not only the current state matters
      actual = (await locator.textContent({ timeout: 1000 }).catch(() => null)) ?? undefined;
      pass = actual?.trim() === expected;
    }

    const message = () =>
      this.utils.matcherHint('toHavePrice', locator.toString(), String(amount), { isNot: this.isNot }) +
      '\n\n' +
      `Expected: ${this.isNot ? 'not ' : ''}${this.utils.printExpected(expected)}\n` +
      `Received: ${this.utils.printReceived(actual)}`;

    return { pass, message, name: 'toHavePrice', expected, actual };
  },
});
