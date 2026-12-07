import type { Page } from '@playwright/test';
import { Dialog } from '../components';
import { testIds } from '../utils/selectors';
import { BasePage } from './base.page';
import { step } from '../utils/step';

const ids = testIds.cart;

export class CartPage extends BasePage {
  protected readonly ready = this.byTestId(ids.title);
  readonly empty = this.byTestId(ids.empty);
  readonly error = this.byTestId(ids.error);
  readonly skeleton = this.byTestId(ids.skeleton);
  readonly subtotal = this.byTestId(ids.subtotal);
  readonly shipping = this.byTestId(ids.shipping);
  readonly total = this.byTestId(ids.total);
  readonly freeShippingHint = this.byTestId(ids.freeShippingHint);
  readonly checkoutButton = this.byTestId(ids.checkout);
  readonly clearDialog: Dialog;

  constructor(page: Page) {
    super(page, '/cart');
    this.clearDialog = new Dialog(page, { root: ids.clearDialog, confirm: ids.clearConfirm, cancel: ids.clearCancel });
  }

  /** Opens the cart without waiting for it to load. */
  @step
  async visitWithoutWaiting() {
    await this.page.goto(this.path);
  }

  @step
  async retry() {
    await this.byTestId(ids.retry).click();
  }

  item(productId: number) {
    return this.byTestId(ids.item(productId));
  }

  itemTotal(productId: number) {
    return this.item(productId).getByTestId(ids.itemTotal);
  }

  quantity(productId: number) {
    return this.item(productId).getByTestId(ids.itemQuantity).locator('input').first();
  }

  @step
  async setQuantity(productId: number, quantity: number) {
    await this.fillNumber(this.quantity(productId), quantity);
  }

  @step
  async remove(productId: number) {
    await this.item(productId).getByTestId(ids.itemRemove).click();
  }

  @step
  async clear() {
    await this.byTestId(ids.clear).click();
  }

  @step
  async checkout() {
    await this.checkoutButton.click();
  }
}
