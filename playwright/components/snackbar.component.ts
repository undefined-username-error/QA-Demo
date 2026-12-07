import type { Page } from '@playwright/test';
import { testIds } from '../utils/selectors';
import { BaseComponent } from './base.component';

/** The toast messages at the bottom of the page. */
export class Snackbar extends BaseComponent {
  readonly message = this.root.getByRole('status');

  constructor(page: Page) {
    super(page.getByTestId(testIds.toast));
  }
}
