import type { Locator } from '@playwright/test';

/** A part of a page. Everything inside is found from its root element. */
export abstract class BaseComponent {
  constructor(readonly root: Locator) {}

  protected byTestId(id: string | RegExp) {
    return this.root.getByTestId(id);
  }
}
