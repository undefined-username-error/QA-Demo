import type { Page } from '@playwright/test';
import { testIds } from '../utils/selectors';
import { step } from '../utils/step';
import { BasePage } from './base.page';

/** The page Nuxt shows for 403, 404 and other errors. */
export class ErrorPage extends BasePage {
  protected readonly ready = this.byTestId(testIds.errorPage);
  readonly content = this.byTestId(testIds.errorPage);

  constructor(page: Page) {
    super(page, '/');
  }

  @step
  async gotoPath(path: string) {
    await this.page.goto(path);
  }
}
