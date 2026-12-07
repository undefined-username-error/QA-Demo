import type { Page } from '@playwright/test';
import type { Payment } from '../api/clients/orders.client';
import type { Address } from '../api/schemas/common.schema';
import type { DeliveryMethod } from '../api/schemas/order.schema';
import { testIds } from '../utils/selectors';
import { BasePage } from './base.page';
import { step } from '../utils/step';

const ids = testIds.checkout;

export class CheckoutPage extends BasePage {
  protected readonly ready = this.byTestId(ids.title);
  readonly subtotal = this.byTestId(ids.subtotal);
  readonly discount = this.byTestId(ids.discount);
  readonly shipping = this.byTestId(ids.shipping);
  readonly total = this.byTestId(ids.total);
  readonly couponField = this.byTestId(ids.couponInput);
  readonly couponApplied = this.byTestId(ids.couponApplied);
  readonly placeOrderButton = this.byTestId(ids.placeOrder);
  readonly orderError = this.byTestId(ids.orderError);
  readonly cardNumberField = this.byTestId(ids.cardNumber);
  readonly zipField = this.byTestId(ids.zip);

  constructor(page: Page) {
    super(page, '/checkout');
  }

  @step
  async fillAddress(address: Address) {
    await this.input(ids.fullName).fill(address.fullName);
    await this.input(ids.street).fill(address.street);
    await this.input(ids.city).fill(address.city);
    await this.input(ids.zip).fill(address.zip);
    await this.input(ids.phone).fill(address.phone);
    await this.byTestId(ids.addressNext).click();
  }

  @step
  async chooseDelivery(method: DeliveryMethod) {
    await this.input(ids.delivery(method)).check();
    await this.byTestId(ids.deliveryNext).click();
  }

  @step
  async fillPayment(payment: Payment) {
    await this.input(ids.cardholder).fill(payment.cardholder);
    await this.input(ids.cardNumber).fill(payment.cardNumber);
    await this.input(ids.expiry).fill(payment.expiry);
    await this.input(ids.cvc).fill(payment.cvc);
    await this.byTestId(ids.paymentNext).click();
  }

  /** Goes through every step up to the review. */
  @step
  async completeSteps(address: Address, method: DeliveryMethod, payment: Payment) {
    await this.fillAddress(address);
    await this.chooseDelivery(method);
    await this.fillPayment(payment);
  }

  @step
  async applyCoupon(code: string) {
    await this.input(ids.couponInput).fill(code);
    await this.byTestId(ids.couponApply).click();
  }

  @step
  async acceptTerms() {
    await this.input(ids.terms).check();
  }

  @step
  async placeOrder() {
    await this.acceptTerms();
    await this.placeOrderButton.click();
  }
}
