import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from './base.component';
import { step } from '../utils/step';

interface DialogIds {
  root: string;
  confirm: string;
  cancel: string;
}

/** A dialog with a confirm and a cancel button. */
export class Dialog extends BaseComponent {
  private readonly confirmButton: Locator;
  private readonly cancelButton: Locator;

  constructor(page: Page, ids: DialogIds) {
    super(page.getByTestId(ids.root));
    this.confirmButton = this.byTestId(ids.confirm);
    this.cancelButton = this.byTestId(ids.cancel);
  }

  @step
  async confirm() {
    await this.confirmButton.click();
  }

  @step
  async cancel() {
    await this.cancelButton.click();
  }
}
