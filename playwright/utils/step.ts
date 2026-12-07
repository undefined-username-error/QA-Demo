import { test } from '@playwright/test';

/** "fillAddress" to "fill address" */
const words = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();

/**
 * Shows a page object method as a step in the report, for example "CheckoutPage: fill address".
 * Errors are reported at the line in the test that called the method.
 */
export function step<This extends object, Args extends unknown[], Return>(
  method: (this: This, ...args: Args) => Promise<Return>,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Promise<Return>>,
) {
  return function (this: This, ...args: Args): Promise<Return> {
    const title = `${this.constructor.name}: ${words(String(context.name))}`;
    return test.step(title, () => method.call(this, ...args), { box: true });
  };
}
