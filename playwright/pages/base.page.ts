import type { Locator, Page } from '@playwright/test';
import { Header, Snackbar } from '../components';
import { step } from '../utils/step';

/** What every page has: an address, a "ready" element, the header and the toasts. */
export abstract class BasePage {
  readonly header: Header;
  readonly toast: Snackbar;

  /** The element that shows the page has loaded. */
  protected abstract readonly ready: Locator;

  constructor(
    readonly page: Page,
    protected readonly path: string,
  ) {
    this.header = new Header(page);
    this.toast = new Snackbar(page);
  }

  @step
  async goto() {
    await this.open(this.path);
  }

  async waitForReady() {
    await this.ready.waitFor();
  }

  protected async open(path: string) {
    await this.page.goto(path);
    await this.waitForReady();
  }

  protected byTestId(id: string | RegExp) {
    return this.page.getByTestId(id);
  }

  /** Vuetify puts the test id on the wrapper, so the real field is inside. */
  protected input(id: string) {
    return this.byTestId(id).locator('input, textarea').first();
  }

  /** Vuetify's number input adds to the old value, so it is emptied first. */
  protected async fillNumber(input: Locator, value: number) {
    await input.fill('');
    await input.fill(String(value));
    await input.blur();
  }
}
