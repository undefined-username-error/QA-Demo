import type { Page } from '@playwright/test';
import { Dialog } from '../components';
import { testIds } from '../utils/selectors';
import { BasePage } from './base.page';
import { step } from '../utils/step';

const ids = testIds.order;

export class OrderPage extends BasePage {
  protected readonly ready = this.byTestId(ids.id).or(this.byTestId(ids.notFound));
  readonly id = this.byTestId(ids.id);
  readonly status = this.byTestId(ids.status);
  readonly total = this.byTestId(ids.total);
  readonly successBanner = this.byTestId(ids.successBanner);
  readonly cancelButton = this.byTestId(ids.cancel);
  readonly notFound = this.byTestId(ids.notFound);
  readonly cancelDialog: Dialog;

  constructor(page: Page) {
    super(page, '/orders');
    this.cancelDialog = new Dialog(page, {
      root: ids.cancelDialog,
      confirm: ids.cancelConfirm,
      cancel: ids.cancelDismiss,
    });
  }

  @step
  async gotoOrder(id: string) {
    await this.open(`${this.path}/${id}`);
  }

  @step
  async cancel() {
    await this.cancelButton.click();
  }
}
